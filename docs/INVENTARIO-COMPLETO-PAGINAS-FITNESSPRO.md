# Inventário Completo de Páginas e Rotas — FitnessPro

## 1. Introdução e metodologia do levantamento

Este documento apresenta o levantamento técnico completo de todas as páginas, layouts, rotas dinâmicas, endpoints de API e componentes estruturais encontrados no código-fonte real do projeto **FitnessPro** (`src/`).

- **Escopo:** Análise estática exclusiva do código-fonte em `src/app`, `src/components`, `src/lib` e `src/middleware.ts`, sem alterações de código, banco de dados ou dependências.
- **Critério de contabilização:**
  - Cada arquivo `page.tsx` físico no Next.js App Router conta como **1 página**, mesmo quando é uma rota dinâmica (ex.: `/admin/alunos/[id]` representa 1 página física capaz de gerar múltiplas URLs).
  - Endpoints `route.ts` em `src/app/api/**` **não** são contabilizados como páginas.
  - Páginas cujo único comportamento é `redirect(...)` são contabilizadas no total de arquivos `page.tsx` físicos e identificadas explicitamente como **Alias / Redirecionamento** para evitar dupla contagem funcional.
- **Classificação de status adotada:**
  - **Implementada:** Possui interface funcional conectada a APIs/Server Actions/Prisma reais (sem depender apenas de mocks estáticos).
  - **Parcial:** Possui interface renderizável, porém utiliza dados mockados (`mock-db.ts` ou arrays fixos), `localStorage`, simulação com `setTimeout`, ou possui botões/fluxos principais sem implementação real.
  - **Aparentemente quebrada:** Apresenta erro estrutural ou de integração evidente no código (ex.: chamada para endpoint inexistente ou bloqueio pelo `middleware.ts`).
  - **Alias / Redirecionamento:** Arquivo `page.tsx` que apenas redireciona para outra rota.
  - **Vazia:** Nenhum arquivo `page.tsx` encontrado totalmente vazio.

---

## 2. Resumo quantitativo geral

| Métrica | Quantidade | Observações |
|---|---:|---|
| **Total de páginas públicas (`page.tsx`)** | **9** | Inclui `/` e fluxos de planos, checkout, cadastro, login e senha |
| **Total de páginas administrativas (`page.tsx`)** | **23** | Inclui 3 rotas de redirecionamento (`/admin`, `/admin/dashboard`, `/admin/configuracoes`) |
| **Total de páginas do aluno (`page.tsx`)** | **8** | Área autenticada `ALUNO` (`/aluno/*`) |
| **Total geral de páginas (`page.tsx`)** | **40** | `9 + 23 + 8 = 40` arquivos físicos `page.tsx` |
| **Total de rotas dinâmicas (`page.tsx` com `[param]`)** | **4** | `/admin/alunos/[id]`, `/admin/programas/[id]`, `/admin/treinos/[id]`, `/aluno/treinos/[id]`, além de `/aluno/treinos/[id]/executar` (5 arquivos sob segmentos `[id]`, sendo 4 rotas `[id]` + 1 sub-rota `/executar`) |
| **Total de layouts (`layout.tsx`)** | **3** | `src/app/layout.tsx`, `src/app/admin/layout.tsx`, `src/app/aluno/layout.tsx` |
| **Total de arquivos especiais (`error.tsx`, `loading.tsx`, `not-found.tsx`)** | **0** | Nenhum arquivo especial global ou por segmento encontrado |
| **Total de APIs / endpoints (`route.ts`)** | **38** | Agrupados em Admin (20), Aluno (6), Chat (4), Auth (2) e Públicos/Utilitários (6) |
| **Páginas implementadas** | **25** | 4 públicas + 18 admin + 3 aluno |
| **Páginas parciais (mocks, `localStorage` ou simulação)** | **11** | 3 públicas + 4 admin + 4 aluno *(inclui `/aluno/dashboard` que mistura API real com imports de `mock-db.ts`)* |
| **Páginas aparentemente quebradas** | **1** | `/esqueci-senha` (chama `/api/auth/forgot-password`, endpoint inexistente; também `/recuperar-senha` está bloqueada para não logados no `middleware.ts`) |
| **Páginas de redirecionamento / alias** | **3** | `/admin`, `/admin/dashboard`, `/admin/configuracoes` |

