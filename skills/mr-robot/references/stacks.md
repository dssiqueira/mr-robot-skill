# Stacks, caça e armadilhas

## Detecção

Leia antes de qualquer outra coisa (só leitura):

| Sinal | Indica |
|---|---|
| `package.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lockb` | Node; veja dependências |
| `next` nas dependências, `app/` ou `pages/`, `middleware.ts` | Next.js (rotas em `app/**/route.ts`, `pages/api/**`, server actions com `"use server"`) |
| `vite`, `@remix-run/*`, `astro`, `@sveltejs/kit`, `nuxt` | Outros frameworks web |
| `express`, `fastify`, `hono`, `@nestjs/*` | API Node própria |
| `requirements.txt`, `pyproject.toml` com `django`, `fastapi`, `flask` | Python |
| `@supabase/supabase-js`, `@supabase/ssr`, pasta `supabase/` (migrations, functions) | Supabase |
| `firebase`, `firebase-admin`, `firestore.rules`, `firebase.json` | Firebase |
| `prisma/schema.prisma`, `drizzle.config.*`, `pg`, `mysql2`, `knex` | SQL próprio |
| `mongoose`, `mongodb` | MongoDB |
| `vercel.json`, `.vercel/` | Vercel |
| `netlify.toml` | Netlify |
| `wrangler.toml` | Cloudflare |
| `Dockerfile`, `docker-compose.yml`, `nginx.conf` | VPS/Docker |
| `terraform/`, `*.tf`, `serverless.yml`, `cdk.json` | AWS/GCP/Azure |
| `stripe`, `mercadopago`, `@pagar.me/*`, `asaas`, rotas `webhook` | Pagamentos e webhooks |
| `openai`, `@anthropic-ai/sdk`, `ai` (Vercel AI SDK), `langchain`, `@google/genai` | IA/LLM |
| `multer`, `formidable`, `storage.from(`, `uploadBytes`, `@aws-sdk/client-s3` | Upload |
| `.env.example`, `.env*` | Variáveis (nunca imprima valores) |
| `.github/workflows/`, `.github/dependabot.yml`, `renovate.json`, `.pre-commit-config.yaml`, `.gitleaks.toml` | CI e supply chain já existentes |

## Caça: padrões para procurar

Use `grep -rn` (ou ripgrep) ignorando `node_modules`, `.next`, `dist`, `build`. Cada resultado é um **candidato**: leia o código antes de concluir.

**Segredos e configuração (c1, c2, l8)**
- `NEXT_PUBLIC_.*(SECRET|SERVICE|PRIVATE|KEY)`, `VITE_.*SECRET`, `EXPO_PUBLIC_.*SECRET`
- `service_role`, `SUPABASE_SERVICE_ROLE_KEY` em arquivo que roda no cliente (`"use client"`, `src/components`, `pages/` sem `api`)
- `sk_live_`, `sk-`, `AKIA`, `-----BEGIN .*PRIVATE KEY`, `ghp_`, `xox[bp]-`
- `.env` fora do `.gitignore`; `git log --all --oneline -- .env` para ver se já foi commitado

**Autenticação e autorização (c6, c8, f1, f3, f4, l1)**
- `getSession()` usado para decidir acesso no servidor (Supabase): troque por `getUser()` (ou `getClaims()` com verificação de assinatura)
- `req.body.userId`, `body.user_id`, `searchParams.get("userId")`, `params.userId` usados como identidade
- Queries por id sem filtro de dono: `.eq("id", id)` sem `.eq("user_id", user.id)`, `findById(`, `findUnique({ where: { id` sem dono
- Papel vindo do cliente: `role` ou `is_admin` no body, em `user_metadata` (editável pelo usuário no Supabase; use `app_metadata` ou tabela)
- Rotas `/admin`, `/api/admin`, `/internal`, `/cron` sem checagem de papel ou segredo
- `middleware.ts` como única proteção: middleware é atalho de UX; a checagem precisa existir também na rota/ação

