# Roteiro de testes funcionais do painel administrativo

## Objetivo

Este documento guia a verificacao funcional completa das paginas administrativas locais. A auditoria deve cobrir **cada botao, link, campo, filtro, seletor, modal, aba e acao clicavel**, e confirmar o resultado na interface e no banco quando houver persistencia.

Atualizado em 08/12/2026 às 22:40 (America/Sao_Paulo). As correções estruturais de código das áreas administrativas foram aplicadas e enviadas ao GitHub (`5ca3785`), e as contas `ADMIN` locais foram atualizadas no MySQL. Falta executar a validação interativa ao vivo no navegador + MySQL para as 9 páginas restantes.

Escopo solicitado:

| Pagina | URL local | Status |
|---|---|---|
| Painel | `/admin/painel` | Passou — indicadores, gráfico, atividades, erro/retry e viewports verificados |
| Usuarios | `/admin/usuarios` | Passou — validacoes, CRUD QA, confirmacao, persistencia e falhas de rede testados |
| Alunos | `/admin/alunos` | Corrigido no código — Pendente teste ao vivo (filtro, planos ativos, perfil e `PhotosTab` no MySQL) |
| Avaliacoes | `/admin/avaliacoes` | Corrigido no código — Pendente teste ao vivo (serialização JSON e `observacoes` corrigidos) |
| Treinos | `/admin/treinos` | Corrigido no código — Pendente teste ao vivo (`PUT` adicionado e mocks removidos) |
| Planos | `/admin/planos` | Pendente teste ao vivo |
| Exercicios | `/admin/exercicios` | Pendente teste ao vivo |
| Financeiro | `/admin/financeiro` | Corrigido no código — Pendente teste ao vivo (`Ver todas as transações` conectado e mocks removidos) |
| Inadimplencia | `/admin/inadimplencia` | Corrigido no código — Pendente teste ao vivo (auth bypass e `localDb` removidos) |
| Chat | `/admin/chat` | Corrigido no código — Pendente teste ao vivo (anexo `Paperclip` conectado) |
| Configuracoes | `/admin/configuracoes` e `/admin/config` | Corrigido no código — Pendente teste ao vivo (persistência real no MySQL via `/api/admin/config` e alteração de senha habilitada) |

As paginas de detalhe abertas por esses fluxos tambem devem ser verificadas: perfil do aluno, detalhe do treino e modais relacionados.

## Seguranca dos dados de teste

- Executar somente em `localhost` com o banco local `fitness_saas_dev`.
- Nao executar criacoes, alteracoes ou exclusoes na Hostinger, Coolify ou producao.
- Usar dados sinteticos identificados com `QA-AAAA-MM-DD` e e-mails `@example.test`.
- Antes de alterar dados, registrar as contagens locais relevantes. Ao terminar, remover somente os registros criados pela auditoria, usando seus IDs.
- Nunca testar exclusao em contas, planos, exercicios, pagamentos ou conversas existentes.
- Nao usar dados reais de alunos, senhas reais, cartoes ou informacoes de saude.
- Nao enviar mensagens reais por WhatsApp ou chat. Para WhatsApp, verificar apenas a abertura do destino e o texto pre-preenchido.
- Nao considerar um aviso de sucesso ou HTTP 200 como prova de gravacao. Recarregar a pagina e confirmar a persistencia no MySQL local.
- Nao aceitar dados de `local-data.json`, mocks ou fallbacks como persistencia valida no MySQL.

## Como testar cada pagina

### 1. Inventariar todos os controles

Antes de interagir com a pagina, abrir a URL, aguardar o carregamento e registrar a versao/rota. Usar a arvore de acessibilidade do navegador para listar todos os controles visiveis:

- botoes, links, botoes icon-only e elementos clicaveis;
- inputs de texto, email, senha, numero, data e busca;
- selects, checkboxes, toggles, tabs e controles de periodo;
- formularios, modais, botoes de fechar/cancelar e areas clicaveis;
- acoes que abrem outra pagina, janela ou aplicacao externa.

Dar um ID unico a cada controle, por exemplo `ALUNOS-BTN-NOVO`, `ALUNOS-FIELD-EMAIL` ou `CHAT-BTN-ANEXO`. Se o controle surgir apenas depois de abrir um modal, registrar e testar tambem.

### 2. Testar cada campo