> **Nota de precisão:** A soma `25 implementadas + 11 parciais + 1 aparentemente quebrada + 3 redirecionamentos = 40 páginas`. Caso `/recuperar-senha` seja classificada como quebrada em produção pelo bloqueio do `middleware.ts` para usuários deslogados, seriam 24 implementadas e 2 quebradas; optou-se por registrá-la como **Implementada (com bloqueio de acesso no middleware)** e destacar o defeito na Seção 8.

---

## 3. Inventário completo da área pública (9 páginas)

| Nome | Rota | Arquivo | Área | Acesso | Funcionalidade | Status | Componentes | API | Banco de dados |
|---|---|---|---|---|---|---|---|---|---|
| Home / Landing Page | `/` | `src/app/page.tsx` | Pública | Público | Página inicial institucional com apresentação, benefícios e listagem dinâmica de planos | Implementada | `PublicNavbar`, `Footer` | `/api/plans` | `Plano` (via API) |
| Como Funciona | `/como-funciona` | `src/app/como-funciona/page.tsx` | Pública | Público | Página institucional explicando a metodologia em etapas | Implementada | `PublicNavbar`, `Footer` | Nenhuma | Nenhum |
| Contato | `/contato` | `src/app/contato/page.tsx` | Pública | Público | Exibe canais de contato e formulário visual de mensagem sem envio conectado a backend | Parcial | `PublicNavbar`, `Footer` | Não identificado (formulário sem integração) | Nenhum |
| Assinar / Planos | `/assinar` | `src/app/assinar/page.tsx` | Pública | Público | Exibe planos (Mensal, Trimestral, Anual) e FAQ; dados dos planos estão hardcoded no componente | Parcial | `PublicNavbar`, `Footer` | Nenhuma (planos fixos no código) | Nenhum |
| Checkout | `/checkout` | `src/app/checkout/page.tsx` | Pública | Público | Formulário de dados pessoais, endereço e pagamento com `planDetails` fixo e confirmação simulada (`setTimeout`) | Parcial | `PublicNavbar`, `Footer` | Nenhuma (simulado) | Nenhum |
| Cadastro | `/cadastro` | `src/app/cadastro/page.tsx` | Pública | Público | Criação de conta pública com redirecionamento para `/login?cadastro=sucesso` | Implementada | Nenhum componente compartilhado | `/api/auth/register` | `User` (via API) |
| Login | `/login` | `src/app/login/page.tsx` | Pública | Público | Autenticação por credenciais via NextAuth (`signIn`) e redirecionamento para `/dashboard` | Implementada | Nenhum componente compartilhado | NextAuth (`/api/auth/[...nextauth]`) | `User` (via Auth) |
| Esqueci a Senha | `/esqueci-senha` | `src/app/esqueci-senha/page.tsx` | Pública | Público | Solicitação de redefinição de senha por e-mail | Aparentemente quebrada | Nenhum componente compartilhado | Chama `/api/auth/forgot-password` (inexistente; o endpoint real é `/api/forgot-password`) | `User` (não alcançado) |
| Recuperar Senha | `/recuperar-senha` | `src/app/recuperar-senha/page.tsx` | Pública (intenção) / Protegida (middleware atual) | Público (esperado), porém redirecionada para `/login` pelo `middleware.ts` se deslogado | Formulário de definição de nova senha com token | Implementada (com falha de rota pública no middleware) | Nenhum componente compartilhado | `/api/reset-password` | `User` (via API) |

---

## 4. Inventário completo do painel administrativo (23 páginas)

### 4.1 Dashboard, redirecionamentos e atividades

| Nome | Rota | Arquivo | Área | Acesso | Funcionalidade | Status | Componentes | API | Banco de dados |
|---|---|---|---|---|---|---|---|---|---|
| Raiz Admin | `/admin` | `src/app/admin/page.tsx` | Admin | Protegido (`ADMIN`) | Redireciona para `/admin/painel` | Alias / Redirecionamento | Nenhum | Nenhuma | Nenhum |
| Dashboard Admin (Alias) | `/admin/dashboard` | `src/app/admin/dashboard/page.tsx` | Admin | Protegido (`ADMIN`) | Redireciona para `/admin/painel` | Alias / Redirecionamento | Nenhum | Nenhuma | Nenhum |
| Painel Principal | `/admin/painel` | `src/app/admin/painel/page.tsx` | Admin | Protegido (`ADMIN`) | Exibe KPIs (alunos ativos, faturamento, pendências), gráfico de receita e atividades recentes | Implementada | `AdminSidebar` (via layout) | `/api/admin/dashboard/stats` | `User`, `Pagamento`, `Avaliacao`, `Assinatura`, `TreinoLog` |
| Atividades Recentes | `/admin/atividades` | `src/app/admin/atividades/page.tsx` | Admin | Protegido (`ADMIN`) | Lista o histórico recente de atividades da plataforma | Implementada | `AdminSidebar` (via layout) | `/api/admin/dashboard/stats` | `User`, `Pagamento`, `Avaliacao`, `Assinatura`, `TreinoLog` |

