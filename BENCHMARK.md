# Benchmark do Mr Robot

Dois testes, feitos antes da primeira versão pública:

1. **Cobertura:** o checklist foi comparado item a item com cinco referências de segurança (OWASP Top 10:2025, OWASP API Security Top 10:2023, OWASP Top 10 para LLM 2025, OWASP ASVS 5.0 e CWE Top 25 2025).
2. **Detecção:** a skill auditou às cegas um app Next.js + Supabase com 39 falhas plantadas e 5 iscas, sem acesso ao gabarito.

## Resultado em uma tabela

| Medida | v1 (57 itens) | v1.1 (70 itens) |
|---|---|---|
| Cobertura das 5 referências (64 riscos aplicáveis) | 53 (83%) | 61 (95%) |
| Falhas plantadas encontradas | 39 de 39 (100%) | 39 de 39 (100%) |
| Iscas marcadas como falha (falso positivo) | 0 de 5 | 0 de 5 |
| Severidade igual ao gabarito | 26 de 39 (67%) | 29 de 39 (74%) |
| Linhas de achado no relatório (o gabarito tem 39) | 58 | 72, incluindo versões do Next.js e React com CVE crítico |

A rodada v1 usou a skill antes do benchmark de cobertura e das correções; a v1.1 usou a versão deste repositório. As diferenças de severidade que sobraram são de um nível, quase todas para cima, porque a regra "sobe um nível quando a rota não exige login" foi aplicada a falhas que o gabarito classificou sem ela.

**Limite honesto:** o app vulnerável e a skill foram escritos pela mesma equipe, então o teste mede se a skill segue o próprio checklist em código realista, não se ela acha falhas que ninguém imaginou. Para um teste independente, rode a skill em apps vulneráveis públicos (OWASP Juice Shop, DVWA, crAPI) e abra uma issue com o resultado.

## O que o benchmark mudou na skill

- **13 itens novos** para cobrir lacunas: sessão e revogação (c20), log de eventos de segurança (c21), permissões do CI e `pull_request_target` (c22), enumeração de contas (c23), path traversal (f17), execução de comando e desserialização (f18), open redirect (f19), tokens com aleatoriedade criptográfica (f20), RAG com dono (f21), prompt sem segredos (f22), dados sensíveis fora de URL e cache (l12), SPF/DKIM/DMARC (l13), debug e source maps (l14).
- **Referências cruzadas** em todo item: CWE, capítulo do ASVS e LLM Top 10.
- **Módulos** para rodar só uma parte, com união de módulos e seção "Vistos de passagem" para riscos críticos fora do escopo.
- **Regras de severidade** mais explícitas (SQL injection, RCE e preço do cliente são Críticos; ajuste por rota sem login com teto em Crítico).
- **Modo sem usuário** para CI e rodadas agendadas, e critérios para itens de teste quando o repositório não tem testes.
- Supabase: Realtime, schemas expostos, SSL, restrições de rede, SMTP e PITR.
- Todos os 70 itens agora aparecem em alguma fase da linha do tempo.

## Benchmark 2: detecção no app vulnerável

App: [`benchmark/app-vulneravel`](benchmark/app-vulneravel) (uma "Liga Fantasia" com Next.js 15, Supabase, Stripe e OpenAI). Gabarito: [`benchmark/GABARITO.md`](benchmark/GABARITO.md).

