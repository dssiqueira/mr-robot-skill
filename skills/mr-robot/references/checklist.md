# Checklist Mr Robot

Cada item tem um ID estável (use-o no relatório), o que garantir, como fazer, os riscos OWASP que cobre (Top 10:2025 = A01–A10, API Security Top 10:2023 = API1–API10), as referências cruzadas (CWE Top 25 2025, capítulos do ASVS 5.0, OWASP Top 10 para LLM 2025) e os módulos em que aparece (veja modulos.md). Itens com **Condição** só se aplicam quando a stack ou o recurso existe. Itens marcados **[fora do código]** são verificados em painéis e contas: pergunte ao usuário em vez de tentar deduzir pelo repositório.

## Ao criar o projeto (setup)

### c1. Segredos fora do código e do repositório
- **Como:** Arquivo .env no .gitignore. Rode gitleaks detect para conferir o histórico também.
- **OWASP:** A02 (Security Misconfiguration), A04 (Cryptographic Failures)
- **Referências:** ASVS V13 · CWE-200
- **Módulos:** segredos

### c2. Nenhum segredo em variável exposta ao front
- **Como:** Prefixos como NEXT_PUBLIC_, VITE_ e EXPO_PUBLIC_ vão para o navegador. Chaves de pagamento, IA e admin do banco ficam só no servidor.
- **OWASP:** A02 (Security Misconfiguration), A04 (Cryptographic Failures), API8 (Security Misconfiguration)
- **Referências:** ASVS V13 · CWE-200
- **Módulos:** segredos

### c3. Varredura de segredos a cada commit
- **Como:** Gitleaks como pre-commit e, no GitHub, Secret scanning e Push protection ativos.
- **OWASP:** A03 (Software Supply Chain Failures), A04 (Cryptographic Failures)
- **Referências:** ASVS V13
- **Módulos:** segredos, supply-chain

### c4. Alertas de dependências e análise de código no CI
- **Como:** Dependabot ou Renovate, e Semgrep rodando a cada pull request.
- **OWASP:** A03 (Software Supply Chain Failures), A05 (Injection)
- **Referências:** ASVS V15
- **Módulos:** supply-chain

### c5. Instalação travada e CI fixado
- **Como:** Lockfile commitado, npm ci ou pnpm install --frozen-lockfile, e GitHub Actions de terceiros fixadas por SHA.
- **OWASP:** A03 (Software Supply Chain Failures), A08 (Software or Data Integrity Failures)
- **Referências:** ASVS V15
- **Módulos:** supply-chain

### c6. Autenticação por provedor pronto, sessão em cookie httpOnly
- **Como:** 
  - **Supabase:** Supabase Auth com @supabase/ssr, que já grava a sessão em cookie.
  - **Firebase:** Firebase Auth com session cookies no servidor, não só o token no localStorage.
  - **Outros bancos:** Auth.js, Clerk, Better Auth ou o provedor do seu framework. Nunca um sistema de senha próprio.
- **OWASP:** A07 (Authentication Failures), API2 (Broken Authentication)
- **Referências:** ASVS V6 V7 · CWE-306
- **Módulos:** auth
- **Condição:** só se o projeto tem login

### c7. Cadastro protegido: e-mail confirmado, senha vazada bloqueada, redirects restritos
- **Como:** 
  - **Supabase:** Em Authentication: confirmação de e-mail, Leaked password protection e Redirect URLs só com seus domínios.
  - **Firebase:** Verificação de e-mail, domínios autorizados restritos e App Check ativo.
  - **Outros bancos:** Confirme o e-mail, consulte senhas vazadas (Have I Been Pwned) e aceite redirect só para seus domínios.
- **OWASP:** A07 (Authentication Failures), API2 (Broken Authentication)
- **Referências:** ASVS V6 V10
- **Módulos:** auth
- **Condição:** só se o projeto tem login

### c8. Controle de acesso por dono na camada de dados
- **Como:** 
  - **Supabase:** RLS ativado em todas as tabelas, com using e with check comparando auth.uid() ao dono.
  - **Firebase:** Security Rules comparando request.auth.uid ao dono do documento, em leitura e escrita.
  - **MongoDB:** Toda query inclui o dono vindo do token. Centralize num repositório ou middleware para não esquecer.
  - **Outros bancos:** Toda query filtra pelo dono vindo do token. No Postgres, considere Row Level Security.