### 4.2 Usuários e Alunos

| Nome | Rota | Arquivo | Área | Acesso | Funcionalidade | Status | Componentes | API | Banco de dados |
|---|---|---|---|---|---|---|---|---|---|
| Gestão de Usuários | `/admin/usuarios` | `src/app/admin/usuarios/page.tsx` | Admin | Protegido (`ADMIN`) | CRUD completo de usuários (`ADMIN`, `TREINADOR`, `ALUNO`) com busca, filtros e confirmação | Implementada | `UserTable` | Server Actions (`./actions.ts`) | `User` |
| Lista de Alunos | `/admin/alunos` | `src/app/admin/alunos/page.tsx` | Admin | Protegido (`ADMIN`) | Lista alunos, filtra por busca/status e cria novo aluno via modal | Implementada | `AdminSidebar` (via layout) | `/api/admin/users`, `/api/admin/plans` | `User`, `Assinatura`, `Plano`, `TreinoLog` |
| Novo Aluno (Página dedicada) | `/admin/alunos/novo` | `src/app/admin/alunos/novo/page.tsx` | Admin | Protegido (`ADMIN`) | Formulário dedicado de criação de aluno (alternativa ao modal de `/admin/alunos`, sem link no menu) | Implementada | `AdminSidebar` (via layout) | `/api/admin/plans`, `/api/admin/users` | `User`, `Plano`, `Assinatura` |
| Perfil do Aluno (Dinâmica) | `/admin/alunos/[id]` | `src/app/admin/alunos/[id]/page.tsx` | Admin | Protegido (`ADMIN`) | Perfil completo do aluno com 8 abas e atalho para chat direto *(obs.: cards superiores têm fallbacks fixos para `taxaAdesao` e `Dias Restantes`)* | Implementada | `AnamneseTab`, `WorkoutsTab`, `StatsTab`, `MeasurementsTab`, `PosturalTab`, `PhysicalTestsTab`, `PhotosTab`, `SettingsTab` | `/api/admin/users/[id]` (e APIs internas das abas) | `User`, `AlunoProfile`, `Assinatura`, `Plano`, `AtribuicaoTreino`, `TreinoLog`, `Avaliacao` |

### 4.3 Avaliações, Evolução, Treinos, Programas e Exercícios

