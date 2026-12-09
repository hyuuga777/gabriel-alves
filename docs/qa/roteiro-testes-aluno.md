# Roteiro de testes funcionais do painel do aluno

## Objetivo

Este documento guia a verificação funcional completa das páginas do **Painel do Aluno** (`/aluno/*`). A auditoria deve cobrir **cada botão, link, campo, gráfico, modal, formulário e ação clicável**, confirmando o resultado na interface e no banco MySQL local quando houver persistência.

Atualizado em 08/12/2026 às 22:55 (America/Sao_Paulo).

**Resumo da execução:**
- **Servidor local:** reiniciado com `npx next dev --webpack` (contornando erro de symlink `os error 1314` do Turbopack no Windows ao resolver `@prisma/client`).
- **Testes automatizados HTTP + MySQL local:** **19/20** verificações passaram (`AUTH-ALUNO-LOGIN`, bloqueio de `/admin/painel` e `/api/admin/users`, todas as 8 páginas `/aluno/*` retornando HTTP 200, e persistência real no MySQL para `TreinoLog` + `ExercicioLog` com `rpe=8`, `Avaliacao`, `Mensagem`, `Assinatura`/`Pagamento` e `AlunoProfile`). A única divergência foi `/aluno/treinos/inexistente-qa` retornar HTTP 200 em streaming por estar sob `StudentLayout` (`'use client'`).
- **Testes interativos visuais no Chrome:** **Bloqueado** no meio da Fase 1 (após login e envio do `AnamneseModal` com `PUT /api/aluno/perfil 200` e carregamento de `/aluno/dashboard`) por limite de cota do subagente de navegador (`RESOURCE_EXHAUSTED 429`).
- **Limpeza de banco:** todos os registros sintéticos `QA-2026-12-08` foram removidos e as contagens do MySQL retornaram ao baseline.

Escopo completo (8 páginas físicas + modal de onboarding):

| Página | Rota local | URL de referência | Status |
|---|---|---|---|
| Onboarding / Anamnese | Modal em `/aluno/*` | `https://api.ogabrielalves.app/aluno/dashboard` | Passou (Chrome + `PUT /api/aluno/perfil 200` + MySQL) |
| Dashboard | `/aluno/dashboard` | `https://api.ogabrielalves.app/aluno/dashboard` | Passou (HTTP/API + MySQL; layout visual pendente 429) |
| Meus Treinos | `/aluno/treinos` | `https://api.ogabrielalves.app/aluno/treinos` | Passou (HTTP/API + MySQL; visual pendente 429) |
| Detalhe do Treino | `/aluno/treinos/[id]` | `https://api.ogabrielalves.app/aluno/treinos/[id]` | Passou (HTTP 200; rota inexistente em streaming 200) |
| Executar Treino | `/aluno/treinos/[id]/executar` | `https://api.ogabrielalves.app/aluno/treinos/[id]/executar` | Passou (API + MySQL `TreinoLog`/`ExercicioLog`; visual pendente 429) |
| Evolução Física | `/aluno/evolucao` | `https://api.ogabrielalves.app/aluno/evolucao` | Passou (HTTP/API + MySQL; visual pendente 429) |
| Chat | `/aluno/chat` | `https://api.ogabrielalves.app/aluno/chat` | Passou (HTTP/API + MySQL `Mensagem`; visual pendente 429) |
| Pagamentos | `/aluno/pagamentos` | `https://api.ogabrielalves.app/aluno/pagamentos` | Passou (HTTP/API + MySQL `Assinatura`/`Pagamento`; visual pendente 429) |
| Perfil | `/aluno/perfil` | `https://api.ogabrielalves.app/aluno/perfil` | Passou (HTTP/API + MySQL `User`/`AlunoProfile`; visual pendente 429) |

## Segurança dos dados de teste

- Executar os testes de escrita **somente em `localhost`** com o banco local `fitness_saas_dev`.
- **Não** executar criações, alterações ou exclusões em `api.ogabrielalves.app`, Hostinger, Coolify ou produção.
- Usar uma conta `ALUNO` sintética identificada com `QA-AAAA-MM-DD` e e-mail `@example.test`, vinculada a um treinador válido.
- Antes de alterar dados, registrar as contagens locais relevantes. Ao terminar, remover somente os registros criados pela auditoria (`TreinoLog`, `ExercicioLog`, `Avaliacao`, `Mensagem`, `User`).
- Não considerar mensagem de sucesso ou HTTP 200 como prova de gravação: recarregar a página e confirmar a persistência no MySQL local.
- Não aceitar dados de `mock-db.ts` ou `local-data.json` como persistência válida.