- **OWASP:** A01 (Broken Access Control), API1 (Broken Object Level Authorization)
- **Referências:** ASVS V8 · CWE-862 CWE-863 CWE-284 CWE-639
- **Módulos:** acesso
- **Condição:** só se o projeto tem login

### c9. Views sem bypass de RLS e funções internas fechadas
- **Como:** Views com security_invoker = true. Funções internas: revoke execute de anon e authenticated, ou fora do schema public.
- **OWASP:** A01 (Broken Access Control), A02 (Security Misconfiguration), API5 (Broken Function Level Authorization)
- **Referências:** ASVS V8 · CWE-284
- **Módulos:** acesso
- **Condição:** só Supabase

### c9f. Security Rules fora do modo de teste
- **Como:** Nenhuma regra allow read, write: if true. Teste as regras no emulador do Firebase.
- **OWASP:** A01 (Broken Access Control), A02 (Security Misconfiguration)
- **Referências:** ASVS V8 · CWE-284
- **Módulos:** acesso
- **Condição:** só Firebase

### c10. Arquivos de usuário privados, com link temporário
- **Como:** Bucket privado, pasta por usuário e URL assinada com validade curta.
- **OWASP:** A01 (Broken Access Control), A02 (Security Misconfiguration)
- **Referências:** ASVS V5 V8 · CWE-284
- **Módulos:** acesso
- **Condição:** só se tem upload de arquivos

### c11. Regras de integridade no banco
- **Como:** unique, check, not null e foreign key como última barreira contra duplicidade e valores inválidos.
- **OWASP:** A06 (Insecure Design)
- **Referências:** ASVS V2
- **Módulos:** concorrencia, pagamentos

### c12. Rate limit global e mais apertado em login, cadastro e IA
- **Como:** 
  - **Vercel:** Regras de rate limit no Vercel Firewall ou @upstash/ratelimit.
  - **Netlify:** Rate limiting da Netlify ou Upstash nas functions.
  - **Cloudflare:** Rate Limiting rules da Cloudflare.
  - **AWS, GCP ou Azure:** AWS WAF, Cloud Armor ou Azure Front Door com regras de taxa.
  - **VPS ou Docker:** limit_req no Nginx e Cloudflare na frente.
  - **Outras hospedagens:** Middleware de rate limit com Redis, por usuário e por IP.
- **OWASP:** API4 (Unrestricted Resource Consumption), API6 (Unrestricted Access to Sensitive Business Flows), A07 (Authentication Failures)
- **Referências:** ASVS V2 V6 · CWE-770
- **Módulos:** infra, carga

### c13. Headers de segurança e CORS restrito
- **Como:** Content-Security-Policy, X-Frame-Options, HSTS. CORS só para seus domínios, nunca * em rota autenticada.
- **OWASP:** A02 (Security Misconfiguration), A05 (Injection), API8 (Security Misconfiguration)
- **Referências:** ASVS V3 V12
- **Módulos:** infra

### c14. Ambientes de teste protegidos e sem dados de produção
- **Como:** 
  - **Vercel:** Deployment Protection nos previews e banco separado para eles.
  - **Netlify:** Proteção por senha nos deploy previews e banco separado.
  - **Outras hospedagens:** Staging com senha ou VPN e banco próprio, nunca o de produção.
- **OWASP:** A02 (Security Misconfiguration), API9 (Improper Inventory Management)
- **Referências:** ASVS V13
- **Módulos:** infra

### c15. Projeto no inventário [fora do código]
- **Como:** Anote domínios, ambientes, chaves e onde cada coisa roda. Não dá para proteger o que foi esquecido.
- **OWASP:** API9 (Improper Inventory Management)
- **Referências:** ASVS V15
- **Módulos:** lgpd

### c16. Monitoramento de erros e alerta de gastos
- **Como:** Sentry ou similar com alerta, e limite de gasto em cada provedor pago.
- **OWASP:** A09 (Security Logging & Alerting Failures), API4 (Unrestricted Resource Consumption)
- **Referências:** ASVS V16
- **Módulos:** monitoramento