**Input, injeção e XSS (f2, f10, f16)**
- SQL montado com template string: `` `SELECT ... ${ `` , `.raw(`, `$queryRawUnsafe`, `sequelize.query(` com concatenação
- Mongo com objeto do usuário direto no filtro: `find(req.body)`, `findOne({ email: req.body.email })` sem validar tipo
- `dangerouslySetInnerHTML`, `v-html`, `innerHTML =`, `{@html`, `marked(` sem DOMPurify
- `href={` com valor do usuário sem checar `https:` (bloqueie `javascript:`)
- `eval(`, `new Function(`, `child_process`, `exec(` com input
- Endpoints sem schema (Zod/Valibot) ou schema sem `.strict()`; `...req.body` espalhado em insert/update (mass assignment)

**SSRF (f11)**
- `fetch(` / `axios(` com URL vinda do usuário (preview de link, webhook configurável, importar por URL, imagem remota)
- Correção: allowlist de domínios quando der; senão resolver DNS e bloquear `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`; sem seguir redirect para interno; timeout e limite de tamanho

**CSRF (f15)**
- Ação que muda estado via `GET`
- Cookie de sessão sem `SameSite=Lax`/`Strict`; rotas POST com cookie e sem checar `Origin`. Server actions do Next já checam Origin, mas rotas `route.ts` não.

**Idempotência e concorrência (f6, f7, f9, l2, l3)**
- Padrão perigoso "lê, calcula no JS, grava": `select saldo` → `if (saldo >= preco)` → `update saldo = saldo - preco` em chamadas separadas
- Correção: uma única query condicional (`update ... set saldo = saldo - :preco where id = :id and saldo >= :preco returning *`), função SQL via `rpc()`, `runTransaction` no Firestore, `findOneAndUpdate` com condição no Mongo
- Criação que pode duplicar (pedido, inscrição, voto, resgate de cupom): `UNIQUE` natural + `on conflict do nothing`, ou tabela `idempotency_keys`
- Preço, pontos, desconto ou prazo vindos do cliente: o front manda só o ID; o servidor calcula e usa o relógio do servidor

**Respostas e erros (f5, f13)**
- `select("*")` ou retorno do objeto inteiro do usuário (hash, e-mail, tokens) para o cliente
- Listas sem `limit`/paginação
- `catch (e) { return Response.json(e) }`, stack trace na resposta; checagem de permissão que, ao falhar, deixa passar

**Rate limit, headers, CORS (c12, c13)**
- Login, cadastro, reset de senha, envio de e-mail/SMS e rotas de IA sem limite
- `Access-Control-Allow-Origin: *` com credenciais ou em rota autenticada
- `next.config.*` / `vercel.json` / `netlify.toml` / Nginx sem `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options` ou `frame-ancestors`

**Supply chain (c3, c4, c5, a1–a3, m3)**
- Lockfile ausente ou no `.gitignore`; CI com `npm install` em vez de `npm ci`
- `uses: alguem/acao@v1` (tag) em vez de SHA; `pull_request_target` com checkout do código do PR; `permissions:` ausente ou `write-all`
- `postinstall` em dependências desconhecidas; pacotes com nome parecido com populares (typosquatting); pacote sugerido por IA que não existe no registry (slopsquatting): confira no npm antes de instalar

## Armadilhas por stack

### Supabase
- **RLS desligado** em qualquer tabela do schema `public` = tabela aberta para quem tem a anon key (que é pública). Procure `create table` nas migrations sem `enable row level security` correspondente.
- Policy só com `using` e sem `with check` em insert/update: o usuário grava linha com `user_id` de outro.
- Policy `using (true)` ou `to public` em tabela com dado pessoal.
- **Views** contornam RLS por padrão: use `with (security_invoker = true)` (Postgres 15+).
- **Funções `security definer`** no schema `public` são chamáveis por `rpc()` por qualquer um: `revoke execute on function ... from anon, authenticated` ou mova para schema privado; sempre `set search_path = ''`.
- `service_role` só no servidor, nunca no cliente nem em variável `NEXT_PUBLIC_`.
- `getSession()` no servidor não valida o JWT; use `getUser()`.
- `user_metadata` é editável pelo próprio usuário: não use para papel ou plano.
- Storage: bucket público para arquivo de usuário; sem policy por pasta `auth.uid()`; URLs assinadas longas demais.
- Edge Functions com `verify_jwt = false` sem outra verificação.
- Auth: confirmação de e-mail, Leaked password protection, Redirect URLs restritos, rate limits do Auth, MFA para admin.
- **Realtime:** canais privados com autorização (`realtime.messages` com RLS); Postgres Changes respeita o RLS da tabela, então tabela sem RLS vaza em tempo real.
- **Data API:** exponha só os schemas necessários (Settings > API > Exposed schemas); tabela em schema exposto sem RLS fica acessível pela anon key. Se não usa GraphQL, desative `pg_graphql`.
- **Rede e banco:** SSL enforcement ligado, Network restrictions para o acesso direto ao Postgres, senha do banco forte e fora do repositório.
- **E-mail:** SMTP próprio para os e-mails de Auth em produção (o padrão tem limite baixo e remetente genérico).
- **Backups:** confira o plano; Point-in-Time Recovery para dados que não podem se perder.
- Rode o **Security Advisor** (Database > Advisors) e trate cada pendência.

### Firebase
- Regras `allow read, write: if true;` ou `if request.time < timestamp.date(...)` (modo de teste).
- Regras que checam só `request.auth != null` (qualquer logado lê tudo) em vez de `request.auth.uid == resource.data.ownerId`.
- `request.resource.data` sem validar campos (usuário grava `role: "admin"`).
- Token só no `localStorage`; App Check desligado; chaves do Admin SDK no cliente.
- Teste as regras com `@firebase/rules-unit-testing` no emulador.

### Next.js
- Server actions são endpoints públicos: valide input e autorize dentro de cada uma.
- `middleware.ts` não basta para autorização (houve bypass por header `x-middleware-subrequest` em versões antigas; mantenha o Next atualizado).
- Dados sensíveis passados de Server Component para Client Component vão para o HTML; use `server-only` e taint APIs.
- Route handlers com cookie precisam de proteção CSRF (checar `Origin`).
- `next/image` com `remotePatterns` muito aberto vira proxy; restrinja domínios.

### SQL próprio, Prisma, Drizzle
- `$queryRawUnsafe`/`sql.raw` com input; prefira queries parametrizadas.
- Filtro de dono centralizado (repositório ou extensão do client) para não esquecer em nenhuma query.
- `SELECT ... FOR UPDATE` dentro de transação, ou update condicional, em qualquer leitura seguida de escrita.

### MongoDB
- Operadores injetados (`{"$ne": null}`, `{"$gt": ""}`): valide tipos com schema antes da query.
- `findOneAndUpdate` com a condição no filtro para operações atômicas.

## IA / LLM (c17, f12l)

- Saída do modelo é **input não confiável**: valide com schema (structured output) antes de usar, nunca jogue em `eval`, SQL, shell ou `innerHTML`.
- **Prompt injection indireta:** texto de páginas, e-mails, PDFs e arquivos do usuário pode conter instruções. Separe instruções de dados, e não dê ao agente ferramentas que ele não precisa.
- Ferramentas do agente rodam com a **permissão do usuário logado**, não com `service_role`; ações destrutivas ou com custo pedem confirmação humana.
- Não coloque segredos nem dados de outros usuários no prompt; o modelo pode repetir.
- Custo: `max_tokens` em toda chamada, cota diária por usuário, rate limit na rota e teto de gasto no provedor.
- Chave do provedor de IA só no servidor.

## Pagamentos e webhooks (l6, l7)

- Preço vem do servidor (ID do produto, nunca o valor do cliente).
- Liberação só pelo webhook verificado, nunca pela página de retorno.
- Assinatura verificada sobre o **corpo bruto** (no Next, `await req.text()` antes de parsear).
- ID do evento gravado com `UNIQUE` para reprocessamento seguro; responda 2xx rápido e processe de forma idempotente.

## LGPD (l9 e dados pessoais em geral)

- Coletar só o necessário; saber onde cada dado pessoal fica (inventário, c15).
- Exclusão de conta apaga de verdade: tabelas relacionadas, arquivos no storage, cópias em serviços de terceiros (e-mail, analytics).
- Exportação dos dados do usuário quando ele pedir.
- Logs sem senha, token, documento ou cartão; mascarar e-mail e telefone.
- Política de privacidade e base legal para cada uso; consentimento para marketing.
- Incidente com dado pessoal precisa ser comunicado à ANPD e aos titulares: tenha um plano mínimo.