Para cada campo, preencher e registrar:

1. valor valido normal;
2. vazio, quando obrigatorio;
3. formato invalido (email, numero, URL ou data);
4. limites minimo/maximo, zero e valores negativos quando aplicavel;
5. espacos no inicio/fim, caracteres acentuados e texto longo;
6. selecao, desmarcacao e valor padrao de selects/toggles;
7. comportamento ao cancelar/fechar sem salvar;
8. valor depois de salvar e recarregar.

Verificar mensagens de validacao junto ao campo, sem perda silenciosa do conteudo.

### 3. Testar cada botao, link e acao

Para cada controle, confirmar:

1. estado inicial (visivel, habilitado/desabilitado e foco por teclado);
2. acao esperada ao clicar uma vez;
3. indicador de carregamento e bloqueio de clique repetido durante o envio;
4. resultado correto: modal, navegacao, atualizacao, confirmacao ou erro;
5. comportamento de cancelar/voltar/fechar quando existir;
6. persistencia apos recarregar para operacoes de gravacao;
7. tratamento de falha de rede, resposta de erro e duplicidade, quando aplicavel.

Para acoes destrutivas, testar primeiro cancelar a confirmacao e confirmar que nada foi removido; depois excluir somente um registro `QA-...` e verificar o resultado no banco.

### 4. Registrar resultado e evidencias

Usar uma linha da tabela abaixo para **cada controle testado**. Nao marcar uma pagina como aprovada enquanto houver controle sem resultado ou sem justificativa.

| Data/hora | Pagina | ID do controle | Acao/valor de teste | Resultado esperado | Resultado observado/evidencia | Status | Defeito |
|---|---|---|---|---|---|---|---|
| | | | | | | Pendente | |

Status permitidos: `Pendente`, `Em andamento`, `Passou`, `Falhou`, `Bloqueado` ou `N/A` (com justificativa). Falhas devem incluir mensagem, URL, resposta HTTP quando disponivel e passos para reproduzir, sem incluir senhas ou dados pessoais.

## Casos por pagina

### Painel — `/admin/painel`

Implementacao: [page.tsx](../../src/app/admin/painel/page.tsx)

- [x] Abrir/recarregar; conferir carregamento, estado vazio e estado de erro.
- [x] Comparar os cards de alunos ativos, faturamento e pendencias com os dados do banco local.
- [x] Conferir grafico de receita: periodos/rotulos, valores e tooltip ao passar o mouse.
- [x] Retestar dimensoes do grafico apos a correcao de dimensoes iniciais.
- [x] Conferir atividades recentes e o link `Atividades Recentes`.
- [x] Forcar falha local controlada da API de estatisticas e testar `Tentar Novamente`; nao deve exibir metricas antigas como atuais.
- [x] Verificar layout em viewport amplo e estreito.

Resultado inicial (2026-12-08):

- Os cards exibem 0 alunos ativos, R$ 0 de faturamento e 0 pendencias; consulta somente leitura ao MySQL local confirmou os mesmos valores. Nenhum dado foi criado ou alterado.
- O grafico mostra os seis meses e o tooltip funciona; sem receita, o eixo ainda apresenta R$ 0 a R$ 4. O Recharts registrava aviso temporario de dimensao `width(-1)`/`height(-1)` durante a montagem. `minWidth={0}` isoladamente nao resolveu; foi adicionado `initialDimension` e o reteste em 1280x900 e 390x844 confirmou SVG renderizado e zero avisos de dimensao.
- Uma falha controlada HTTP 503 exibiu `Erro Crítico` e `Tentar Novamente`, sem mostrar metricas antigas; o botao refez a requisicao e manteve o erro enquanto a falha estava ativa.
- O link de atividades navega para `/admin/atividades`. A tela anterior mostrava atividades ficticias; foi ajustada para usar a API/MySQL e, sem registros locais, agora mostra `Sem registros`. O endpoint de estatisticas tambem deixou de retornar metricas e atividades ficticias quando o banco falha; agora responde HTTP 500.
- Layout verificado em 1280x900 e 390x844. A auditoria nao enviou formularios nem alterou dados.
- Retomada em 08/12/2026: servidor local respondeu HTTP 200, mas a aba compartilhada redirecionou para `/login`. A conta informada nao existe no MySQL local; as contas ADMIN armazenam hashes e a senha tentada nao correspondia. Com autorizacao, a senha da conta local de desenvolvimento foi redefinida; login chegou a `/admin/painel`. A senha nao foi registrada neste documento.