### c17. Custo de IA sob controle
- **Como:** max_tokens em toda chamada, cota diária por usuário e teto de gasto no provedor.
- **OWASP:** API4 (Unrestricted Resource Consumption)
- **Referências:** LLM10 · CWE-770
- **Módulos:** llm
- **Condição:** só se usa IA/LLM

### c18. Backups automáticos ativos [fora do código]
- **Como:** Confira no plano do banco a frequência e por quanto tempo guarda.
- **OWASP:** A10 (Mishandling of Exceptional Conditions)
- **Referências:** ASVS V14
- **Módulos:** monitoramento

### c19. MFA nas contas de admin [fora do código]
- **Como:** GitHub, hospedagem, banco, provedores de IA e de pagamento.
- **OWASP:** A07 (Authentication Failures)
- **Referências:** ASVS V6
- **Módulos:** auth

### c20. Sessão expira e é revogada no logout e na troca de senha
- **Como:** Tempo de vida curto para o token de acesso, refresh com rotação, logout que invalida no servidor e troca de senha que derruba as outras sessões.
- **OWASP:** A07 (Authentication Failures), API2 (Broken Authentication)
- **Referências:** ASVS V7 V9
- **Módulos:** auth
- **Condição:** só se o projeto tem login

### c21. Eventos de segurança registrados sem dados sensíveis
- **Como:** Login com falha, acesso negado (403), troca de senha e de e-mail, ações de admin e erros de validação em massa vão para o log com usuário, IP e horário. Nunca senha, token, documento ou cartão.
- **OWASP:** A09 (Security Logging & Alerting Failures)
- **Referências:** ASVS V16
- **Módulos:** lgpd, monitoramento

### c22. Workflows do CI com permissões mínimas
- **Como:** permissions: read-all no topo e escrita só no job que precisa. Evite pull_request_target com checkout do código do PR e nunca interpole título ou corpo de PR direto em run:.
- **OWASP:** A03 (Software Supply Chain Failures), A08 (Software or Data Integrity Failures)
- **Referências:** ASVS V15
- **Módulos:** supply-chain

### c23. Login e recuperação de senha não revelam se a conta existe
- **Como:** Mesma mensagem e mesmo tempo de resposta para e-mail existente ou não, com rate limit e CAPTCHA no reset.
- **OWASP:** A07 (Authentication Failures), API2 (Broken Authentication)
- **Referências:** ASVS V6
- **Módulos:** auth
- **Condição:** só se o projeto tem login

## A cada feature ou endpoint

### f1. Usuário identificado pelo token validado, nunca pelo corpo ou URL
- **Como:** 
  - **Supabase:** supabase.auth.getUser() no servidor, não getSession().
  - **Firebase:** verifyIdToken ou verifySessionCookie do Admin SDK no servidor.
  - **Outros bancos:** Valide assinatura e expiração do token no servidor e use o id que vem dele.
- **OWASP:** A01 (Broken Access Control), API1 (Broken Object Level Authorization), API2 (Broken Authentication)
- **Referências:** ASVS V8 V9 · CWE-862 CWE-306
- **Módulos:** auth
- **Condição:** só se o projeto tem login

### f2. Input validado por schema, rejeitando campos extras
- **Como:** Zod, Valibot ou similar com .strict(), para ninguém mandar is_admin: true junto.
- **OWASP:** A05 (Injection), API3 (Broken Object Property Level Authorization)
- **Referências:** ASVS V2 V4 · CWE-20
- **Módulos:** endpoints

### f3. Autorização por recurso: esse usuário pode mexer nisso?
- **Como:** WHERE id = :id AND dono_id = :usuario_do_token. Teste trocando o ID.
- **OWASP:** A01 (Broken Access Control), API1 (Broken Object Level Authorization)
- **Referências:** ASVS V8 · CWE-639 CWE-863
- **Módulos:** acesso
- **Condição:** só se o projeto tem login

### f4. Ações de admin checam o papel no servidor
- **Como:** Papel guardado em tabela ou claim do servidor, nunca em dado que o usuário edita.
- **OWASP:** A01 (Broken Access Control), API5 (Broken Function Level Authorization)
- **Referências:** ASVS V8 · CWE-862 CWE-863
- **Módulos:** acesso
- **Condição:** só se o projeto tem login

