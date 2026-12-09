# 🏋️‍♂️ Documentação do Sistema — Fitness SaaS (FitnessPro)

## 🎯 Visão Geral do Sistema

O **FitnessPro** é uma plataforma SaaS completa para assessoria esportiva, personal trainers e consultoria fitness. O sistema centraliza a aquisição de clientes, prescrição e execução de treinos, avaliações físicas científicas, acompanhamento de evolução, comunicação direta e gestão financeira.

### Stack Tecnológica Atual
- **Framework Full-Stack:** Next.js 16 (App Router + Turbopack), React 19, TypeScript 5.
- **Banco de Dados e ORM:** MySQL com Prisma ORM v6 (`prisma/schema.prisma`).
- **Estilização & UI:** Tailwind CSS v4, Framer Motion, Lucide React e Recharts.
- **Autenticação e Controle de Acesso:** NextAuth v5 (`@auth/prisma-adapter`) com criptografia `bcryptjs` e middleware de proteção por perfil (`ADMIN`, `TREINADOR`, `ALUNO`).
- **Validação e Formulários:** Zod e React Hook Form.
- **Pagamentos e Notificações:** Mercado Pago (`mercadopago`) e envio de e-mails via Nodemailer.
- **Importação e Automação:** Parser de planilhas Excel (`xlsx`) com controle de lotes (`ImportBatch`) e endpoint de webhook autenticado para integração com **n8n** (`/api/n8n/webhook`).

### Arquitetura em 3 Pilares
1. **Site Institucional e Fluxo de Aquisição (Público)**
2. **Painel do Aluno (`/aluno/*`)**
3. **Painel Administrativo (`/admin/*`)**

---

## 🌐 1. Site Institucional e Fluxo Público

Área pública voltada à apresentação do serviço, captação e conversão de novos alunos:
- **Landing Page (`/`):** Apresentação em tema escuro com animações via Framer Motion e chamadas para ação.
- **Páginas Institucionais:** `/como-funciona` e `/contato`.
- **Fluxo de Assinatura e Checkout:** `/assinar`, `/checkout` e `/cadastro` com seleção de plano e integração de pagamento via Mercado Pago.
- **Autenticação e Recuperação de Senha:** `/login`, `/esqueci-senha` e `/recuperar-senha`.

---

## 📱 2. Painel do Cliente — Área do Aluno (`/aluno`)

Interface dedicada ao aluno após cadastro e contratação, focada em adesão aos treinos e acompanhamento da evolução:
- **Dashboard (`/aluno/dashboard`):** Resumo dos treinos, status da conta e notificações.
- **Treinos e Execução (`/aluno/treinos`, `/aluno/treinos/[id]`, `/aluno/treinos/[id]/executar`):**
  - Visualização dos programas atribuídos, séries, repetições, descanso e instruções.
  - Registro de execução (`TreinoLog` e `ExercicioLog`) com carga, repetições realizadas, RPE (percepção de esforço) e notas.
- **Evolução Física (`/aluno/evolucao`):** Gráficos e histórico de medidas, peso, percentual de gordura e avaliações.
- **Chat com o Treinador (`/aluno/chat`):** Mensageria direta integrada com o painel administrativo.
- **Perfil e Pagamentos (`/aluno/perfil`, `/aluno/pagamentos`):** Dados cadastrais, status da assinatura e histórico de pagamentos.

---

## 🛠️ 3. Painel Administrativo — Gestão do Treinador (`/admin`)