| Data/hora | Pagina | ID do controle | Acao/valor de teste | Resultado esperado | Resultado observado/evidencia | Status | Defeito |
|---|---|---|---|---|---|---|---|
| 2026-12-08 | Painel | DASH-KPI-DB | Comparar cards com consulta somente leitura ao MySQL local | Indicadores iguais aos dados locais | 0 alunos ativos, R$ 0, 0 pendencias; consultas Prisma confirmaram os mesmos valores | Passou | — |
| 2026-12-08 | Painel | DASH-CHART | Hover no grafico; testar 1280x900 e 390x844 | Seis meses, tooltip e grafico legivel sem erros de dimensao | Tooltip exibiu R$ 0,00; SVG renderizado em desktop e celular; zero avisos de dimensao apos `initialDimension`; eixo vazio vai de R$ 0 a R$ 4 | Passou | — |
| 2026-12-08 | Painel | DASH-ACTIVITY-LINK | Clicar em `Atividades Recentes` | Abrir atividades reais ou estado vazio | Navegou para `/admin/atividades`, que consultou a API e mostrou `Sem registros` | Passou | Falsos registros anteriores removidos |
| 2026-12-08 | Painel | DASH-RETRY | Interceptar a API com HTTP 503 e clicar `Tentar Novamente` | Mostrar erro e refazer consulta sem manter metricas antigas | Erro e botao exibidos; nova tentativa manteve estado de erro com a falha ativa | Passou | — |

### Usuarios — `/admin/usuarios`

Implementacao: [page.tsx](../../src/app/admin/usuarios/page.tsx), [UserTable.tsx](../../src/app/admin/usuarios/UserTable.tsx) e [actions.ts](../../src/app/admin/usuarios/actions.ts)

- [x] Buscar por nome/email, maiusculas/minusculas, trecho parcial, resultado inexistente e limpeza.
- [x] Testar filtros Todos, ADMIN, TREINADOR e ALUNO, inclusive combinados com busca.
- [x] `Novo Usuário`: testar criacao valida com telefone, email invalido e email duplicado.
- [x] `Novo Usuário`: testar campos obrigatorios vazios, telefone opcional vazio e valores limite de tamanho.
- [x] Editar usuario QA: alterar nome/email/telefone e manter a senha ao deixar o campo em branco.
- [x] Editar usuario QA: alterar cargo, trocar senha e testar duplicidade/limites.
- [x] Fechar modal pelo X e pelo fundo; confirmar que nao salvou alteracoes.
- [x] Excluir registro sintetico e verificar lista e MySQL depois da confirmacao.
- [x] Cancelar exclusao na confirmacao e confirmar que o registro permanece.
- [x] Verificar que erro de duplicidade aparece e nao e convertido em sucesso falso.
- [x] Forcar falhas de rede em criacao/edicao/exclusao e confirmar o tratamento na interface.

**Correcoes feitas:** as Server Actions agora exigem sessao ADMIN, validam entradas, usam somente Prisma/MySQL e devolvem erros de validacao/duplicidade para a tela; falhas inesperadas de persistencia nao viram sucesso falso. A tela apresenta o erro e bloqueia envio repetido enquanto salva.

Execucao (08/12/2026):