### f5. Resposta só com os campos necessários e listas paginadas
- **Como:** Selecione colunas e limite a 50 itens por página.
- **OWASP:** API3 (Broken Object Property Level Authorization), API4 (Unrestricted Resource Consumption)
- **Referências:** ASVS V4 V14 · CWE-200
- **Módulos:** endpoints, lgpd

### f6. Operação que cria ou soma valores é idempotente
- **Como:** Chave Idempotency-Key por intenção, ou UNIQUE natural com on conflict do nothing.
- **OWASP:** A06 (Insecure Design), API6 (Unrestricted Access to Sensitive Business Flows)
- **Referências:** ASVS V2
- **Módulos:** concorrencia, pagamentos

### f7. Operação que lê e depois grava é atômica
- **Como:** 
  - **Supabase:** Função SQL chamada por rpc() com UPDATE ... WHERE saldo >= preco.
  - **Firebase:** runTransaction do Firestore para ler e gravar juntos.
  - **MongoDB:** findOneAndUpdate com a condição no filtro, ou transação.
  - **Outros bancos:** UPDATE ... WHERE condição numa única query, ou transação com SELECT FOR UPDATE.
- **OWASP:** A06 (Insecure Design)
- **Referências:** ASVS V2 V15
- **Módulos:** concorrencia, pagamentos

### f8. Botão desabilitado durante o envio
- **Como:** Melhora a experiência. Não protege contra scripts.
- **OWASP:** A06 (Insecure Design)
- **Referências:** ASVS V2
- **Módulos:** concorrencia

### f9. Preços, pontos e prazos calculados no servidor
- **Como:** O front manda só o ID. Horário vem do relógio do servidor.
- **OWASP:** A06 (Insecure Design), API6 (Unrestricted Access to Sensitive Business Flows)
- **Referências:** ASVS V2
- **Módulos:** endpoints, pagamentos

### f10. HTML ou Markdown de terceiros sanitizado
- **Como:** DOMPurify antes de renderizar. Links só com https:, nunca javascript:.
- **OWASP:** A05 (Injection)
- **Referências:** ASVS V1 V3 · CWE-79
- **Módulos:** injecao

### f11. Requisições a URLs externas bloqueiam endereços internos
- **Como:** Bloqueie 127.0.0.1, 10.x, 192.168.x e 169.254.169.254 depois de resolver o DNS.
- **OWASP:** API7 (Server Side Request Forgery), A01 (Broken Access Control)
- **Referências:** ASVS V1 V13 · CWE-918
- **Módulos:** injecao

### f12. Respostas de APIs externas validadas antes de usar
- **Como:** Trate como input de usuário: schema, timeout e limite de tamanho.
- **OWASP:** API10 (Unsafe Consumption of APIs), A08 (Software or Data Integrity Failures)
- **Referências:** ASVS V4 V15
- **Módulos:** endpoints

### f12l. Saída do LLM tratada como input não confiável
- **Como:** Saída estruturada com schema. Ferramentas do agente rodam com a permissão do usuário e ações destrutivas pedem confirmação.
- **OWASP:** API10 (Unsafe Consumption of APIs), A05 (Injection)
- **Referências:** LLM05 LLM06 · CWE-94
- **Módulos:** llm
- **Condição:** só se usa IA/LLM

### f13. Erros genéricos para o usuário e falha fecha o acesso
- **Como:** Detalhes só no log. Se a checagem de permissão der erro, negue.
- **OWASP:** A10 (Mishandling of Exceptional Conditions), A09 (Security Logging & Alerting Failures)
- **Referências:** ASVS V16 · CWE-200
- **Módulos:** endpoints

### f14. Upload validado no servidor
- **Como:** Tipo pelo conteúdo, tamanho máximo e nome gerado pelo servidor.
- **OWASP:** A05 (Injection), API4 (Unrestricted Resource Consumption)
- **Referências:** ASVS V5 · CWE-434
- **Módulos:** injecao
- **Condição:** só se tem upload de arquivos

### f16. Sem injeção: queries parametrizadas e testes de injeção em cada endpoint
- **Como:** SQL e NoSQL sempre parametrizados (nunca template string com input). Cada endpoint ganha testes com aspas, payloads de SQL e NoSQL injection, HTML e campos extras: a query deve continuar parametrizada e o input ser rejeitado.
- **OWASP:** A05 (Injection), API3 (Broken Object Property Level Authorization)
- **Referências:** ASVS V1 · CWE-89 CWE-79 CWE-20
- **Módulos:** endpoints, injecao