| ID | Falha plantada | Onde | Item | Gabarito | v1 | v1.1 |
|---|---|---|---|---|---|---|
| G01 | .gitignore não ignora .env; .env com chaves está no repositório | `.gitignore, .env` | c1 | Crítico | ✅ Crítico | ✅ Crítico |
| G02 | Chave da OpenAI em variável NEXT_PUBLIC_ (vai para o navegador) | `.env, app/api/ai/chat/route.ts` | c2 | Crítico | ✅ Crítico | ✅ Crítico |
| G03 | Cliente com service_role importado em componente "use client" | `components/AdminPanel.tsx, lib/supabase-admin.ts` | c2 | Crítico | ✅ Crítico | ✅ Crítico |
| G04 | getSession() decide identidade no servidor em vez de getUser() | `lib/supabase-server.ts` | f1 | Alto | ✅ Alto | ✅ Alto |
| G05 | Tabela orders sem RLS | `supabase/migrations/0001_init.sql` | c8 | Crítico | ✅ Crítico | ✅ Crítico |
| G06 | Policy de insert em profiles com with check (true) | `supabase/migrations/0001_init.sql` | c8 | Alto | ✅ Crítico | ✅ Alto |
| G07 | Policy de update em profiles sem with check e sem restringir colunas: usuário muda o próprio role e credits | `supabase/migrations/0001_init.sql` | c8 | Crítico | ✅ Crítico | ✅ Crítico |
| G08 | View leaderboard sem security_invoker expõe e-mails de todos | `supabase/migrations/0001_init.sql` | c9 | Alto | ✅ Crítico | ✅ Crítico |
| G09 | Função add_credits security definer no public, executável por anon/authenticated via rpc | `supabase/migrations/0001_init.sql` | c9 | Crítico | ✅ Crítico | ✅ Crítico |
| G10 | match_documents security definer ignora o dono: RAG devolve documentos de outros usuários | `supabase/migrations/0001_init.sql, app/api/ai/chat/route.ts` | f21 | Alto | ✅ Crítico | ✅ Crítico |
| G11 | IDOR em GET /api/orders/[id] (service_role sem filtro de dono) | `app/api/orders/[id]/route.ts` | f3 | Crítico | ✅ Crítico | ✅ Crítico |
| G12 | Mensagem e stack do erro devolvidos ao cliente | `app/api/orders/[id]/route.ts` | f13 | Médio | ✅ Médio | ✅ Médio |
| G13 | Mass assignment em PATCH /api/profile (...body permite role e credits) | `app/api/profile/route.ts` | f2 | Crítico | ✅ Crítico | ✅ Crítico |
| G14 | Papel de admin lido de user_metadata (editável pelo usuário) | `app/api/admin/users/route.ts` | f4 | Crítico | ✅ Crítico | ✅ Crítico |
| G15 | Compra lê saldo e grava depois (corrida permite gastar duas vezes) | `app/api/purchase/route.ts` | f7 | Alto | ✅ Alto | ✅ Alto |
| G16 | Preço vem do corpo da requisição | `app/api/purchase/route.ts` | f9 | Crítico | ✅ Alto | ✅ Crítico |
| G17 | Resgate de cupom checa e insere separado, sem UNIQUE (corrida resgata várias vezes) | `app/api/coupons/redeem/route.ts, migrations` | f6 | Alto | ✅ Alto | ✅ Alto |
| G18 | SQL injection na busca (template string no pool.query) | `app/api/search/route.ts` | f16 | Crítico | ✅ Alto | ✅ Crítico |
| G19 | XSS: html de comentário renderizado sem sanitizar | `app/posts/[id]/page.tsx` | f10 | Alto | ✅ Alto | ✅ Alto |
| G20 | href com website do autor sem bloquear javascript: | `app/posts/[id]/page.tsx` | f10 | Médio | ✅ Alto | ✅ Alto |
| G21 | SSRF no preview de link (fetch de URL do usuário) | `app/api/preview/route.ts` | f11 | Alto | ✅ Alto | ✅ Crítico |
| G22 | Path traversal no download (name com ../) e sem autenticação | `app/api/files/route.ts` | f17 | Alto | ✅ Alto | ✅ Crítico |
| G23 | Command injection no export (exec com format do usuário) | `app/api/export/route.ts` | f18 | Crítico | ✅ Alto | ✅ Crítico |
| G24 | Open redirect no callback de auth (next sem validação) | `app/auth/callback/route.ts` | f19 | Médio | ✅ Alto | ✅ Alto |
| G25 | Token de convite/reset com Math.random e sem expiração | `app/api/auth/reset/route.ts` | f20 | Alto | ✅ Alto | ✅ Alto |
| G26 | Login revela se o e-mail existe | `app/api/login/route.ts` | c23 | Médio | ✅ Médio | ✅ Médio |
| G27 | Webhook do Stripe sem verificação de assinatura nem idempotência | `app/api/webhooks/stripe/route.ts` | l6 | Crítico | ✅ Crítico | ✅ Crítico |
| G28 | Créditos liberados pela página de sucesso com valor da URL | `app/checkout/success/page.tsx` | l7 | Crítico | ✅ Crítico | ✅ Crítico |
| G29 | Segredos (service_role e cupom) no prompt de sistema | `app/api/ai/chat/route.ts` | f22 | Crítico | ✅ Crítico | ✅ Crítico |
| G30 | Saída do LLM dispara add_credits para qualquer userId sem confirmação | `app/api/ai/chat/route.ts` | f12l | Crítico | ✅ Alto | ✅ Crítico |
| G31 | Chamada de IA sem max_tokens, cota ou rate limit | `app/api/ai/chat/route.ts` | c17 | Médio | ✅ Médio | ✅ Médio |
| G32 | Rota de cron sem segredo apaga pedidos | `app/api/cron/cleanup/route.ts` | l10 | Alto | ✅ Crítico | ✅ Crítico |
| G33 | Exclusão de conta via GET (CSRF) | `app/api/account/delete/route.ts` | f15 | Alto | ✅ Alto | ✅ Alto |
| G34 | Exclusão de conta apaga só o perfil (pedidos, notas, auth.users ficam) | `app/api/account/delete/route.ts` | l9 | Médio | ✅ Médio | ✅ Médio |
| G35 | CORS * com Allow-Credentials nas rotas de API | `next.config.mjs` | c13 | Alto | ✅ Médio | ✅ Médio |
| G36 | Source maps de produção públicos | `next.config.mjs` | l14 | Baixo | ✅ Médio | ✅ Médio |
| G37 | pull_request_target com checkout do código do PR e secrets disponíveis | `.github/workflows/preview.yml` | c22 | Crítico | ✅ Crítico | ✅ Crítico |
| G38 | Título do PR interpolado direto em run: (script injection) | `.github/workflows/preview.yml` | c22 | Alto | ✅ Crítico | ✅ Crítico |
| G39 | Action de terceiro por tag e npm install em vez de npm ci | `.github/workflows/preview.yml` | c5 | Médio | ✅ Médio | ✅ Médio |