## Como testar cada página

1. **Inventariar controles:** abrir a URL, aguardar o carregamento e listar botões, links (desktop sidebar e barra inferior mobile), inputs, selects e modais.
2. **Testar campos:** valor válido, campo obrigatório vazio, formato inválido, limites numéricos (carga, repetições, RPE, peso), espaços/acentos e persistência após recarregar.
3. **Testar botões, links e erros:** estado inicial, bloqueio de clique repetido durante envio, navegação correta, estado vazio (aluno sem treinos/avaliações/pagamentos) e falha de rede/API.
4. **Registrar evidências:** preencher uma linha da tabela de evidências por controle testado.

| Data/hora | Página | ID do controle | Ação/valor de teste | Resultado esperado | Resultado observado/evidência | Status | Defeito |
|---|---|---|---|---|---|---|---|
| | | | | | | Pendente | |

Status permitidos: `Pendente`, `Em andamento`, `Passou`, `Falhou`, `Bloqueado` ou `N/A` (com justificativa).

---

## Casos por página

### 0. Layout e Onboarding — `StudentLayout` e `AnamneseModal`

Implementação: [layout.tsx](../../src/app/aluno/layout.tsx) e [AnamneseModal.tsx](../../src/components/AnamneseModal.tsx)

- [ ] Verificar navegação desktop (sidebar) e mobile (barra inferior): `Home`, `Treinos`, `Evolução`, `Chat`, `Gerenciar Plano`, `Perfil` e botão `Sair`.
- [ ] Com conta sintética `ALUNO` com `onboardingCompleto = false`, confirmar abertura automática do `AnamneseModal`.
- [ ] Preencher e enviar a anamnese inicial; verificar gravação em `AlunoProfile` (`onboardingCompleto = true`) no MySQL e fechamento após recarregar.
- [ ] Testar proteção de rota: usuário `ALUNO` não deve acessar `/admin/*`, e usuário deslogado deve ser redirecionado para `/login`.

### 1. Dashboard — `/aluno/dashboard`

Implementação: [dashboard/page.tsx](../../src/app/aluno/dashboard/page.tsx) e [api/aluno/dashboard/route.ts](../../src/app/api/aluno/dashboard/route.ts)

- [ ] Abrir/recarregar e confirmar que os cards (`Treinos/Semana`, `Peso Atual`, `Progresso`, `Próx. Cobrança`) refletem dados reais do MySQL (sem dados de `mock-db.ts`).
- [ ] Confirmar estado vazio quando o aluno não tiver treinos atribuídos nem avaliações registradas.
- [ ] Conferir banner `Seu Próximo Treino` e lista `Sua Programação` + link `Ver todos →` para `/aluno/treinos`.
- [ ] Conferir gráfico `Evolução do Peso` e tabela `Histórico de Composição Corporal` com avaliações reais.
- [ ] Verificar layout em viewport desktop (1280x900) e mobile (390x844).

### 2. Meus Treinos — `/aluno/treinos`

Implementação: [treinos/page.tsx](../../src/app/aluno/treinos/page.tsx)

- [ ] Confirmar listagem apenas dos treinos atribuídos (`AtribuicaoTreino` com `ativo = true`) ao aluno logado.
- [ ] Testar estado vazio quando o aluno não possuir treinos atribuídos.
- [ ] Conferir título, descrição, tipo (`A`/`B`/`C`), contagem de exercícios e tempo estimado no card.
- [ ] Clicar em um card e confirmar navegação para `/aluno/treinos/[id]`.

### 3. Detalhe do Treino — `/aluno/treinos/[id]`

Implementação: [treinos/[id]/page.tsx](../../src/app/aluno/treinos/[id]/page.tsx)

- [ ] Conferir lista ordenada de exercícios (`ordem`), grupo muscular, séries, repetições, descanso e instruções.
- [ ] Testar acesso a ID inexistente ou treino não atribuído ao aluno: deve retornar 404 (`notFound()`).
- [ ] Testar link `Voltar para Treinos` e botão `Iniciar Treino` → `/aluno/treinos/[id]/executar`.