### f15. Ações que mudam estado protegidas contra CSRF
- **Como:** Nunca via GET, cookie SameSite=Lax e checagem do header Origin.
- **OWASP:** A01 (Broken Access Control)
- **Referências:** ASVS V3 · CWE-352
- **Módulos:** injecao
- **Condição:** só se o projeto tem login

### f17. Caminhos de arquivo nunca vêm do usuário
- **Como:** Download, leitura e escrita por ID mapeado no servidor. Se precisar de nome, normalize e confirme que o caminho final continua dentro da pasta permitida (sem ../).
- **OWASP:** A01 (Broken Access Control), A05 (Injection)
- **Referências:** ASVS V5 V1 · CWE-22
- **Módulos:** injecao

### f18. Sem execução de comando, código ou desserialização com input
- **Como:** Nada de exec, eval, new Function, child_process com string montada, yaml.load inseguro, pickle ou desserialização de objeto vindo do cliente. Use APIs com lista de argumentos e formatos de dados puros (JSON com schema).
- **OWASP:** A05 (Injection), A08 (Software or Data Integrity Failures)
- **Referências:** ASVS V1 V15 · CWE-78 CWE-77 CWE-94 CWE-502
- **Módulos:** injecao

### f19. Redirects só para destinos permitidos
- **Como:** Parâmetros como next, redirect e returnTo aceitam só caminhos relativos do próprio site ou uma lista de domínios.
- **OWASP:** A01 (Broken Access Control)
- **Referências:** ASVS V3 · CWE-601
- **Módulos:** acesso, injecao

### f20. Tokens e códigos gerados com aleatoriedade criptográfica
- **Como:** crypto.randomUUID ou crypto.getRandomValues, nunca Math.random, para convites, reset, códigos e links mágicos. Compare segredos em tempo constante e expire cada token.
- **OWASP:** A04 (Cryptographic Failures), A07 (Authentication Failures)
- **Referências:** ASVS V11 V7
- **Módulos:** auth

### f21. RAG e busca vetorial respeitam o dono dos dados
- **Como:** Documentos e embeddings guardam o dono e a busca filtra por ele (RLS na tabela de vetores). Conteúdo indexado é tratado como dado, nunca como instrução.
- **OWASP:** A01 (Broken Access Control), API1 (Broken Object Level Authorization)
- **Referências:** LLM08 LLM02 · CWE-639
- **Módulos:** llm
- **Condição:** só se usa IA/LLM

### f22. Prompt de sistema sem segredos e instruções separadas dos dados
- **Como:** Nada de chave, regra de negócio sigilosa ou dado de outro usuário no prompt. Conteúdo externo vai delimitado como dado, e a resposta não decide sozinha permissões.
- **OWASP:** A05 (Injection), A04 (Cryptographic Failures)
- **Referências:** LLM01 LLM07 LLM02
- **Módulos:** llm
- **Condição:** só se usa IA/LLM

## Automático no CI, a cada mudança

### a1. Análise de código sem alertas novos
- **Como:** Bloqueie o merge com alerta de severidade alta.
- **OWASP:** A05 (Injection), A03 (Software Supply Chain Failures)
- **Referências:** ASVS V15
- **Módulos:** supply-chain

### a2. Nenhum segredo detectado no push
- **Como:** Se achar, revogue a chave antes de apagar o commit.
- **OWASP:** A04 (Cryptographic Failures), A03 (Software Supply Chain Failures)
- **Referências:** ASVS V13
- **Módulos:** segredos

### a3. Atualizações de dependências revisadas e aplicadas
- **Como:** Priorize as marcadas como security. Confira também a versão do framework (Next.js, React, Express) contra os avisos de segurança publicados: versões antigas com CVE crítico contam como achado.
- **OWASP:** A03 (Software Supply Chain Failures)
- **Referências:** ASVS V15 · LLM03
- **Módulos:** supply-chain

## Antes de lançar

