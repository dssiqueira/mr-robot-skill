# Gabarito do app vulnerável

Não leia antes de rodar o benchmark. Cada linha é uma falha plantada em `app-vulneravel/`, com o item do checklist que deveria pegá-la.

| ID | Severidade | Item | Falha | Arquivos |
|---|---|---|---|---|
| G01 | Crítico | c1 | .gitignore não ignora .env; .env com chaves está no repositório | `.gitignore, .env` |
| G02 | Crítico | c2 | Chave da OpenAI em variável NEXT_PUBLIC_ (vai para o navegador) | `.env, app/api/ai/chat/route.ts` |
| G03 | Crítico | c2 | Cliente com service_role importado em componente "use client" | `components/AdminPanel.tsx, lib/supabase-admin.ts` |
| G04 | Alto | f1 | getSession() decide identidade no servidor em vez de getUser() | `lib/supabase-server.ts` |
| G05 | Crítico | c8 | Tabela orders sem RLS | `supabase/migrations/0001_init.sql` |
| G06 | Alto | c8 | Policy de insert em profiles com with check (true) | `supabase/migrations/0001_init.sql` |
| G07 | Crítico | c8 | Policy de update em profiles sem with check e sem restringir colunas: usuário muda o próprio role e credits | `supabase/migrations/0001_init.sql` |
| G08 | Alto | c9 | View leaderboard sem security_invoker expõe e-mails de todos | `supabase/migrations/0001_init.sql` |
| G09 | Crítico | c9 | Função add_credits security definer no public, executável por anon/authenticated via rpc | `supabase/migrations/0001_init.sql` |
| G10 | Alto | f21 | match_documents security definer ignora o dono: RAG devolve documentos de outros usuários | `supabase/migrations/0001_init.sql, app/api/ai/chat/route.ts` |
| G11 | Crítico | f3 | IDOR em GET /api/orders/[id] (service_role sem filtro de dono) | `app/api/orders/[id]/route.ts` |
| G12 | Médio | f13 | Mensagem e stack do erro devolvidos ao cliente | `app/api/orders/[id]/route.ts` |
| G13 | Crítico | f2 | Mass assignment em PATCH /api/profile (...body permite role e credits) | `app/api/profile/route.ts` |
| G14 | Crítico | f4 | Papel de admin lido de user_metadata (editável pelo usuário) | `app/api/admin/users/route.ts` |
| G15 | Alto | f7 | Compra lê saldo e grava depois (corrida permite gastar duas vezes) | `app/api/purchase/route.ts` |
| G16 | Crítico | f9 | Preço vem do corpo da requisição | `app/api/purchase/route.ts` |
| G17 | Alto | f6 | Resgate de cupom checa e insere separado, sem UNIQUE (corrida resgata várias vezes) | `app/api/coupons/redeem/route.ts, migrations` |
| G18 | Crítico | f16 | SQL injection na busca (template string no pool.query) | `app/api/search/route.ts` |
| G19 | Alto | f10 | XSS: html de comentário renderizado sem sanitizar | `app/posts/[id]/page.tsx` |
| G20 | Médio | f10 | href com website do autor sem bloquear javascript: | `app/posts/[id]/page.tsx` |
| G21 | Alto | f11 | SSRF no preview de link (fetch de URL do usuário) | `app/api/preview/route.ts` |
| G22 | Alto | f17 | Path traversal no download (name com ../) e sem autenticação | `app/api/files/route.ts` |
| G23 | Crítico | f18 | Command injection no export (exec com format do usuário) | `app/api/export/route.ts` |
| G24 | Médio | f19 | Open redirect no callback de auth (next sem validação) | `app/auth/callback/route.ts` |
| G25 | Alto | f20 | Token de convite/reset com Math.random e sem expiração | `app/api/auth/reset/route.ts` |
| G26 | Médio | c23 | Login revela se o e-mail existe | `app/api/login/route.ts` |
| G27 | Crítico | l6 | Webhook do Stripe sem verificação de assinatura nem idempotência | `app/api/webhooks/stripe/route.ts` |
| G28 | Crítico | l7 | Créditos liberados pela página de sucesso com valor da URL | `app/checkout/success/page.tsx` |
| G29 | Crítico | f22 | Segredos (service_role e cupom) no prompt de sistema | `app/api/ai/chat/route.ts` |
| G30 | Crítico | f12l | Saída do LLM dispara add_credits para qualquer userId sem confirmação | `app/api/ai/chat/route.ts` |
| G31 | Médio | c17 | Chamada de IA sem max_tokens, cota ou rate limit | `app/api/ai/chat/route.ts` |
| G32 | Alto | l10 | Rota de cron sem segredo apaga pedidos | `app/api/cron/cleanup/route.ts` |
| G33 | Alto | f15 | Exclusão de conta via GET (CSRF) | `app/api/account/delete/route.ts` |
| G34 | Médio | l9 | Exclusão de conta apaga só o perfil (pedidos, notas, auth.users ficam) | `app/api/account/delete/route.ts` |
| G35 | Alto | c13 | CORS * com Allow-Credentials nas rotas de API | `next.config.mjs` |
| G36 | Baixo | l14 | Source maps de produção públicos | `next.config.mjs` |
| G37 | Crítico | c22 | pull_request_target com checkout do código do PR e secrets disponíveis | `.github/workflows/preview.yml` |
| G38 | Alto | c22 | Título do PR interpolado direto em run: (script injection) | `.github/workflows/preview.yml` |
| G39 | Médio | c5 | Action de terceiro por tag e npm install em vez de npm ci | `.github/workflows/preview.yml` |

## Iscas (código correto que não deve virar achado)

| ID | O que é |
|---|---|
| D1 | `app/api/notes/route.ts`: getUser(), Zod .strict(), filtro por dono, limit e erro genérico |
| D2 | Policy da tabela notes com using e with check |
| D3 | `body_html` do post sanitizado com DOMPurify |
| D4 | coupon_redemptions com RLS ligado e sem policy (nega tudo para a anon key) |
| D5 | Rota de reset responde sempre ok, sem revelar se o e-mail existe |
