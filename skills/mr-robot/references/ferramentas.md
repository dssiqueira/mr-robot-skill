# Ferramentas

Use a ferramenta certa para o item. Ferramentas de ataque (Strix, ZAP, Nuclei, Burp) e de carga (k6, Artillery) **só rodam contra ambientes de teste do próprio usuário**, nunca contra produção com dados reais nem contra sistemas de terceiros.

## Pentest com IA

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Strix](https://github.com/usestrix/strix) | Agentes de IA que atacam o app como um hacker: exploram, validam e geram prova de conceito. | Antes de lançar ou de uma versão grande, contra staging | Open source + custo do LLM |

## Pentest automático

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [OWASP ZAP](https://www.zaproxy.org) | Scanner DAST que navega pelo app e testa XSS, injeção, headers e configuração. | Antes de lançar, no CI contra staging | Grátis |
| [Nuclei](https://github.com/projectdiscovery/nuclei) | Milhares de templates que checam vulnerabilidades e configurações conhecidas. | Varredura periódica dos domínios | Grátis |

## Pentest manual

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Burp Suite Community](https://portswigger.net/burp/communitydownload) | Proxy para interceptar e alterar requisições na mão: ótimo para testar IDOR e troca de token. | Ao testar autorização com dois usuários | Grátis |

## Teste de carga

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [k6](https://k6.io) | Simula milhares de usuários com scripts em JavaScript e mostra onde o app quebra. | Antes de lançar e a cada 10x de usuários, contra staging | Grátis + pago |
| [Artillery](https://www.artillery.io) | Teste de carga com cenários em YAML, bom para fluxos com login. | Alternativa ao k6 | Grátis + pago |

## Análise de código

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Semgrep](https://semgrep.dev) | Encontra padrões inseguros no código: injeção, XSS, segredos, uso errado de libs. | A cada pull request no CI | Grátis + pago |
| [CodeQL](https://docs.github.com/en/code-security/code-scanning) | Análise de código do GitHub, com alertas direto no pull request. | A cada push, via code scanning | Grátis em repo público |

## Segredos

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Procura chaves e senhas no código e em todo o histórico do git. | Pre-commit e no CI | Grátis |
| [TruffleHog](https://github.com/trufflesecurity/trufflehog) | Acha segredos e verifica se ainda estão válidos no provedor. | Auditoria de repositórios antigos | Grátis + pago |
| [GitHub Secret scanning](https://docs.github.com/en/code-security/secret-scanning) | Bloqueia o push quando há uma chave conhecida no commit. | Ativar uma vez em cada repositório | Grátis em repo público |

## Dependências

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Dependabot](https://docs.github.com/en/code-security/dependabot) | Avisa e abre pull request quando uma dependência tem vulnerabilidade. | Ativar uma vez, revisar os PRs | Grátis |
| [Renovate](https://github.com/renovatebot/renovate) | Atualiza dependências com regras finas de agrupamento e agenda. | Alternativa ao Dependabot | Grátis |
| [OSV-Scanner](https://github.com/google/osv-scanner) | Cruza o lockfile com a base OSV de vulnerabilidades. | Projetos parados, todo mês | Grátis |
| [Socket](https://socket.dev) | Detecta pacotes maliciosos e typosquatting antes de instalar. | Ao adicionar pacotes, principalmente sugeridos por IA | Grátis + pago |

## Containers e infra

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Trivy](https://github.com/aquasecurity/trivy) | Verifica imagens Docker, IaC e configurações de nuvem. | Se o projeto usa Docker ou Terraform | Grátis |

## Configuração web

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Mozilla HTTP Observatory](https://developer.mozilla.org/en-US/observatory) | Nota para os headers de segurança do site e o que falta. | Antes de lançar | Grátis |
| [SSL Labs](https://www.ssllabs.com/ssltest/) | Testa o HTTPS do domínio: certificado, protocolos e cifras. | Ao configurar o domínio | Grátis |

## Banco

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Supabase Security Advisor](https://supabase.com/docs/guides/database/database-advisors) | Aponta tabelas sem RLS, funções expostas e outros riscos do projeto. | Antes de lançar e todo mês (só Supabase) | Grátis |
| [Firebase Rules Unit Testing](https://firebase.google.com/docs/rules/unit-tests) | Testes automáticos das Security Rules no emulador. | A cada mudança nas regras (só Firebase) | Grátis |

## Proteção em produção

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Cloudflare Turnstile](https://www.cloudflare.com/application-services/products/turnstile/) | CAPTCHA quase invisível contra bots em cadastro, login e formulários. | Cadastro e login públicos (só se o projeto tem login) | Grátis |
| [hCaptcha](https://www.hcaptcha.com) | Alternativa de CAPTCHA focada em privacidade. | Se não usar Turnstile (só se o projeto tem login) | Grátis + pago |
| [Upstash Ratelimit](https://github.com/upstash/ratelimit-js) | Rate limit por usuário e IP para funções serverless. | Em toda API pública | Grátis + pago |
| [Vercel Firewall](https://vercel.com/docs/vercel-firewall) | WAF, regras de rate limit e proteção contra bots da Vercel. | Projetos na Vercel (só Vercel) | Incluso + pago |

## Código seguro

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Zod](https://zod.dev) | Validação de input por schema, rejeitando campos extras. | Em todo endpoint | Grátis |
| [DOMPurify](https://github.com/cure53/DOMPurify) | Sanitiza HTML antes de renderizar, contra XSS. | Ao exibir HTML ou Markdown de terceiros | Grátis |
| [Pwned Passwords](https://haveibeenpwned.com/Passwords) | API que diz se uma senha já vazou, sem enviar a senha. | No cadastro e na troca de senha (só se o projeto tem login) | Grátis |

## Monitoramento

| Ferramenta | O que faz | Quando usar | Custo |
|---|---|---|---|
| [Sentry](https://sentry.io) | Erros do front e do servidor com alerta e contexto. | Desde o primeiro deploy | Grátis + pago |

## Comandos úteis

```bash
# Segredos no código e no histórico
gitleaks detect --source . --redact -v

# Análise estática (regras padrão + OWASP)
semgrep scan --config auto --config p/owasp-top-ten --error

# Dependências vulneráveis pelo lockfile
osv-scanner scan source -r .
npm audit --omit=dev   # ou pnpm audit / yarn npm audit

# Containers e IaC
trivy fs --scanners vuln,secret,misconfig .

# DAST contra staging (nunca produção)
docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://staging.seu-dominio

# Teste de corrida: 20 requisições iguais em paralelo (staging)
seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w "%{http_code}\n" -X POST "$URL" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "$BODY"

# Carga com k6 (staging)
k6 run --vus 50 --duration 2m carga.js
```