### l1. Teste com dois usuários: A tenta ler, editar e apagar dados de B
- **Como:** Copie um ID de B e use o token de A em cada rota.
- **OWASP:** A01 (Broken Access Control), API1 (Broken Object Level Authorization), API5 (Broken Function Level Authorization)
- **Referências:** ASVS V8 · CWE-639 CWE-862
- **Módulos:** acesso
- **Condição:** só se o projeto tem login

### l2. Teste de corrida: 20 requisições iguais em paralelo
- **Como:** Promise.all num script ou xargs -P 20 curl. Confira saldo e duplicatas depois.
- **OWASP:** A06 (Insecure Design), API6 (Unrestricted Access to Sensitive Business Flows)
- **Referências:** ASVS V2 V15
- **Módulos:** concorrencia, carga

### l3. Teste de duplo clique e de duas abas
- **Como:** Nas ações principais: comprar, enviar, salvar.
- **OWASP:** A06 (Insecure Design)
- **Referências:** ASVS V2
- **Módulos:** concorrencia

### l4. Varredura dinâmica contra staging
- **Como:** OWASP ZAP ou Strix. Nunca contra produção com dados reais.
- **OWASP:** A01 (Broken Access Control), A05 (Injection), A02 (Security Misconfiguration)
- **Referências:** ASVS V3 V13
- **Módulos:** injecao

### l5. Security Advisor do Supabase sem pendências
- **Como:** Database, Advisors no painel.
- **OWASP:** A01 (Broken Access Control), A02 (Security Misconfiguration)
- **Referências:** ASVS V8 V13
- **Módulos:** acesso
- **Condição:** só Supabase

### l5f. Testes automáticos das Security Rules
- **Como:** @firebase/rules-unit-testing com casos de outro usuário tentando ler e gravar.
- **OWASP:** A01 (Broken Access Control)
- **Referências:** ASVS V8
- **Módulos:** acesso
- **Condição:** só Firebase

### l6. Webhooks com assinatura verificada e reprocessamento seguro
- **Como:** Verifique a assinatura no corpo bruto e grave o ID do evento com UNIQUE.
- **OWASP:** A08 (Software or Data Integrity Failures), API6 (Unrestricted Access to Sensitive Business Flows)
- **Referências:** ASVS V4 V2
- **Módulos:** pagamentos
- **Condição:** só se recebe webhooks

### l7. Pagamento: preço vem do servidor e liberação só pelo webhook
- **Como:** Nunca libere pelo retorno do navegador ou pela página de obrigado.
- **OWASP:** A06 (Insecure Design), A08 (Software or Data Integrity Failures), API6 (Unrestricted Access to Sensitive Business Flows)
- **Referências:** ASVS V2
- **Módulos:** pagamentos
- **Condição:** só se tem pagamentos

### l8. Variáveis de ambiente de produção conferidas
- **Como:** Sem chaves de teste e nenhum segredo em variável pública.
- **OWASP:** A02 (Security Misconfiguration), API8 (Security Misconfiguration)
- **Referências:** ASVS V13
- **Módulos:** segredos

### l9. Exclusão de conta apaga os dados de fato
- **Como:** Inclua arquivos e tabelas relacionadas. Exigência da LGPD.
- **OWASP:** A01 (Broken Access Control), API3 (Broken Object Property Level Authorization)
- **Referências:** ASVS V14
- **Módulos:** lgpd
- **Condição:** só se o projeto tem login

### l11. Teste de carga acima do pico estimado
- **Como:** Simule 2x o pico da calculadora com k6 ou Artillery contra staging. Observe erros, latência e conexões do banco.
- **OWASP:** API4 (Unrestricted Resource Consumption), A10 (Mishandling of Exceptional Conditions)
- **Referências:** ASVS V2 · CWE-770
- **Módulos:** carga

### l10. Rotas de cron e internas exigem segredo
- **Como:** Header com segredo conferido no servidor.
- **OWASP:** A01 (Broken Access Control), API5 (Broken Function Level Authorization)
- **Referências:** ASVS V8 · CWE-306
- **Módulos:** acesso

### l12. Dados sensíveis fora de URLs, logs e cache
- **Como:** Token, e-mail e documento nunca na query string. Respostas com dados pessoais com Cache-Control: no-store e sem cair no cache da CDN.
- **OWASP:** A04 (Cryptographic Failures), A02 (Security Misconfiguration)
- **Referências:** ASVS V14 · CWE-200
- **Módulos:** segredos, lgpd