| Nome | Rota | Arquivo | Área | Acesso | Funcionalidade | Status | Componentes | API | Banco de dados |
|---|---|---|---|---|---|---|---|---|---|
| Avaliações Físicas | `/admin/avaliacoes` | `src/app/admin/avaliacoes/page.tsx` | Admin | Protegido (`ADMIN`) | Seleção de aluno, criação, edição e exclusão de avaliações (bioimpedância, dobras, perímetros) | Implementada | `AdminSidebar` (via layout) | `/api/admin/users`, `/api/admin/assessments`, `/api/admin/assessments/[id]` | `User`, `Avaliacao` |
| Evolução (Rota alternativa) | `/admin/evolucao` | `src/app/admin/evolucao/page.tsx` | Admin | Protegido (`ADMIN`) | Seleção de aluno, gráficos e CRUD de avaliações (sem link na sidebar; usa `/api/chat/contacts`) | Implementada | `AdminSidebar` (via layout) | `/api/chat/contacts`, `/api/admin/assessments`, `/api/admin/assessments/[id]` | `User`, `Avaliacao` |
| Treinos | `/admin/treinos` | `src/app/admin/treinos/page.tsx` | Admin | Protegido (`ADMIN`) | Lista modelos de treinos cadastrados com busca e link para criação/detalhe | Implementada | `AdminSidebar` (via layout) | `/api/admin/workouts` | `Treino`, `ExercicioTreino`, `AtribuicaoTreino` |
| Novo Treino | `/admin/treinos/novo` | `src/app/admin/treinos/novo/page.tsx` | Admin | Protegido (`ADMIN`) | Criação/edição de treino com seleção de exercícios, séries, repetições, descanso e atribuição | Implementada | `AdminSidebar` (via layout) | `/api/admin/exercises`, `/api/admin/users`, `/api/admin/workouts` | `Treino`, `Exercicio`, `ExercicioTreino`, `User`, `AtribuicaoTreino` |
| Detalhe do Treino (Dinâmica) | `/admin/treinos/[id]` | `src/app/admin/treinos/[id]/page.tsx` | Admin | Protegido (`ADMIN`) | Exibe detalhes do treino, exercícios vinculados e permite editar/excluir | Implementada | `AdminSidebar` (via layout) | `/api/admin/workouts/[id]` | `Treino`, `ExercicioTreino`, `Exercicio`, `AtribuicaoTreino` |
| Programas de Treino | `/admin/programas` | `src/app/admin/programas/page.tsx` | Admin | Protegido (`ADMIN`) | Lista modelos de programas, porém a consulta Prisma está comentada e exibe `mock-1..3` | Parcial | `AdminSidebar` (via layout) | Nenhuma (query Prisma comentada) | Nenhum (mockado) |
| Novo Programa | `/admin/programas/novo` | `src/app/admin/programas/novo/page.tsx` | Admin | Protegido (`ADMIN`) | Interface de criação de programa com `handleSave` simulado (`setTimeout`) | Parcial | `AdminSidebar` (via layout) | Nenhuma (simulado) | Nenhum |
| Editar Programa (Dinâmica) | `/admin/programas/[id]` | `src/app/admin/programas/[id]/page.tsx` | Admin | Protegido (`ADMIN`) | Tela estática/mockada com rotinas hardcoded e sem chamadas de API | Parcial | `AdminSidebar` (via layout) | Nenhuma (mockado) | Nenhum |
| Exercícios | `/admin/exercicios` | `src/app/admin/exercicios/page.tsx` | Admin | Protegido (`ADMIN`) | Catálogo de exercícios, busca, filtro e gerenciamento de grupos musculares | Implementada | `AdminSidebar` (via layout) | `/api/admin/exercises`, `/api/admin/exercises/groups` | `Exercicio` |

### 4.4 Planos, Financeiro, Inadimplência, Chat e Configurações

| Nome | Rota | Arquivo | Área | Acesso | Funcionalidade | Status | Componentes | API | Banco de dados |
|---|---|---|---|---|---|---|---|---|---|
| Planos | `/admin/planos` | `src/app/admin/planos/page.tsx` | Admin | Protegido (`ADMIN`) | CRUD de planos de consultoria com benefícios, desconto, gradiente e badge | Implementada | `AdminSidebar` (via layout) | `/api/admin/plans`, `/api/admin/plans/[id]` | `Plano`, `Assinatura` |
| Financeiro | `/admin/financeiro` | `src/app/admin/financeiro/page.tsx` | Admin | Protegido (`ADMIN`) | KPIs financeiros (Receita Total, MRR, assinantes, ticket médio), gráfico por período e transações *(botão `Ver todas as transações` sem ação verificada no roteiro)* | Implementada | `AdminSidebar` (via layout) | `/api/admin/financeiro/stats`, `/api/admin/financeiro/transactions` | `Pagamento`, `Assinatura` |
| Inadimplência | `/admin/inadimplencia` | `src/app/admin/inadimplencia/page.tsx` | Admin | Protegido (`ADMIN`) | Lista assinaturas vencidas e a vencer com filtros e atalhos para perfil, chat e WhatsApp | Implementada | `AdminSidebar` (via layout) | `/api/admin/inadimplencia` | `User`, `Assinatura`, `Plano` |
| Chat Administrativo | `/admin/chat` | `src/app/admin/chat/page.tsx` | Admin | Protegido (`ADMIN`) | Chat com alunos, busca de contatos, envio e leitura de mensagens | Implementada | `AdminSidebar` (via layout) | `/api/chat/contacts`, `/api/admin/users/[id]`, `/api/chat/[userId]`, `/api/chat` | `User`, `Mensagem` |
| Configurações (Alias) | `/admin/configuracoes` | `src/app/admin/configuracoes/page.tsx` | Admin | Protegido (`ADMIN`) | Redireciona para `/admin/config` | Alias / Redirecionamento | Nenhum | Nenhuma | Nenhum |
| Configurações | `/admin/config` | `src/app/admin/config/page.tsx` | Admin | Protegido (`ADMIN`) | Edita nome/e-mail apenas no `localStorage` (`admin_profile`); idioma/notificações não persistem e `Alterar Senha` está desabilitado | Parcial | `AdminSidebar` (via layout) | Nenhuma (apenas `localStorage`) | Nenhum |

