# Módulos

Cada módulo é uma fatia do checklist que roda sozinha. Chame com `/mr-robot <módulo>` ou peça em português ("Mr Robot, só concorrência"). Pode combinar vários: `/mr-robot acesso concorrencia`.

## Como combinar

- `completo` (ou `tudo`) roda os 70 itens.
- Vários módulos: rode a **união** dos itens, sem repetir.
- Achado **Crítico** fora do escopo escolhido, visto de passagem: não investigue, mas liste numa seção "Vistos de passagem" no fim do relatório. Risco grave nunca fica escondido por causa do escopo.

## Módulos por tema

| Módulo | O que cobre | Itens |
|---|---|---|
| `segredos` | **Segredos e chaves.** Chaves fora do código, do front e do histórico do git. | c1, c2, c3, a2, l8, l12, m1 |
| `auth` | **Autenticação e sessão.** Login, cadastro, sessão, tokens e recuperação de senha. | c6, c7, c19, c20, c23, f1, f20 |
| `acesso` | **Autorização e IDOR.** Quem pode ver e mexer em quê: dono, papéis, RLS e rotas internas. | c8, c9, c9f, c10, f3, f4, f19, l1, l5, l5f, l10 |
| `endpoints` | **Endpoints e APIs.** Input por schema, respostas enxutas, valores do servidor, erros e APIs externas. | f2, f5, f9, f12, f13, f16 |
| `concorrencia` | **Idempotência, cliques repetidos e concorrência.** Duplo clique, duas abas, 20 requisições em paralelo e operações atômicas. | c11, f6, f7, f8, l2, l3 |
| `injecao` | **Injeção, XSS, CSRF, SSRF e arquivos.** SQL/NoSQL, XSS, CSRF, SSRF, comando, path traversal, upload e redirect. | f10, f11, f14, f15, f16, f17, f18, f19, l4 |
| `llm` | **IA e LLM.** Prompt injection, saída do modelo, agentes, RAG e custo. | c17, f12l, f21, f22 |
| `supply-chain` | **Supply chain e CI.** Dependências, lockfile, análise de código e workflows do CI. | c3, c4, c5, c22, a1, a3, m3 |
| `infra` | **Configuração e borda.** Rate limit, headers, CORS, ambientes de teste, debug, e-mail do domínio. | c12, c13, c14, l13, l14 |
| `pagamentos` | **Pagamentos e webhooks.** Preço do servidor, liberação por webhook assinado e eventos idempotentes. | c11, f6, f7, f9, l6, l7 |
| `lgpd` | **Dados pessoais e LGPD.** Inventário, minimização, exclusão de conta, logs e cache sem dados sensíveis. | c15, c21, f5, l9, l12 |
| `monitoramento` | **Monitoramento e recuperação.** Erros, gastos, logs de segurança e backups testados. | c16, c18, c21, m2, m4, m5 |
| `carga` | **Carga e escala.** Teste de carga, corrida e limites de recurso. | c12, l2, l11 |

## Módulos por momento

| Módulo | Quando usar | Itens |
|---|---|---|
| `setup` | Projeto novo ou nunca auditado | todos os `c*` |
| `feature` | Revisar uma feature, branch ou PR (só os arquivos alterados) | todos os `f*` |
| `ci` | Conferir o que roda automático a cada mudança | `a*`, c3, c4, c5, c22 |
| `lancar` | Antes de ir para produção | todos os `l*` |
| `mensal` | Manutenção recorrente | todos os `m*` |

## Módulos por stack

| Módulo | O que roda |
|---|---|
| `supabase` | Seção Supabase de stacks.md mais c6, c7, c8, c9, c10, f1, l5 |
| `firebase` | Seção Firebase de stacks.md mais c6, c7, c8, c9f, c10, f1, l5f |
| `nextjs` | Seção Next.js de stacks.md mais f1, f2, f15, c13 |

## Títulos dos itens