- Busca testada sem diferenciar maiusculas/minusculas (`GABRIEL`), por email (`LOCALHOST`), com resultado inexistente e limpeza. Filtros ADMIN, TREINADOR, ALUNO e Todos combinaram corretamente com a busca.
- Formulario testado com email invalido (validacao nativa impediu o envio), criacao de um treinador QA com telefone e senha, duplicidade (mensagem `E-mail já está sendo utilizado.` sem fechar o modal) e edicao de nome, email e telefone.
- Senha em branco durante edicao manteve a senha original; consulta somente leitura ao MySQL confirmou papel, nome, email e telefone atualizados e validou o hash original. Modal fechou pelo botao X e pelo fundo sem salvar.
- O registro QA foi excluido com confirmacao. Naquele teste, a lista voltou a 2 usuarios e consulta somente leitura confirmou que o email de teste nao existe mais no MySQL local. Nenhum usuario preexistente foi alterado.
- Casos adicionais testados: campos obrigatorios vazios, telefone opcional vazio, nome acima de 120 caracteres, telefone acima de 30, alteracao de cargo, troca de senha, e-mail duplicado na edicao, cancelamento e confirmacao de exclusao. Validacoes mantiveram o modal aberto; os dados editados persistiram e hashes foram validados.
- Na retomada, a lista exibia 4 usuarios antes do teste de rede; a contagem local variou desde o registro historico anterior. Registros que nao foram criados por esta auditoria foram preservados.
- Falhas de rede simuladas abortando somente POST de `localhost`: na criacao, alerta `Não foi possível salvar o usuário. Tente novamente.` e modal permaneceu aberto sem novo card; na edicao, alerta igual, modal aberto e nome original preservado; na exclusao, alerta `Não foi possível excluir o usuário. Tente novamente.` e registro continuou listado.
- Apos os testes de falha, a fixture `qa.network.20261208@example.test` foi criada, editada com sucesso e removida com confirmacao. A lista voltou a 4 registros; nenhum dos outros usuarios foi alterado.

| Data/hora | Pagina | ID do controle | Acao/valor de teste | Resultado esperado | Resultado observado/evidencia | Status | Defeito |
|---|---|---|---|---|---|---|---|
| 2026-12-08 | Usuarios | USERS-SEARCH/FILTER | Busca GABRIEL, LOCALHOST, inexistente; filtros de cargo e limpeza | Busca sem diferenciar caixa e filtros combinaveis | Correspondencias corretas; estado vazio e lista restaurada | Passou | — |
| 2026-12-08 | Usuarios | USERS-CREATE | E-mail invalido, novo treinador QA e duplicidade | Validar formato, gravar no MySQL e informar duplicidade | Browser impediu email invalido; criacao registrada na lista; duplicidade manteve modal aberto com erro | Passou | — |
| 2026-12-08 | Usuarios | USERS-EDIT | Alterar nome/email/telefone; senha em branco | Persistir campos e preservar senha | Mudancas confirmadas no MySQL; senha original continuou valida | Passou | — |
| 2026-12-08 | Usuarios | USERS-MODAL-CLOSE | Fechar pelo X e pelo fundo | Fechar sem gravar | Modal fechou; lista sem alteracao | Passou | — |
| 2026-12-08 | Usuarios | USERS-DELETE-QA | Cancelar e confirmar exclusao de fixture sintetica | Cancelar preserva; confirmar remove somente fixture QA | Cancelamento preservou o registro; confirmacao removeu a fixture. Contagem retornou ao valor observado antes do teste | Passou | — |
| 2026-12-08 | Usuarios | USERS-NETWORK | Abortar POST local em criar, editar e excluir | Informar erro sem falso sucesso nem alterar/remover registro | Criacao/edicao mantiveram modal e mostraram erro; exclusao mostrou erro e manteve registro. Fixture QA posteriormente criada, editada e removida; lista final com 4 registros | Passou | — |

### Alunos — `/admin/alunos`

Implementacao: [page.tsx](../../src/app/admin/alunos/page.tsx); perfil em [alunos/[id]/page.tsx](../../src/app/admin/alunos/[id]/page.tsx)

- [ ] Busca por nome/email, busca sem resultado e limpeza do campo.
- [ ] Testar os filtros Todos, Ativos, Pendentes e Inativos/Expirados, inclusive combinados com busca.
- [ ] `Novo Aluno`: nome, email, senha temporaria, telefone opcional e plano obrigatorio; testar campos vazios, email invalido/duplicado e plano nao selecionado.
- [ ] Salvar aluno sintetico; verificar plano, assinatura/vencimento, linha exibida e persistencia apos recarregar.
- [ ] Clicar na linha e verificar o perfil do aluno; testar retorno para a lista.
- [ ] No perfil, percorrer todas as abas (Anamnese, Programas, Performance, Medidas, Postural, Testes Fisicos, Evolucao e Gestao), inventariando e testando todos os controles internos.
- [ ] Testar `Chat Direto` apenas com conta sintetica.

### Avaliacoes — `/admin/avaliacoes`

Implementacao: [page.tsx](../../src/app/admin/avaliacoes/page.tsx)

