<div align="center">

<img src="assets/hero.svg" alt="Mr Robot: auditoria de segurança para o Claude Code" width="100%">

<br>

[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-3ddc84?style=flat-square&labelColor=0b0f12)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-skill%20%2B%20plugin-3ddc84?style=flat-square&labelColor=0b0f12)](#instalação)
[![Itens](https://img.shields.io/badge/checklist-70%20itens-3ddc84?style=flat-square&labelColor=0b0f12)](skills/mr-robot/references/checklist.md)
[![Cobertura](https://img.shields.io/badge/cobertura-95%25-3ddc84?style=flat-square&labelColor=0b0f12)](BENCHMARK.md)
[![Benchmark](https://img.shields.io/badge/falhas%20plantadas-39%2F39-3ddc84?style=flat-square&labelColor=0b0f12)](BENCHMARK.md)
[![doug.ia.br](https://img.shields.io/badge/feito%20por-doug.ia.br-ff3b2f?style=flat-square&labelColor=0b0f12)](https://doug.ia.br)

**Você pede "roda o Mr Robot". Ele detecta a stack, caça os furos, mostra o ataque e corrige um item por vez.**

[Instalação](#instalação) · [Como usar](#como-usar) · [Módulos](#módulos) · [Benchmark](#benchmark) · [Sobre](#sobre)

</div>

---

## Por que isso importa

Criar projeto ficou rápido. Com IA, um fim de semana vira um app no ar com login, banco e pagamento. O que não ficou mais rápido foi perceber o que está aberto:

- uma tabela do Supabase **sem RLS**, lida inteira com a chave pública;
- uma rota que confia no **`userId` do corpo** e entrega o pedido de outra pessoa;
- um botão de compra que **debita duas vezes** com dois cliques;
- uma chave de IA num **`NEXT_PUBLIC_`**, pagando a conta de quem quiser usar.

Esses furos não aparecem no teste manual. Aparecem quando alguém procura. O Mr Robot transforma a revisão de segurança num hábito curto e repetível: o mesmo checklist em todo projeto, a mesma ordem de prioridade e correções pequenas que você revisa antes de aceitar.

<div align="center">
<img src="assets/terminal.svg" alt="Exemplo de rodada do Mr Robot no terminal" width="88%">
</div>

## O que ele faz

| Etapa | O que acontece |
|---|---|
| **1. Reconhecimento** | Detecta framework, hospedagem, banco e recursos (login, pagamento, upload, IA, webhooks) e monta o perfil do projeto. |
| **2. Varredura** | Percorre os itens do escopo escolhido, procura padrões perigosos e lê o código para confirmar. Cada item vira OK, FALTA, PARCIAL, PERGUNTAR ou N/A. |
| **3. Relatório** | Placar, fase atual, achados por severidade com `arquivo:linha`, o ataque em uma frase e a correção proposta. |
| **4. Correção** | Um item por vez, só com o seu "sim", com um teste que reproduz o ataque (IDOR, corrida, injeção, SSRF, webhook). |
| **5. Fechamento** | Grava `SECURITY-CHECKLIST.md` para a próxima rodada medir o progresso. |

## O que ele cobre

<table>
<tr>
<td width="50%" valign="top">

**Aplicação**
- Autenticação, sessão e recuperação de senha
- Autorização, IDOR e papéis de admin
- Endpoints: schema estrito, mass assignment, paginação, erros
- Idempotência, cliques repetidos e duas abas
- Concorrência: update condicional, transações, 20 requisições em paralelo
- XSS, CSRF, SSRF, path traversal, comando e desserialização
- Pagamentos e webhooks à prova de repetição e fraude

</td>
<td width="50%" valign="top">

**Plataforma e processo**
- IA/LLM: prompt injection, saída não confiável, agentes, RAG com dono, custo
- Supabase: RLS com `with check`, views, `security definer`, `service_role`, Storage, Realtime
- Firebase e Next.js: Security Rules, server actions, middleware
- Supply chain: Gitleaks, Semgrep, Dependabot, lockfile, Actions por SHA, `pull_request_target`
- LGPD: exclusão de verdade, logs e URLs sem dado sensível
- Headers, CORS, rate limit, debug, SPF/DKIM/DMARC

</td>
</tr>
</table>

Cada item aponta os riscos que cobre no **OWASP Top 10:2025**, **API Security Top 10:2023**, **LLM Top 10 2025**, **ASVS 5.0** e **CWE Top 25 2025**.

## Linha do tempo

<div align="center">
<img src="assets/fases.svg" alt="Linha do tempo em 8 fases" width="100%">
</div>

Os 70 itens estão distribuídos em 8 fases, da ideia ao crescimento. A primeira fase com pendência é a **fase atual** do projeto, e é por ela que o Mr Robot sugere começar. Detalhes em [`fases.md`](skills/mr-robot/references/fases.md).

## Instalação

**Como plugin (recomendado).** Dentro do Claude Code:

```text
/plugin marketplace add dssiqueira/mr-robot-skill
/plugin install mr-robot@mr-robot-skill
```

**Como skill pessoal.** Vale para todos os seus projetos:

```bash
git clone https://github.com/dssiqueira/mr-robot-skill.git
mkdir -p ~/.claude/skills
cp -r mr-robot-skill/skills/mr-robot ~/.claude/skills/
```

**Só num projeto.** Copie `skills/mr-robot` para `.claude/skills/mr-robot` dentro do repositório.

## Como usar

Abra o Claude Code no repositório e peça. Sem dizer o escopo, ele mostra um menu e você escolhe o que rodar.

```text
roda o Mr Robot                  → menu de módulos
/mr-robot completo               → os 70 itens
/mr-robot acesso concorrencia    → só autorização/IDOR e concorrência
/mr-robot llm                    → só IA, RAG e agentes
/mr-robot feature                → itens de feature só nos arquivos alterados da branch
/mr-robot lancar                 → roteiro de pré-lançamento
Mr Robot, só a parte de Supabase → armadilhas da stack
```

## Módulos

Você não precisa rodar tudo sempre. Escolha um ou mais módulos e o Mr Robot roda só aqueles itens. Se no caminho ele vir algo crítico fora do escopo, lista em "Vistos de passagem" sem investigar.

| Módulo | Cobre |
|---|---|
| `segredos` | Chaves fora do código, do front e do histórico |
| `auth` | Login, cadastro, sessão, tokens, recuperação de senha |
| `acesso` | Dono dos dados, papéis, RLS, IDOR, rotas internas |
| `endpoints` | Schema, respostas enxutas, valores do servidor, erros |
| `concorrencia` | Idempotência, duplo clique, duas abas, corrida |
| `injecao` | SQL/NoSQL, XSS, CSRF, SSRF, comando, path traversal, upload, redirect |
| `llm` | Prompt injection, saída do modelo, agentes, RAG, custo |
| `supply-chain` | Dependências, lockfile, análise de código, workflows |
| `infra` | Rate limit, headers, CORS, ambientes, debug, e-mail do domínio |
| `pagamentos` | Preço do servidor, webhook assinado, eventos idempotentes |
| `lgpd` | Inventário, exclusão de conta, logs e cache sem dado sensível |
| `monitoramento` | Erros, gastos, logs de segurança, backups testados |
| `carga` | Teste de carga, corrida e limites |

Também existem os momentos (`setup`, `feature`, `ci`, `lancar`, `mensal`) e as stacks (`supabase`, `firebase`, `nextjs`). A lista completa, com os itens de cada módulo, está em [`modulos.md`](skills/mr-robot/references/modulos.md).

## Benchmark

<div align="center">
<img src="assets/cobertura.svg" alt="Cobertura por referência, antes e depois" width="88%">
</div>

Antes da primeira versão pública, o Mr Robot passou por dois testes:

- **Cobertura.** O checklist foi comparado item a item com cinco referências. As lacunas viraram 13 itens novos, e a cobertura subiu de **83% para 95%**. Os 3 riscos restantes são parciais por natureza (treino de modelos, desinformação, servidor OAuth próprio).
- **Detecção.** A skill auditou às cegas um app Next.js + Supabase com **39 falhas plantadas** e 5 iscas. Achou **39 de 39** e não marcou nenhuma isca como falha. De quebra, apontou versões do Next.js e do React com CVE crítico.

Tabelas completas, limites do teste e como reproduzir: [**BENCHMARK.md**](BENCHMARK.md).

## Regras que ele nunca quebra

- Nada muda no código sem o seu "sim", e é um item por vez.
- Segredo encontrado nunca é impresso. Ele mostra arquivo, linha e os primeiros caracteres, e manda **revogar antes** de limpar o histórico.
- Ferramentas de ataque e de carga (Strix, ZAP, Nuclei, k6) só rodam contra o **seu** ambiente de teste.
- Nenhuma proteção é desligada para um teste passar.

## Estrutura

```text
.claude-plugin/              manifesto do plugin e do marketplace
skills/mr-robot/
├── SKILL.md                 escopo, fluxo, severidade e regras
└── references/
    ├── modulos.md           módulos e itens de cada um
    ├── checklist.md         70 itens com como fazer por stack e referências
    ├── fases.md             linha do tempo em 8 fases
    ├── stacks.md            detecção, padrões para caçar, armadilhas por tecnologia
    └── ferramentas.md       ferramentas e comandos
benchmark/
├── app-vulneravel/          app com 39 falhas plantadas (não use em produção)
└── GABARITO.md              respostas do benchmark
BENCHMARK.md                 resultados
```

## Sobre

<img src="assets/mascote.svg" alt="Mascote do Mr Robot" width="140" align="right">

O Mr Robot nasceu de uma preocupação bem concreta: muitos projetos novos, pouco tempo para revisar cada um, e o medo de um deles cair por um furo bobo. Em vez de depender de lembrar de tudo, a ideia foi juntar num só lugar o que um engenheiro de segurança checaria, na ordem em que importa, e deixar a IA fazer o trabalho braçal de procurar e corrigir.

O nome é uma homenagem à série. O mascote é original: um hacker de capuz com o rosto na sombra, de olho no que você esqueceu.

Existe também uma versão interativa, com painel por projeto, checklist, simuladores de corrida e IDOR e calculadora de escala. Esta skill e a versão interativa usam o mesmo conteúdo.

### Feito por Doug Siqueira

Criado por **Doug Siqueira**. Em **[doug.ia.br](https://doug.ia.br)** você encontra outros projetos, conteúdo sobre IA aplicada e formas de falar comigo. Se o Mr Robot salvou algum projeto seu, conta lá, e deixa uma ⭐ aqui.

## Contribuindo

Achou um furo que o Mr Robot não pega? Abra uma issue com um exemplo mínimo de código vulnerável. Ele vira item do checklist e caso novo no app do benchmark.

## Licença

[MIT](LICENSE) © Doug Siqueira · [doug.ia.br](https://doug.ia.br)