Área protegida para usuários `ADMIN`, organizada pela barra lateral ([admin-sidebar.tsx](file:///d:/CLIENTE/gabriel/fitness-saas/src/components/admin-sidebar.tsx)):

### 3.1 Dashboard e Atividades
- **Painel (`/admin`, `/admin/painel`, `/admin/dashboard`):** Indicadores principais (alunos ativos, faturamento e pendências), gráfico de receita dos últimos meses (Recharts) e resumo de atividades recentes com tratamento de erro e nova tentativa.
- **Atividades (`/admin/atividades`):** Listagem de atividades recentes consultadas diretamente da API/MySQL.

### 3.2 Gestão de Usuários e Alunos
- **Usuários (`/admin/usuarios`):** Gestão completa (CRUD) de contas com suporte aos perfis `ADMIN`, `TREINADOR` e `ALUNO` via Server Actions validadas, filtros por cargo, busca por nome/e-mail e tratamento de duplicidade.
- **Alunos (`/admin/alunos`, `/admin/alunos/novo`):** Listagem com busca por nome/e-mail, filtro por status de assinatura, cadastro de novo aluno com plano inicial e acesso ao perfil individual.
- **Perfil Completo do Aluno (`/admin/alunos/[id]`):** Visão detalhada com atalho para `Chat Direto` e **8 abas especializadas**:
  1. **Anamnese** (`AnamneseTab`) — objetivos, histórico de saúde, dores, limitações, exercícios proibidos e rotina.
  2. **Programas** (`WorkoutsTab`) — treinos atribuídos ao aluno.
  3. **Performance** (`StatsTab`) — métricas e desempenho.
  4. **Medidas** (`MeasurementsTab`) — perímetros e medidas corporais.
  5. **Postural** (`PosturalTab`) — avaliações posturais e assimetrias.
  6. **Testes Físicos** (`PhysicalTestsTab`) — força, potência e testes cardiorrespiratórios.
  7. **Evolução** (`PhotosTab`) — fotos de acompanhamento.
  8. **Gestão** (`SettingsTab`) — configurações e assinatura do aluno.

### 3.3 Avaliações Físicas e Motor Científico
- **Avaliações (`/admin/avaliacoes`) e Evolução (`/admin/evolucao`):** Registro e edição de avaliações (`Inicial`, `Mensal`, `Trimestral`) com dados de bioimpedância, dobras cutâneas, perímetros, mobilidade, postura, assimetrias e testes físicos.
- **Motor de Cálculos (`src/lib/assessment-engine.ts` — TEAM ALVES):**
  - Protocolos **Jackson & Pollock** (3 e 7 dobras) e **Equação de Siri** para percentual de gordura.
  - **VO2 Máx** pelos testes de **Cooper (12 min)** e **Rockport (1 milha)**.
  - Cálculo de **METS**, **gasto calórico** e **assimetrias bilaterais**.

### 3.4 Treinos, Programas e Biblioteca de Exercícios
- **Treinos (`/admin/treinos`, `/admin/treinos/novo`, `/admin/treinos/[id]`):** Criação, busca, edição, adição/remoção de exercícios com séries, repetições, descanso e observações, além de detalhe e exclusão.
- **Programas (`/admin/programas`, `/admin/programas/novo`, `/admin/programas/[id]`):** Gestão e organização de programas de treino.
- **Exercícios (`/admin/exercicios`):** Catálogo de exercícios com busca, filtro por grupo muscular, gerenciamento de grupos musculares personalizados e suporte a links de vídeo/GIF.

### 3.5 Planos, Financeiro e Inadimplência
- **Planos (`/admin/planos`):** Criação, edição e exclusão de planos de consultoria com preço, período/intervalo, lista de benefícios, desconto, opção de gradiente e badge de destaque.
- **Financeiro (`/admin/financeiro`):** Acompanhamento por período (1, 3, 6 meses e 1 ano) com cards de Receita Total, MRR, assinantes ativos, ticket médio, gráfico de faturamento e tabela de transações recentes.
- **Inadimplência (`/admin/inadimplencia`):** Monitoramento de assinaturas vencidas e a vencer com filtros (`Todos`, `Vencidos`, `A Vencer`), cálculo de dias para vencimento e atalhos para perfil, chat interno e WhatsApp.

### 3.6 Comunicação e Configurações
- **Chat (`/admin/chat`):** Central de mensagens entre treinador/admin e alunos, com busca de contatos, indicador de mensagens não lidas e envio em tempo real persistido no banco.
- **Configurações (`/admin/configuracoes` → `/admin/config`):** Tela de preferências da conta administrativa.

---

## 🗄️ 4. Modelo de Dados (MySQL / Prisma)

Principais entidades definidas em `prisma/schema.prisma`:
- **Usuários e Perfis:** `User` (com multi-tenancy via `treinadorId` e `Role`: `ALUNO`, `TREINADOR`, `ADMIN`) e `AlunoProfile`.
- **Assinaturas e Pagamentos:** `Plano`, `Assinatura` (`ATIVA`, `CANCELADA`, `SUSPENSA`, `EXPIRADA`) e `Pagamento`.
- **Treinamento:** `Exercicio`, `Treino`, `ExercicioTreino`, `AtribuicaoTreino`, `TreinoLog` e `ExercicioLog`.
- **Avaliação Física:** `Avaliacao` (com `sourceHash` para controle de duplicidade) e `FotoAvaliacao`.
- **Comunicação e Alertas:** `Mensagem` e `Notificacao`.
- **Importação de Dados:** `ImportBatch` (rastreamento de importações via planilhas Excel com contagem de lidos, importados, rejeitados, duplicados e status).

---

## 🔌 5. APIs, Importação e Integrações

- **Autenticação:** `/api/auth/[...nextauth]`, `/api/auth/register`, `/api/register`, `/api/forgot-password`, `/api/reset-password`.
- **Admin REST APIs (`/api/admin/*`):**
  - `users`, `users/[id]`, `users/[id]/avaliacoes`, `users/[id]/measurements`, `users/[id]/reset-password`
  - `assessments`, `assessments/[id]`
  - `workouts`, `workouts/[id]`
  - `exercises`, `exercises/groups`
  - `plans`, `plans/[id]`
  - `dashboard/stats`, `financeiro/stats`, `financeiro/transactions`, `inadimplencia`
  - `import/simulate` e `import/confirm` (importação de fichas via `.xlsx` com detecção de duplicidade por hash)
- **Aluno REST APIs (`/api/aluno/*`):** `dashboard`, `evolucao`, `perfil`, `treinos`, `treinos/[id]`, `treinos/log`.
- **Chat APIs (`/api/chat/*`):** `route`, `contacts`, `trainer`, `[userId]`.
- **Webhook n8n (`/api/n8n/webhook`):** Endpoint autenticado via header `Authorization: Bearer <N8N_WEBHOOK_SECRET>` para automações externas.

---

## 🧪 6. Qualidade e Auditoria Funcional (QA)

O roteiro completo de testes funcionais do painel administrativo está documentado em [roteiro-testes-admin.md](file:///d:/CLIENTE/gabriel/fitness-saas/docs/qa/roteiro-testes-admin.md).
- **Módulos já auditados e aprovados no roteiro:** `Painel` (`/admin/painel`) e `Usuários` (`/admin/usuarios`).
- **Módulos em fila de auditoria:** `Alunos`, `Avaliações`, `Treinos`, `Planos`, `Exercícios`, `Financeiro`, `Inadimplência`, `Chat` e `Configurações`.