- [ ] Buscar aluno por nome/email; selecionar e trocar aluno; testar lista vazia.
- [ ] `Nova Avaliação`: tipo (Inicial/Mensal/Trimestral), data obrigatoria, peso opcional e observacoes.
- [ ] Abrir cada secao de dados avancados e testar os campos de bioimpedancia, dobras cutaneas e perimetros com valores validos, vazios e limites.
- [ ] Criar avaliacao sintetica; verificar exibicao, data, tipo, peso e observacoes depois de recarregar.
- [ ] Editar e confirmar que os campos foram atualizados no MySQL.
- [ ] Excluir avaliacao sintetica: cancelar e depois confirmar; verificar que registros reais permanecem intactos.
- [ ] Testar fechar modal sem salvar e estados de carregamento/erro.

### Treinos — `/admin/treinos`

Implementacoes: [page.tsx](../../src/app/admin/treinos/page.tsx), [novo/page.tsx](../../src/app/admin/treinos/novo/page.tsx) e [treinos/[id]/page.tsx](../../src/app/admin/treinos/[id]/page.tsx)

- [ ] Buscar por nome do treino/aluno e testar resultado vazio.
- [ ] Abrir `Novo Treino`; validar titulo obrigatorio e tentativa de salvar sem exercicios.
- [ ] No seletor, pesquisar exercicio, selecionar, fechar e reabrir; testar adicionar/remover exercicios.
- [ ] Testar campos de series, repeticoes, carga sugerida e intervalo com valores validos, vazios e limites.
- [ ] Salvar treino sintetico; verificar retorno a lista, contagem de exercicios e persistencia apos recarregar.
- [ ] Abrir detalhe e comparar exercicios, series, repeticoes, carga, intervalo e totais.
- [ ] Testar `Editar` e `Adicionar Exercício`; confirmar que a alteracao se reflete no detalhe e no banco.
- [ ] Testar exclusao no detalhe: cancelar e confirmar somente para treino `QA-...`.

### Planos — `/admin/planos`

Implementacao: [page.tsx](../../src/app/admin/planos/page.tsx)

- [ ] Testar `Novo Plano`, editar, fechar, cancelar, salvar e excluir plano sintetico.
- [ ] Campos: nome, preco, periodo, beneficios, desconto, destaque visual/gradiente, destaque e texto do badge.
- [ ] Beneficios: adicionar pelo botao e tecla Enter; remover um beneficio; testar vazio e espacos.
- [ ] Testar preco com formato invalido, zero e valor decimal.
- [ ] Verificar que cancelar nao salva e que editar/salvar persiste apos recarregar.
- [ ] Confirmar que exclusao de um plano de teste nao afeta assinaturas ou planos existentes.

### Exercicios — `/admin/exercicios`

Implementacao: [page.tsx](../../src/app/admin/exercicios/page.tsx)

- [ ] Busca por nome e filtros de grupo muscular; limpar filtro e testar resultado vazio.
- [ ] Abrir gerenciamento de grupos; adicionar por texto e por sugestao; testar grupo duplicado/vazio; excluir apenas grupo sintetico.
- [ ] Criar/editar exercicio: nome, grupo existente ou personalizado e URL de video opcional.
- [ ] Testar alternancia entre grupo da lista e grupo personalizado; cancelar modal sem salvar.
- [ ] Salvar exercicio sintetico e confirmar que aparece na busca/lista depois de recarregar.
- [ ] Excluir exercicio sintetico; testar confirmacao/cancelamento e validar impacto em treinos vinculados.

### Financeiro — `/admin/financeiro`

Implementacao: [page.tsx](../../src/app/admin/financeiro/page.tsx)

- [ ] Alternar todos os periodos (1, 3 e 6 meses; 1 ano) e conferir que cards/grafico acompanham o periodo.
- [ ] Conferir Receita Total, MRR, assinantes ativos e ticket medio com dados locais controlados.
- [ ] Conferir grafico e tooltip; testar quando nao houver transacoes e quando a API falhar.
- [ ] Conferir transacoes recentes: usuario, plano, data, valor e status.
- [ ] Clicar em `Ver todas as transações` e confirmar navegacao ou acao. Se nao houver resposta, registrar como falha; no codigo atual o botao aparenta nao ter handler.
- [ ] Nao criar pagamentos reais nem chamar processador externo durante esta auditoria.

### Inadimplencia — `/admin/inadimplencia`