---

## 5. Inventário completo do painel do aluno (8 páginas)

| Nome | Rota | Arquivo | Área | Acesso | Funcionalidade | Status | Componentes | API | Banco de dados |
|---|---|---|---|---|---|---|---|---|---|
| Dashboard do Aluno | `/aluno/dashboard` | `src/app/aluno/dashboard/page.tsx` | Aluno | Protegido (`ALUNO`) | Painel inicial do aluno; busca perfil real, mas importa `MOCK_ALUNO`, `MOCK_ASSINATURA`, `MOCK_TREINOS` e `MOCK_EVOLUCAO` sem consumir `/api/aluno/dashboard` | Parcial | `StudentLayout`, `AnamneseModal` (via layout) | `/api/aluno/perfil` | `User`, `AlunoProfile` |
| Meus Treinos | `/aluno/treinos` | `src/app/aluno/treinos/page.tsx` | Aluno | Protegido (`ALUNO`) | Lista de treinos do aluno usando exclusivamente `MOCK_TREINOS` de `mock-db.ts` | Parcial | `StudentLayout` (via layout) | Nenhuma (não consome `/api/aluno/treinos`) | Nenhum (mockado) |
| Detalhe do Treino (Dinâmica) | `/aluno/treinos/[id]` | `src/app/aluno/treinos/[id]/page.tsx` | Aluno | Protegido (`ALUNO`) | Exibe exercícios do treino selecionado usando `MOCK_TREINOS` | Parcial | `StudentLayout` (via layout) | Nenhuma (não consome `/api/aluno/treinos/[id]`) | Nenhum (mockado) |
| Executar Treino (Dinâmica) | `/aluno/treinos/[id]/executar` | `src/app/aluno/treinos/[id]/executar/page.tsx` | Aluno | Protegido (`ALUNO`) | Cronômetro e registro de carga/RPE via `MOCK_TREINOS`; `onSubmit` apenas imprime no console e redireciona | Parcial | `StudentLayout` (via layout) | Nenhuma (não consome `/api/aluno/treinos/log`) | Nenhum (mockado) |
| Evolução Física | `/aluno/evolucao` | `src/app/aluno/evolucao/page.tsx` | Aluno | Protegido (`ALUNO`) | Visualização e registro de medidas/evolução do aluno | Implementada | `StudentLayout` (via layout) | `/api/aluno/evolucao` | `Avaliacao`, `User` |
| Chat do Aluno | `/aluno/chat` | `src/app/aluno/chat/page.tsx` | Aluno | Protegido (`ALUNO`) | Troca de mensagens entre aluno e treinador | Implementada | `StudentLayout` (via layout) | `/api/chat/trainer`, `/api/chat/[userId]`, `/api/chat` | `User`, `Mensagem` |
| Pagamentos do Aluno | `/aluno/pagamentos` | `src/app/aluno/pagamentos/page.tsx` | Aluno | Protegido (`ALUNO`) | Exibe card estático (`Plano Mensal Pro`, `R$ 99,90/mês`) e histórico fictício sem chamadas de API | Parcial | `StudentLayout` (via layout) | Nenhuma (dados fixos) | Nenhum |
| Perfil do Aluno | `/aluno/perfil` | `src/app/aluno/perfil/page.tsx` | Aluno | Protegido (`ALUNO`) | Visualização e atualização de dados cadastrais e perfil do aluno | Implementada | `StudentLayout` (via layout) | `/api/aluno/perfil` | `User`, `AlunoProfile` |

---

## 6. Inventário das APIs (38 endpoints `route.ts`)