- **c1** Segredos fora do código e do repositório
- **c2** Nenhum segredo em variável exposta ao front
- **c3** Varredura de segredos a cada commit
- **c4** Alertas de dependências e análise de código no CI
- **c5** Instalação travada e CI fixado
- **c6** Autenticação por provedor pronto, sessão em cookie httpOnly
- **c7** Cadastro protegido: e-mail confirmado, senha vazada bloqueada, redirects restritos
- **c8** Controle de acesso por dono na camada de dados
- **c9** Views sem bypass de RLS e funções internas fechadas
- **c9f** Security Rules fora do modo de teste
- **c10** Arquivos de usuário privados, com link temporário
- **c11** Regras de integridade no banco
- **c12** Rate limit global e mais apertado em login, cadastro e IA
- **c13** Headers de segurança e CORS restrito
- **c14** Ambientes de teste protegidos e sem dados de produção
- **c15** Projeto no inventário
- **c16** Monitoramento de erros e alerta de gastos
- **c17** Custo de IA sob controle
- **c18** Backups automáticos ativos
- **c19** MFA nas contas de admin
- **c20** Sessão expira e é revogada no logout e na troca de senha
- **c21** Eventos de segurança registrados sem dados sensíveis
- **c22** Workflows do CI com permissões mínimas
- **c23** Login e recuperação de senha não revelam se a conta existe
- **f1** Usuário identificado pelo token validado, nunca pelo corpo ou URL
- **f2** Input validado por schema, rejeitando campos extras
- **f3** Autorização por recurso: esse usuário pode mexer nisso?
- **f4** Ações de admin checam o papel no servidor
- **f5** Resposta só com os campos necessários e listas paginadas
- **f6** Operação que cria ou soma valores é idempotente
- **f7** Operação que lê e depois grava é atômica
- **f8** Botão desabilitado durante o envio
- **f9** Preços, pontos e prazos calculados no servidor
- **f10** HTML ou Markdown de terceiros sanitizado
- **f11** Requisições a URLs externas bloqueiam endereços internos
- **f12** Respostas de APIs externas validadas antes de usar
- **f12l** Saída do LLM tratada como input não confiável
- **f13** Erros genéricos para o usuário e falha fecha o acesso
- **f14** Upload validado no servidor
- **f16** Sem injeção: queries parametrizadas e testes de injeção em cada endpoint
- **f15** Ações que mudam estado protegidas contra CSRF
- **f17** Caminhos de arquivo nunca vêm do usuário
- **f18** Sem execução de comando, código ou desserialização com input
- **f19** Redirects só para destinos permitidos
- **f20** Tokens e códigos gerados com aleatoriedade criptográfica
- **f21** RAG e busca vetorial respeitam o dono dos dados
- **f22** Prompt de sistema sem segredos e instruções separadas dos dados
- **a1** Análise de código sem alertas novos
- **a2** Nenhum segredo detectado no push
- **a3** Atualizações de dependências revisadas e aplicadas
- **l1** Teste com dois usuários: A tenta ler, editar e apagar dados de B
- **l2** Teste de corrida: 20 requisições iguais em paralelo
- **l3** Teste de duplo clique e de duas abas
- **l4** Varredura dinâmica contra staging
- **l5** Security Advisor do Supabase sem pendências
- **l5f** Testes automáticos das Security Rules
- **l6** Webhooks com assinatura verificada e reprocessamento seguro
- **l7** Pagamento: preço vem do servidor e liberação só pelo webhook
- **l8** Variáveis de ambiente de produção conferidas
- **l9** Exclusão de conta apaga os dados de fato
- **l11** Teste de carga acima do pico estimado
- **l10** Rotas de cron e internas exigem segredo
- **l12** Dados sensíveis fora de URLs, logs e cache
- **l13** Domínio protegido contra e-mail falso
- **l14** Modo debug desligado e código-fonte não exposto
- **m1** Revisar e rotacionar chaves antigas
- **m2** Conferir gastos dos provedores
- **m3** Auditoria de dependências nos projetos parados
- **m4** Logs revisados atrás de picos de 401, 403 e 429
- **m5** Restauração de backup testada
