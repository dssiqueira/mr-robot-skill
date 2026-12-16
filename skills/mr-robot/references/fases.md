# Linha do tempo Mr Robot

Oito fases, da ideia ao crescimento. Cada atividade lista os itens do checklist que ela fecha (veja checklist.md) e as ferramentas sugeridas (veja ferramentas.md). Use as fases para decidir **por onde começar**: a primeira fase com itens pendentes é a fase atual do projeto.

## Fase 1. Planejamento (antes de codar)

1. **Modelar ameaças.** Liste o que tem valor (dinheiro, dados, ranking) e quem teria interesse em atacar. Trinta minutos bastam.

2. **Escolher auth e controle de acesso.** Provedor pronto de autenticação e banco com regra por dono.
   - Itens: c6, c8, c7, c20, c23
   - Ferramentas: Pwned Passwords

3. **Desenhar as regras do banco.** Quem é dono de cada tabela, o que é único e o que nunca pode ficar negativo.
   - Itens: c11, c9, c9f, c10
   - Ferramentas: Supabase Security Advisor, Firebase Rules Unit Testing

## Fase 2. Setup (dia 1 do repositório)

1. **Segredos fora do código.** Nada de chave no repositório nem em variável pública.
   - Itens: c1, c2, c3
   - Ferramentas: Gitleaks, GitHub Secret scanning

2. **CI de segurança.** Análise de código e dependências a cada pull request.
   - Itens: c4, c5, c22
   - Ferramentas: Semgrep, CodeQL, Dependabot

3. **Proteções básicas.** Rate limit, headers e ambientes de teste isolados.
   - Itens: c12, c13, c14
   - Ferramentas: Upstash Ratelimit, Vercel Firewall

4. **Visibilidade.** Erros, gastos e backups desde o primeiro deploy.
   - Itens: c16, c18, c19, c15, c21
   - Ferramentas: Sentry

## Fase 3. Desenvolvimento (a cada feature)

1. **Testar SQL injection e input malicioso.** Cada endpoint novo ganha testes com payloads de injeção e campos extras.
   - Itens: f2, f16, f5, f13, f17, f18
   - Ferramentas: Zod, OWASP ZAP

2. **Testar concorrência.** Dispare 20 requisições iguais em paralelo nas operações de saldo, estoque e compra.
   - Itens: f6, f7, f8, f9
   - Ferramentas: k6

3. **Testar autorização.** Usuário A tentando ler e alterar dados de B em cada rota nova.
   - Itens: f1, f3, f4, f15, f20
   - Ferramentas: Burp Suite Community

4. **Sanitizar o que vem de fora.** HTML, URLs, respostas de APIs e de LLMs.
   - Itens: f10, f11, f12, f12l, f14, f19, f21, f22
   - Ferramentas: DOMPurify

## Fase 4. Pull request (automático no CI)

1. **Análise de código.** Merge bloqueado com alerta grave.
   - Itens: a1
   - Ferramentas: Semgrep, CodeQL

2. **Segredos.** Push bloqueado com chave no commit.
   - Itens: a2
   - Ferramentas: Gitleaks, GitHub Secret scanning

3. **Dependências.** Atualizações de segurança revisadas.
   - Itens: a3
   - Ferramentas: Dependabot, Renovate, Socket

## Fase 5. Pré-lançamento (em staging)

1. **Pentest.** Ataque automatizado contra staging, com prova de conceito de cada falha.
   - Itens: l4, l1
   - Ferramentas: Strix, OWASP ZAP, Nuclei

2. **Teste de carga.** Simule 2x o pico estimado na calculadora de escala.
   - Itens: l11, l2, l3
   - Ferramentas: k6, Artillery

3. **Revisão de configuração.** Headers, HTTPS, variáveis de produção e painel do banco.
   - Itens: l5, l5f, l8, l10, l12, l13, l14
   - Ferramentas: Mozilla HTTP Observatory, SSL Labs, Supabase Security Advisor

4. **Dinheiro e integrações.** Pagamentos e webhooks à prova de repetição e fraude.
   - Itens: l6, l7, l9

## Fase 6. Lançamento (primeira semana)

1. **Olho nos alertas.** Erros, picos de 401, 403 e 429, e gasto diário dos provedores.
   - Itens: m4, m2
   - Ferramentas: Sentry

2. **Anti-bot ligado.** CAPTCHA no cadastro e limites mais apertados nas rotas sensíveis.
   - Itens: c12, c17
   - Ferramentas: Cloudflare Turnstile, hCaptcha, Vercel Firewall

## Fase 7. Produção (todo mês)

1. **Manutenção.** Chaves rotacionadas, dependências auditadas e backup restaurado.
   - Itens: m1, m3, m5
   - Ferramentas: OSV-Scanner, Dependabot, TruffleHog

2. **Pentest de novo.** A cada trimestre ou mudança grande.
   - Itens: l4
   - Ferramentas: Strix, Nuclei

## Fase 8. Crescimento (a cada 10x de usuários)

1. **Rever a escala.** Atualize os números na calculadora e veja os serviços do novo estágio.

2. **Teste de carga de novo.** Com o novo pico estimado.
   - Itens: l11
   - Ferramentas: k6