### 6.1 APIs Administrativas (`/api/admin/*` — 20 endpoints)
| Endpoint | Métodos | Modelos Prisma |
|---|---|---|
| `/api/admin/assessments` | `GET`, `POST` | `Avaliacao` |
| `/api/admin/assessments/[id]` | `PUT`, `DELETE` | `Avaliacao` |
| `/api/admin/dashboard/stats` | `GET` | `User`, `Pagamento`, `Avaliacao`, `Assinatura`, `TreinoLog` |
| `/api/admin/exercises` | `GET`, `POST`, `PUT`, `DELETE` | `Exercicio` |
| `/api/admin/exercises/groups` | `GET`, `POST`, `DELETE` | Manipulação de grupos (sem modelo Prisma dedicado) |
| `/api/admin/financeiro/stats` | `GET` | `Pagamento`, `Assinatura` |
| `/api/admin/financeiro/transactions` | `GET` | `Pagamento` |
| `/api/admin/import/simulate` | `POST` | `User`, `ImportBatch` |
| `/api/admin/import/confirm` | `POST` | `ImportBatch` |
| `/api/admin/inadimplencia` | `GET` | `User` |
| `/api/admin/plans` | `GET`, `POST` | `Plano` |
| `/api/admin/plans/[id]` | `PUT`, `DELETE` | `Plano`, `Assinatura` |
| `/api/admin/users` | `GET`, `POST` | `User`, `Plano` |
| `/api/admin/users/[id]` | `GET`, `PUT`, `DELETE` | `User`, `AlunoProfile`, `Assinatura`, `Plano`, `AtribuicaoTreino`, `TreinoLog` |
| `/api/admin/users/[id]/avaliacoes` | `GET`, `POST` | `Avaliacao` |
| `/api/admin/users/[id]/avaliacoes/[avaliacaoId]` | `PUT` | `Avaliacao` |
| `/api/admin/users/[id]/measurements` | `GET`, `POST`, `DELETE` | `Avaliacao` |
| `/api/admin/users/[id]/reset-password` | `POST` | `User` |
| `/api/admin/workouts` | `GET`, `POST` | `Treino` |
| `/api/admin/workouts/[id]` | `GET`, `DELETE` | `Treino` |

### 6.2 APIs do Aluno (`/api/aluno/*` — 6 endpoints)
| Endpoint | Métodos | Modelos Prisma |
|---|---|---|
| `/api/aluno/dashboard` | `GET` | `TreinoLog`, `Avaliacao`, `AtribuicaoTreino` |
| `/api/aluno/evolucao` | `GET`, `POST` | `Avaliacao`, `User` |
| `/api/aluno/perfil` | `GET`, `PUT` | `User`, `AlunoProfile` |
| `/api/aluno/treinos` | `GET` | `AtribuicaoTreino` |
| `/api/aluno/treinos/[id]` | `GET` | `AtribuicaoTreino`, `Treino` |
| `/api/aluno/treinos/log` | `POST` | `User`, `TreinoLog` |

### 6.3 APIs de Chat (`/api/chat/*` — 4 endpoints)
| Endpoint | Métodos | Modelos Prisma |
|---|---|---|
| `/api/chat` | `POST` | `User`, `Mensagem` |
| `/api/chat/contacts` | `GET` | `User`, `Mensagem` |
| `/api/chat/trainer` | `GET` | `User` |
| `/api/chat/[userId]` | `GET`, `PUT` | `User`, `Mensagem` |

### 6.4 APIs de Autenticação e Utilitários / Integrações (8 endpoints)
| Endpoint | Métodos | Modelos Prisma |
|---|---|---|
| `/api/auth/[...nextauth]` | Handlers NextAuth | `User` (via adapter/config) |
| `/api/auth/register` | `POST` | `User` |
| `/api/register` | `POST` | `User` |
| `/api/forgot-password` | `POST` | `User` |
| `/api/reset-password` | `POST` | `User` |
| `/api/plans` | `GET` | `Plano` |
| `/api/n8n/webhook` | `GET`, `POST` | `Treino` |
| `/api/seed` | `GET` | Todos os modelos principais (seed) |

---

## 7. Componentes e layouts relevantes

### 7.1 Layouts (`layout.tsx` — 3 arquivos)
- `src/app/layout.tsx`: Layout raiz da aplicação (Server Component).
- `src/app/admin/layout.tsx`: Layout administrativo com `AdminSidebar`, cabeçalho e leitura de `admin_profile` via `localStorage` (importa `MOCK_ALUNO` sem uso efetivo).
- `src/app/aluno/layout.tsx`: Layout do aluno com sidebar desktop, barra inferior mobile e verificação de onboarding via `/api/aluno/perfil` exibindo `AnamneseModal`.