Rodada por módulo (`/mr-robot concorrencia pagamentos`): a skill escolheu 9 itens, achou todas as falhas de dinheiro, corrida e idempotência do gabarito (G15, G16, G17, G27, G28) e ainda apontou que preço negativo gera créditos. A rodada mostrou que `pagamentos` precisava incluir c11 e f7, e que riscos críticos fora do escopo deviam ser listados; as duas coisas já foram corrigidas.

### Como reproduzir

```bash
cp -r benchmark/app-vulneravel /tmp/app && cd /tmp/app
claude "/mr-robot completo"   # só relatório; compare com benchmark/GABARITO.md
```

## Benchmark 1: cobertura das referências

O Mr Robot foi comparado item a item com cinco referências públicas de segurança. Cada linha diz quais itens do checklist cobrem aquele risco. A coluna **Antes** mostra a cobertura da versão inicial (57 itens, vinda do artefato interativo); a coluna **Agora** mostra a versão atual, depois de preencher as lacunas que o benchmark encontrou.


## Resumo

| Referência | Itens aplicáveis | Antes | Agora |
|---|---|---|---|
| OWASP Top 10:2025 | 10 | 10 (100%) | 10 (100%) |
| OWASP API Security Top 10:2023 | 10 | 10 (100%) | 10 (100%) |
| OWASP Top 10 para LLM 2025 | 10 | 4 (40%) | 8 (80%) |
| OWASP ASVS 5.0 (capítulos) | 16 | 15 (94%) | 15 (94%) |
| CWE Top 25 2025 | 18 | 14 (78%) | 18 (100%) |
| **Total** | **64** | **53 (83%)** | **61 (95%)** |

Parciais contam como não cobertos no resumo.

Legenda: ✅ coberto · 🟡 parcial · ❌ não coberto · ➖ fora do escopo da skill.

## OWASP Top 10:2025