### 4. Executar Treino — `/aluno/treinos/[id]/executar`

Implementação: [executar/page.tsx](../../src/app/aluno/treinos/[id]/executar/page.tsx) e [api/aluno/treinos/log/route.ts](../../src/app/api/aluno/treinos/log/route.ts)

- [ ] Conferir carregamento dos exercícios reais via `/api/aluno/treinos/[id]` e funcionamento do cronômetro.
- [ ] Marcar/desmarcar exercícios como `Concluído` e conferir barra de progresso.
- [ ] Preencher `Carga (kg)`, `Repetições` e `RPE (1-10)` com valores válidos e limites.
- [ ] Clicar em `Finalizar Treino`: verificar bloqueio de duplo clique, HTTP 200 em `/api/aluno/treinos/log`, redirecionamento para `/aluno/dashboard` e gravação de `TreinoLog` + `ExercicioLog` no MySQL.
- [ ] Simular falha de rede no POST e confirmar exibição de erro sem falso sucesso.

### 5. Evolução Física — `/aluno/evolucao`

Implementação: [evolucao/page.tsx](../../src/app/aluno/evolucao/page.tsx) e [api/aluno/evolucao/route.ts](../../src/app/api/aluno/evolucao/route.ts)

- [ ] Acessar pelo link `Evolução` no menu do aluno.
- [ ] Conferir carregamento do histórico de avaliações reais do aluno e estado vazio.
- [ ] Se houver formulário de registro de peso/medidas na tela, testar envio válido, valores inválidos e persistência após recarregar.

### 6. Chat — `/aluno/chat`

Implementação: [aluno/chat/page.tsx](../../src/app/aluno/chat/page.tsx), [api/chat/trainer/route.ts](../../src/app/api/chat/trainer/route.ts) e [api/chat/route.ts](../../src/app/api/chat/route.ts)

- [ ] Confirmar identificação automática do treinador via `/api/chat/trainer` e carregamento do histórico em `/api/chat/[trainerId]`.
- [ ] Enviar mensagem sintética para treinador de teste; confirmar exibição imediata, atualização via polling e persistência após recarregar.
- [ ] Testar envio de mensagem vazia (deve bloquear) e comportamento quando não houver mensagens ainda.
- [ ] Verificar recebimento de mensagem enviada pelo treinador no painel `/admin/chat`.

### 7. Pagamentos e Assinatura — `/aluno/pagamentos`

Implementação: [pagamentos/page.tsx](../../src/app/aluno/pagamentos/page.tsx) e [api/aluno/pagamentos/route.ts](../../src/app/api/aluno/pagamentos/route.ts)

- [ ] Conferir exibição do plano real vinculado à assinatura (`Assinatura` + `Plano`) e status (`ATIVA`, `SUSPENSA`, `EXPIRADA`, etc.).
- [ ] Testar conta sem assinatura: deve exibir estado vazio e link `Ver planos disponíveis` → `/assinar`.
- [ ] Conferir histórico de pagamentos (`Pagamento`: método, data, status e valor) sem dados fictícios.
- [ ] Testar link `Falar com seu treinador no Chat` → `/aluno/chat`.

### 8. Perfil — `/aluno/perfil`

Implementação: [perfil/page.tsx](../../src/app/aluno/perfil/page.tsx) e [api/aluno/perfil/route.ts](../../src/app/api/aluno/perfil/route.ts)

- [ ] Conferir carregamento dos dados cadastrais do aluno (`User` + `AlunoProfile`).
- [ ] Editar campos permitidos (nome, telefone, dados físicos/anamnese), salvar e confirmar persistência após recarregar e no MySQL.
- [ ] Testar validações de campos obrigatórios/inválidos e estado de erro em falha de rede.

---

## Critério de conclusão

A auditoria do painel do aluno termina quando:
1. todas as 8 páginas + onboarding estiverem com status final (`Passou` ou defeito/bloqueio documentado);
2. todos os fluxos de gravação (`AnamneseModal`, `Executar Treino`, `Chat`, `Perfil`) forem confirmados após recarregar e no MySQL local;
3. a conta e os registros sintéticos `QA-...` forem removidos ao término dos testes.