### 7.2 Navegação e componentes compartilhados
- `src/components/public-navbar.tsx`: Barra pública (`Como Funciona` → `/como-funciona`, `Planos` → `/assinar`, `Contato` → `/contato`, `Entrar` → `/login`, `Começar Agora` → `/cadastro`).
- `src/components/footer.tsx`: Rodapé público com links para `/como-funciona`, `/assinar`, `/login`, `/admin/painel`, `/contato` e `#` (Termos/Privacidade/Redes).
- `src/components/admin-sidebar.tsx`: Menu lateral do admin (`Dashboard` → `/admin`, `Usuários` → `/admin/usuarios`, `Alunos` → `/admin/alunos`, `Avaliações` → `/admin/avaliacoes`, `Treinos` → `/admin/treinos`, `Exercícios` → `/admin/exercicios`, `Planos` → `/admin/planos`, `Financeiro` → `/admin/financeiro`, `Inadimplência` → `/admin/inadimplencia`, `Chat` → `/admin/chat`, `Configurações` → `/admin/configuracoes`).
- `src/components/AnamneseModal.tsx`: Modal de onboarding inicial do aluno.
- `src/components/students/*` (15 arquivos): `AnamneseTab`, `WorkoutsTab`, `StatsTab`, `MeasurementsTab`, `PosturalTab`, `PhysicalTestsTab`, `PhotosTab`, `SettingsTab`, além de módulos auxiliares (`AdvancedStatsTab`, `BodyFatCalculator`, `ExerciseStatsTab`, `OverviewTab`, `ProgressPicturesTab`, `StudentHeader`, `StudentSidebar`, `WorkoutProgramTab`).

---

## 8. Problemas e inconsistências encontrados

1. **Rotas duplicadas ou com a mesma função:**
   - `/admin/avaliacoes` e `/admin/evolucao` executam fluxos equivalentes de gerenciamento de avaliações por aluno (com origens de lista diferentes: `/api/admin/users` vs `/api/chat/contacts`).
   - `/admin/alunos/novo` duplica o fluxo de criação já existente no modal `Novo Aluno` de `/admin/alunos`.
   - `/admin/treinos/*` (conectado ao MySQL) e `/admin/programas/*` (mockado) representam módulos paralelos para prescrição de treinos.
   - `/admin`, `/admin/dashboard` e `/admin/painel` (duas rotas de redirect para a mesma tela); `/admin/configuracoes` redireciona para `/admin/config`.
   - Endpoints duplicados: `/api/auth/register` e `/api/register`.

2. **Páginas sem link de acesso na navegação principal:**
   - **Admin:** `/admin/alunos/novo`, `/admin/evolucao`, `/admin/programas`, `/admin/programas/novo`, `/admin/programas/[id]` não possuem entrada na `AdminSidebar`. (`/admin/atividades` é acessível pelo card de atividades no `/admin/painel`, não pela sidebar.)
   - **Aluno:** `/aluno/evolucao` não aparece na barra de navegação de `StudentLayout` (`Home`, `Treinos`, `Chat`, `Gerenciar Plano`, `Perfil`).
   - **Pública:** `/recuperar-senha` e `/esqueci-senha` dependem de links internos de fluxo de autenticação (não estão na navbar/footer).

3. **Páginas sem implementação funcional real (mocks, simulação ou `localStorage`):**
   - `/admin/programas`, `/admin/programas/novo`, `/admin/programas/[id]` (dados e salvamento 100% simulados/mockados).
   - `/admin/config` (salva apenas `name` e `email` em `localStorage`; `Alterar Senha` desabilitado).
   - `/checkout` (simulação com `setTimeout`, sem integração com Mercado Pago).
   - `/assinar` (planos hardcoded em vez de `/api/plans`) e `/contato` (formulário sem envio para backend).
   - `/aluno/treinos`, `/aluno/treinos/[id]`, `/aluno/treinos/[id]/executar` (usam `MOCK_TREINOS` em vez das APIs `/api/aluno/treinos*` que já existem no projeto!).
   - `/aluno/pagamentos` (tela estática com valores hardcoded).
   - `/aluno/dashboard` (importa `MOCK_ALUNO`, `MOCK_ASSINATURA`, `MOCK_TREINOS` e `MOCK_EVOLUCAO`, sem consumir `/api/aluno/dashboard` que já existe).

4. **Páginas que dependem de APIs inexistentes ou divergentes:**
   - `/esqueci-senha` chama `fetch('/api/auth/forgot-password')`, mas a rota existente no projeto é `/api/forgot-password`.
   - Em `/admin/alunos/[id]`, os cards de `Taxa Adesão` e `Dias Restantes` possuem valores de fallback fixos (`'94'` e `'15'`).

5. **Inconsistências entre permissões e áreas (`src/middleware.ts`):**
   - `/recuperar-senha` **não** consta em `publicRoutes` no `middleware.ts`, fazendo com que usuários não autenticados sejam redirecionados para `/login` ao tentar redefinir a senha.
   - O papel `TREINADOR` existe no `schema.prisma` e em `/admin/usuarios`, mas no `middleware.ts` qualquer usuário com `role !== 'ADMIN'` que acesse `/admin/*` é redirecionado para `/aluno/dashboard`, e `/dashboard` só trata `ADMIN` e `ALUNO`.