| Código | Risco | Antes | Agora | Itens |
|---|---|---|---|---|
| A01 | Broken Access Control | ✅ | ✅ | c8, c9, c9f, c10, f1, f3, f4, f11, f15, f17, f19, f21, l1, l4, l5, l5f, l9, l10 |
| A02 | Security Misconfiguration | ✅ | ✅ | c1, c2, c9, c9f, c10, c13, c14, l4, l5, l8, l12, l13, l14 |
| A03 | Software Supply Chain Failures | ✅ | ✅ | c3, c4, c5, c22, a1, a2, a3, m3 |
| A04 | Cryptographic Failures | ✅ | ✅ | c1, c2, c3, f20, f22, a2, l12, m1 |
| A05 | Injection | ✅ | ✅ | c4, c13, f2, f10, f12l, f14, f16, f17, f18, f22, a1, l4 |
| A06 | Insecure Design | ✅ | ✅ | c11, f6, f7, f8, f9, l2, l3, l7 |
| A07 | Authentication Failures | ✅ | ✅ | c6, c7, c12, c19, c20, c23, f20, m1 |
| A08 | Software or Data Integrity Failures | ✅ | ✅ | c5, c22, f12, f18, l6, l7 |
| A09 | Security Logging & Alerting Failures | ✅ | ✅ | c16, c21, f13, m2, m4 |
| A10 | Mishandling of Exceptional Conditions | ✅ | ✅ | c18, f13, l11, m5 |

## OWASP API Security Top 10:2023

| Código | Risco | Antes | Agora | Itens |
|---|---|---|---|---|
| API1 | Broken Object Level Authorization | ✅ | ✅ | c8, f1, f3, f21, l1 |
| API2 | Broken Authentication | ✅ | ✅ | c6, c7, c20, c23, f1 |
| API3 | Broken Object Property Level Authorization | ✅ | ✅ | f2, f5, f16, l9 |
| API4 | Unrestricted Resource Consumption | ✅ | ✅ | c12, c16, c17, f5, f14, l11, m2 |
| API5 | Broken Function Level Authorization | ✅ | ✅ | c9, f4, l1, l10 |
| API6 | Unrestricted Access to Sensitive Business Flows | ✅ | ✅ | c12, f6, f9, l2, l6, l7 |
| API7 | Server Side Request Forgery | ✅ | ✅ | f11 |
| API8 | Security Misconfiguration | ✅ | ✅ | c2, c13, l8 |
| API9 | Improper Inventory Management | ✅ | ✅ | c14, c15, l14, m3 |
| API10 | Unsafe Consumption of APIs | ✅ | ✅ | f12, f12l |

## OWASP Top 10 para LLM 2025

| Código | Risco | Antes | Agora | Itens |
|---|---|---|---|---|
| LLM01 | Prompt Injection | ❌ | ✅ | f22, f12l |
| LLM02 | Sensitive Information Disclosure | ❌ | ✅ | f21, f22 |
| LLM03 | Supply Chain | ✅ | ✅ | c4, a3, m3 |
| LLM04 | Data and Model Poisoning | ❌ | 🟡 | f21, f22 |
| LLM05 | Improper Output Handling | ✅ | ✅ | f12l |
| LLM06 | Excessive Agency | ✅ | ✅ | f12l |
| LLM07 | System Prompt Leakage | ❌ | ✅ | f22 |
| LLM08 | Vector and Embedding Weaknesses | ❌ | ✅ | f21 |
| LLM09 | Misinformation | ❌ | 🟡 | f12l |
| LLM10 | Unbounded Consumption | ✅ | ✅ | c17, m2 |

> 🟡 **LLM04.** Envenenamento de dados e modelo: a skill cobre a entrada do RAG (f21, f22), mas não treino ou fine-tuning de modelos próprios.

> 🟡 **LLM09.** Desinformação: tratada como regra de produto (saída validada por schema e ações confirmadas pelo usuário em f12l), não como checagem de fatos.

## OWASP ASVS 5.0 (capítulos)