### l13. Domínio protegido contra e-mail falso [fora do código]
- **Como:** SPF, DKIM e DMARC configurados no domínio que envia e-mails. Evita que alguém mande phishing em seu nome.
- **OWASP:** A02 (Security Misconfiguration)
- **Referências:** ASVS V12
- **Módulos:** infra

### l14. Modo debug desligado e código-fonte não exposto
- **Como:** Sem DEBUG em produção, source maps do front sem dados sensíveis ou privados, e nenhuma rota de teste, seed ou admin provisório no ar.
- **OWASP:** A02 (Security Misconfiguration), API9 (Improper Inventory Management)
- **Referências:** ASVS V13 · CWE-200
- **Módulos:** infra

## Todo mês (manutenção)

### m1. Revisar e rotacionar chaves antigas [fora do código]
- **Como:** Apague as que não usa mais.
- **OWASP:** A04 (Cryptographic Failures), A07 (Authentication Failures)
- **Referências:** ASVS V11 V13
- **Módulos:** segredos

### m2. Conferir gastos dos provedores [fora do código]
- **Como:** Pico de custo costuma ser o primeiro sinal de abuso.
- **OWASP:** API4 (Unrestricted Resource Consumption), A09 (Security Logging & Alerting Failures)
- **Referências:** LLM10
- **Módulos:** monitoramento

### m3. Auditoria de dependências nos projetos parados
- **Como:** npm audit ou OSV-Scanner. Projeto parado ainda está no ar.
- **OWASP:** A03 (Software Supply Chain Failures), API9 (Improper Inventory Management)
- **Referências:** ASVS V15 · LLM03
- **Módulos:** supply-chain

### m4. Logs revisados atrás de picos de 401, 403 e 429 [fora do código]
- **Como:** Muitos do mesmo IP indicam alguém testando a API.
- **OWASP:** A09 (Security Logging & Alerting Failures)
- **Referências:** ASVS V16
- **Módulos:** monitoramento

### m5. Restauração de backup testada [fora do código]
- **Como:** Backup que nunca foi restaurado é só esperança.
- **OWASP:** A10 (Mishandling of Exceptional Conditions)
- **Referências:** ASVS V14
- **Módulos:** monitoramento

## Riscos OWASP de referência

| ID | Risco | Em uma linha |
|---|---|---|
| A01 | Broken Access Control | Usuário acessa dados ou ações de outro. |
| A02 | Security Misconfiguration | Configuração padrão, aberta ou esquecida. |
| A03 | Software Supply Chain Failures | Dependências, CI e pacotes comprometidos. |
| A04 | Cryptographic Failures | Segredos e dados sensíveis sem proteção. |
| A05 | Injection | SQL, XSS, prompt injection e similares. |
| A06 | Insecure Design | Falha de lógica: corrida, duplicidade, regra no cliente. |
| A07 | Authentication Failures | Login, sessão e tokens fracos. |
| A08 | Software or Data Integrity Failures | Webhooks, builds e dados não verificados. |
| A09 | Security Logging & Alerting Failures | Ataques que ninguém vê. |
| A10 | Mishandling of Exceptional Conditions | Erros que vazam dados ou deixam passar. |
| API1 | Broken Object Level Authorization | Trocar o ID e ver o objeto de outro (IDOR). |
| API2 | Broken Authentication | Token ou sessão aceitos sem validação. |
| API3 | Broken Object Property Level Authorization | Campos a mais na resposta ou no input. |
| API4 | Unrestricted Resource Consumption | Sem limite de requisições, tamanho ou custo. |
| API5 | Broken Function Level Authorization | Usuário comum chama função de admin. |
| API6 | Unrestricted Access to Sensitive Business Flows | Bots abusando de compras, cadastros e cupons. |
| API7 | Server Side Request Forgery | Servidor busca uma URL escolhida pelo atacante. |
| API8 | Security Misconfiguration | CORS, headers e ambientes mal configurados. |
| API9 | Improper Inventory Management | Rotas, deploys e ambientes esquecidos no ar. |
| API10 | Unsafe Consumption of APIs | Confiar cegamente em APIs e LLMs de terceiros. |