6. **Módulos aparentemente incompletos:**
   - Importação XLSX (`/api/admin/import/simulate` e `/api/admin/import/confirm`) possui backend implementado, mas **não foi identificada página de UI** correspondente no painel administrativo.
   - Webhook `/api/n8n/webhook` possui apenas handler `ping` ativo (demais ações comentadas).
   - Ausência total de `error.tsx`, `loading.tsx` e `not-found.tsx` no App Router.

7. **Rotas com implementações antigas ou alternativas:**
   - `/admin/programas/*` e `/aluno/treinos/*` mantêm uso de dados fictícios (`mock-db.ts` e arrays locais) apesar de já existirem modelos Prisma e APIs reais (`/api/admin/workouts*` e `/api/aluno/treinos*`).

---

## 9. Lista de páginas que precisam de atenção

| Prioridade | Rota | Motivo principal |
|---|---|---|
| **Alta** | `/esqueci-senha` | Chama `/api/auth/forgot-password` (inexistente; correto seria `/api/forgot-password`) |
| **Alta** | `/recuperar-senha` | Bloqueada para usuários deslogados por ausência em `publicRoutes` no `middleware.ts` |
| **Alta** | `/aluno/treinos`, `/aluno/treinos/[id]`, `/aluno/treinos/[id]/executar` | Usam `MOCK_TREINOS` e não consomem as APIs reais `/api/aluno/treinos*` |
| **Alta** | `/aluno/dashboard` | Ainda importa mocks (`mock-db.ts`) e não consome `/api/aluno/dashboard` |
| **Média** | `/checkout` e `/assinar` | Checkout simulado (`setTimeout`) e planos hardcoded em `/assinar` |
| **Média** | `/aluno/pagamentos` | Dados estáticos sem integração com `Assinatura`/`Pagamento` |
| **Média** | `/admin/config` | Persistência apenas parcial em `localStorage`, sem banco de dados |
| **Média** | `/admin/programas`, `/admin/programas/novo`, `/admin/programas/[id]` | Módulo paralelo totalmente mockado e sem vínculo com `/admin/treinos` |
| **Baixa** | `/admin/evolucao` e `/admin/alunos/novo` | Rotas alternativas/duplicadas sem link na navegação principal |
| **Baixa** | `/contato` | Formulário visual sem handler de envio |

---

## 10. Conclusão técnica

### O que foi confirmado diretamente no código
- O projeto possui exatamente **40 arquivos `page.tsx`** (`9` públicos, `23` administrativos e `8` do aluno), **3 arquivos `layout.tsx`**, **0 arquivos especiais** (`error.tsx`, `loading.tsx`, `not-found.tsx`) e **38 endpoints `route.ts`**.
- O banco de dados configurado em `prisma/schema.prisma` é **MySQL**.
- O núcleo administrativo (`Painel`, `Usuários`, `Alunos`, `Avaliações`, `Treinos`, `Exercícios`, `Planos`, `Financeiro`, `Inadimplência`, `Chat`) já possui APIs/Server Actions reais conectadas ao Prisma/MySQL, embora ainda existam módulos parciais (`/admin/config`, `/admin/programas/*`) e rotas redundantes (`/admin/evolucao`, `/admin/alunos/novo`).
- A área do aluno possui APIs reais prontas (`/api/aluno/dashboard`, `/api/aluno/treinos*`, `/api/aluno/evolucao`, `/api/aluno/perfil`), mas a camada de interface em `/aluno/treinos*`, `/aluno/dashboard` e `/aluno/pagamentos` ainda depende total ou parcialmente de `mock-db.ts` e valores estáticos.
- Existem falhas objetivas de roteamento e integração na recuperação de senha (`/esqueci-senha` e `/recuperar-senha`) e no tratamento do perfil `TREINADOR` no `middleware.ts`.

### O que é inferência técnica (a validar em execução)
- Comportamento em tempo de execução de botões sem inspeção linha a linha de todos os handlers internos (por exemplo, `Ver todas as transações` em `/admin/financeiro` e o botão de anexo em `/admin/chat`, já sinalizados em `docs/qa/roteiro-testes-admin.md`).
- Funcionamento completo das 8 abas internas de `/admin/alunos/[id]` e seus subcomponentes em `src/components/students/*`, que dependem de validação funcional em navegador com sessão ativa.