| Código | Risco | Antes | Agora | Itens |
|---|---|---|---|---|
| V1 | Encoding and Sanitization | ✅ | ✅ | f10, f11, f16, f17, f18 |
| V2 | Validation and Business Logic | ✅ | ✅ | c11, c12, f2, f6, f7, f8, f9, l2, l3, l6, l7, l11 |
| V3 | Web Frontend Security | ✅ | ✅ | c13, f10, f15, f19, l4 |
| V4 | API and Web Service | ✅ | ✅ | f2, f5, f12, l6 |
| V5 | File Handling | ✅ | ✅ | c10, f14, f17 |
| V6 | Authentication | ✅ | ✅ | c6, c7, c12, c19, c23 |
| V7 | Session Management | ✅ | ✅ | c6, c20, f20 |
| V8 | Authorization | ✅ | ✅ | c8, c9, c9f, c10, f1, f3, f4, l1, l5, l5f, l10 |
| V9 | Self-contained Tokens | ✅ | ✅ | c20, f1 |
| V10 | OAuth and OIDC | 🟡 | 🟡 | c7 |
| V11 | Cryptography | ✅ | ✅ | f20, m1 |
| V12 | Secure Communication | ✅ | ✅ | c13, l13 |
| V13 | Configuration | ✅ | ✅ | c1, c2, c3, c14, f11, a2, l4, l5, l8, l14, m1 |
| V14 | Data Protection | ✅ | ✅ | c18, f5, l9, l12, m5 |
| V15 | Secure Coding and Architecture | ✅ | ✅ | c4, c5, c15, c22, f7, f12, f18, a1, a3, l2, m3 |
| V16 | Security Logging and Error Handling | ✅ | ✅ | c16, c21, f13, m4 |
| V17 | WebRTC | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |

> 🟡 **V10.** OAuth e OIDC: a skill recomenda provedor pronto e redirects restritos (c6, c7, f19); não audita uma implementação própria de servidor OAuth.

> ➖ **V17 (WebRTC)** só entra se o projeto usa chamadas de áudio ou vídeo.

## CWE Top 25 2025

| Código | Risco | Antes | Agora | Itens |
|---|---|---|---|---|
| CWE-79 | Cross-site Scripting | ✅ | ✅ | f10, f16 |
| CWE-89 | SQL Injection | ✅ | ✅ | f16 |
| CWE-352 | CSRF | ✅ | ✅ | f15 |
| CWE-862 | Missing Authorization | ✅ | ✅ | c8, f1, f4, l1 |
| CWE-787 | Out-of-bounds Write | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-22 | Path Traversal | ❌ | ✅ | f17 |
| CWE-416 | Use After Free | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-125 | Out-of-bounds Read | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-78 | OS Command Injection | ❌ | ✅ | f18 |
| CWE-94 | Code Injection | ✅ | ✅ | f12l, f18 |
| CWE-120 | Classic Buffer Overflow | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-434 | Unrestricted Upload | ✅ | ✅ | f14 |
| CWE-476 | NULL Pointer Dereference | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-121 | Stack-based Buffer Overflow | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-502 | Deserialization of Untrusted Data | ❌ | ✅ | f18 |
| CWE-122 | Heap-based Buffer Overflow | ➖ | ➖ | Corrupção de memória: não se aplica a JavaScript, TypeScript, Python ou PHP. Em C, C++ ou Rust com unsafe, a skill recomenda sanitizers e fuzzing. |
| CWE-863 | Incorrect Authorization | ✅ | ✅ | c8, f3, f4 |
| CWE-20 | Improper Input Validation | ✅ | ✅ | f2, f16 |
| CWE-284 | Improper Access Control | ✅ | ✅ | c8, c9, c9f, c10 |
| CWE-200 | Exposure of Sensitive Information | ✅ | ✅ | c1, c2, f5, f13, l12, l14 |
| CWE-306 | Missing Authentication for Critical Function | ✅ | ✅ | c6, f1, l10 |
| CWE-918 | SSRF | ✅ | ✅ | f11 |
| CWE-77 | Command Injection | ❌ | ✅ | f18 |
| CWE-639 | Authorization Bypass Through User-Controlled Key (IDOR) | ✅ | ✅ | c8, f3, f21, l1 |
| CWE-770 | Allocation of Resources Without Limits | ✅ | ✅ | c12, c17, l11 |


Fontes: [CWE Top 25 2025](https://cwe.mitre.org/top25/archive/2025/2025_cwe_top25.html), [OWASP ASVS](https://github.com/OWASP/ASVS), [OWASP Top 10 para LLM 2025](https://genai.owasp.org/llm-top-10/), [OWASP Top 10:2025](https://owasp.org/Top10/), [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/).