Implementacao: [page.tsx](../../src/app/admin/inadimplencia/page.tsx)

- [ ] Testar filtros Todos, Vencidos e A Vencer e comparar os resultados.
- [ ] Abrir perfil e chat de um aluno sintetico; confirmar destino e identidade do registro.
- [ ] Testar WhatsApp com telefone sintetico e verificar apenas a URL/texto pre-preenchido; nao enviar mensagem.
- [ ] Testar aluno sem telefone: deve exibir aviso sem abrir um destino incorreto.
- [ ] Conferir dias para vencimento, badges, estado vazio e carregamento.

### Chat — `/admin/chat`

Implementacao: [page.tsx](../../src/app/admin/chat/page.tsx)

- [ ] Buscar contato por nome; selecionar/trocar contato e validar historico e indicador de nao lidas.
- [ ] Testar estado sem contato e conversa sem mensagens.
- [ ] Enviar mensagem sintetica, verificar exibicao, status e persistencia apos recarregar; testar mensagem vazia e clique repetido.
- [ ] Testar retorno para lista em viewport estreito.
- [ ] Clicar no icone de anexo e confirmar comportamento. No codigo atual o botao aparenta nao ter handler; registrar como falha se nao houver acao.
- [ ] Nao enviar mensagens a contatos reais.

### Configuracoes — `/admin/configuracoes` e `/admin/config`

Implementacoes: [configuracoes/page.tsx](../../src/app/admin/configuracoes/page.tsx) e [config/page.tsx](../../src/app/admin/config/page.tsx)

- [ ] Confirmar que `/admin/configuracoes` redireciona para `/admin/config`.
- [ ] Testar campos Nome Completo e Email, validacao de email e texto com espacos/acentos.
- [ ] Alternar Notificacoes por Email e testar cada idioma disponivel.
- [ ] Salvar, recarregar e verificar exatamente quais valores persistem; testar cancelar/voltar sem salvar.
- [ ] Confirmar que `Alterar Senha` permanece desabilitado e registrar como indisponivel, nao como fluxo aprovado.

**Ponto de atenção atualizado:** `/admin/config` foi migrado do `localStorage` para o endpoint `/api/admin/config` no MySQL (salvando nome, e-mail, idioma, notificações e alteração de senha criptografada). Validar agora em navegador o salvamento, recarregamento e troca de senha.

## Observacoes conhecidas a verificar

- A contagem de usuarios locais variou durante a auditoria; preservar todos os registros sem identificacao QA e registrar cada contagem observada, sem assumir um baseline fixo.
- Os antigos bloqueios de código apontados anteriormente (`Ver todas as transações`, botão de anexo do chat e persistência de `/admin/config`) já foram implementados no código; resta validar o comportamento completo no navegador e no MySQL local.
- Uma lista vazia pode ser correta quando nao existem registros `ALUNO`; criar fixtures sinteticas para testar os fluxos, sem reintroduzir dados ficticios como se fossem usuarios reais.

## O que falta para concluir

1. **Liberar o navegador para testes ao vivo:** manter o Google Chrome aberto com depuração remota ativada (`chrome://inspect/#remote-debugging`) e o servidor `http://localhost:3000` rodando.
2. **Executar os testes pendentes (9 páginas):** `Alunos` (e as 8 abas de `/admin/alunos/[id]`), `Avaliacoes`, `Treinos`, `Planos`, `Exercicios`, `Financeiro`, `Inadimplencia`, `Chat` e `Configuracoes`, preenchendo as tabelas de evidências e validando a persistência no MySQL local.
3. **Limpeza final:** remover os registros `QA-AAAA-MM-DD` criados durante a execução ao vivo e registrar a contagem final do banco.

## Criterio de conclusao

A auditoria so termina quando:

1. todas as 11 paginas estiverem com status final;
2. cada controle visivel estiver inventariado e testado ou justificado como `N/A`/`Bloqueado`;
3. todos os fluxos de gravacao forem confirmados apos recarregar e no MySQL local;
4. falhas tiverem passos de reproducao e evidencia sem segredos/dados pessoais;
5. fixtures criadas pela auditoria forem removidas e a contagem final do banco for registrada;
6. um resumo de aprovados, falhas, bloqueios e correcoes pendentes for atualizado neste documento e nas tarefas da auditoria.
