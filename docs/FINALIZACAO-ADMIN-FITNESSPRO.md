# Finalização do Painel Administrativo — FitnessPro (Missão 01)

Auditoria técnica, correções e verificação exclusivamente da área administrativa (`/admin/**`, `/api/admin/**`, `/api/chat/contacts`, `src/components/admin-sidebar.tsx` e `src/components/students/PhotosTab.tsx`).

**Status permitidos:** `PENDENTE`, `EM AUDITORIA`, `CORRIGIDO`, `TESTADO`, `APROVADO`, `BLOQUEADO`.

---

## 1. Status por Página Administrativa (23 rotas físicas `page.tsx`)

| Rota | Arquivo | Tipo | Status | Observações e evidências |
|---|---|---|---|---|
| `/admin` | `src/app/admin/page.tsx` | Alias (`redirect('/admin/painel')`) | TESTADO | Redireciona para `/admin/painel` |
| `/admin/dashboard` | `src/app/admin/dashboard/page.tsx` | Alias (`redirect('/admin/painel')`) | TESTADO | Redireciona para `/admin/painel` |
| `/admin/painel` | `src/app/admin/painel/page.tsx` | Página | APROVADO | Já aprovado no QA anterior (`docs/qa/roteiro-testes-admin.md`); API `/api/admin/dashboard/stats` corrigida para cálculo seguro de meses e isolamento `TREINADOR` |
| `/admin/atividades` | `src/app/admin/atividades/page.tsx` | Página | TESTADO | Consome `/api/admin/dashboard/stats` com estado vazio e retry |
| `/admin/usuarios` | `src/app/admin/usuarios/page.tsx` | Página | APROVADO | Já aprovado no QA anterior (`docs/qa/roteiro-testes-admin.md`) com Server Actions validadas |
| `/admin/alunos` | `src/app/admin/alunos/page.tsx` | Página | CORRIGIDO | Corrigido filtro `Inativos / Expirados` (inclui `INATIVO`/`SUSPENSA`/`CANCELADA`), removida restrição fixa a planos `Basic`/`Ultra`, adicionado erro inline e fechamento por backdrop; pendente reteste ao vivo |
| `/admin/alunos/novo` | `src/app/admin/alunos/novo/page.tsx` | Página | CORRIGIDO | Removida restrição fixa a planos `Basic`/`Ultra`; pendente reteste ao vivo |
| `/admin/alunos/[id]` | `src/app/admin/alunos/[id]/page.tsx` | Página Dinâmica | CORRIGIDO | Removidos valores fixos (`'94'` e `'15'`), calculados dinamicamente por `dataFim`/`treinoLogs`; `PhotosTab` migrado de `localStorage`+Unsplash para MySQL (`FotoAvaliacao`) via `/api/admin/users/[id]/photos`; pendente reteste ao vivo das 8 abas |
| `/admin/avaliacoes` | `src/app/admin/avaliacoes/page.tsx` | Página | CORRIGIDO | Corrigida serialização/desserialização JSON de `bioimpedancia`, `dobrasCutaneas` e `perimetros` + campo `observacoes` e isolamento `TREINADOR` em `/api/admin/assessments` e `/api/admin/assessments/[id]`; pendente reteste ao vivo |
| `/admin/evolucao` | `src/app/admin/evolucao/page.tsx` | Página | CORRIGIDO | Beneficiada pelas correções de `/api/admin/assessments` e `/api/chat/contacts`; pendente reteste ao vivo |
| `/admin/treinos` | `src/app/admin/treinos/page.tsx` | Página | EM AUDITORIA | Integrado a `/api/admin/workouts`; pendente teste ao vivo |
| `/admin/treinos/novo` | `src/app/admin/treinos/novo/page.tsx` | Página | EM AUDITORIA | Integrado a `/api/admin/exercises`, `/api/admin/users`, `/api/admin/workouts`; pendente teste ao vivo |
| `/admin/treinos/[id]` | `src/app/admin/treinos/[id]/page.tsx` | Página Dinâmica | CORRIGIDO | Removido fallback `mock-`/`localDb`, adicionado `PUT` e isolamento `TREINADOR` em `/api/admin/workouts/[id]`; pendente teste ao vivo |
| `/admin/programas` | `src/app/admin/programas/page.tsx` | Página | CORRIGIDO | Removidos `mock-1..3`; consulta real via `prisma.treino.findMany` com auth e estado vazio; pendente teste ao vivo |
| `/admin/programas/novo` | `src/app/admin/programas/novo/page.tsx` | Página | CORRIGIDO | Removido `setTimeout`; cria programa real via `POST /api/admin/workouts` com exercícios de `/api/admin/exercises`; pendente teste ao vivo |
| `/admin/programas/[id]` | `src/app/admin/programas/[id]/page.tsx` | Página Dinâmica | CORRIGIDO | Removidas rotinas hardcoded; carrega, edita (`PUT`) e exclui (`DELETE`) via `/api/admin/workouts/[id]`; pendente teste ao vivo |
| `/admin/exercicios` | `src/app/admin/exercicios/page.tsx` | Página | EM AUDITORIA | Integrado a `/api/admin/exercises` e `/api/admin/exercises/groups`; pendente teste ao vivo |
| `/admin/planos` | `src/app/admin/planos/page.tsx` | Página | EM AUDITORIA | Integrado a `/api/admin/plans` e `/api/admin/plans/[id]`; pendente teste ao vivo |
| `/admin/financeiro` | `src/app/admin/financeiro/page.tsx` | Página | CORRIGIDO | Conectado botão `Ver todas as transações` (`?all=true`), removidos fallbacks mockados e bypass de auth em `/api/admin/financeiro/stats` e `/api/admin/financeiro/transactions`, adicionado isolamento `TREINADOR` e estado vazio; pendente teste ao vivo |
| `/admin/inadimplencia` | `src/app/admin/inadimplencia/page.tsx` | Página | CORRIGIDO | Removido bypass de auth e fallback `localDb` com telefone fictício em `/api/admin/inadimplencia`, adicionado isolamento `TREINADOR`; pendente teste ao vivo |
| `/admin/chat` | `src/app/admin/chat/page.tsx` | Página | CORRIGIDO | Conectado botão de anexo (`Paperclip`) com envio de `anexoUrl` e pré-visualização; adicionado isolamento `TREINADOR` em `/api/chat/contacts`; pendente teste ao vivo |
| `/admin/configuracoes` | `src/app/admin/configuracoes/page.tsx` | Alias (`redirect('/admin/config')`) | TESTADO | Redireciona para `/admin/config` |
| `/admin/config` | `src/app/admin/config/page.tsx` | Página | CORRIGIDO | Removido `localStorage` e `setTimeout`; criado `/api/admin/config` (`GET`/`PUT`) persistindo nome, e-mail, preferências e alteração de senha criptografada (`bcryptjs`) no MySQL; pendente teste ao vivo |

---

## 2. Problemas Encontrados e Correções Realizadas

1. **Bypasses de autenticação e fallbacks mockados em APIs administrativas:**
   - `/api/admin/inadimplencia/route.ts`: possuía fallback `session = { user: { role: 'ADMIN' } }` em erro de `auth()` e retorno de `localDb` com telefone `'5511999999999'`. **Corrigido:** exige sessão `ADMIN`/`TREINADOR`, aplica `treinadorId` para `TREINADOR` e retorna HTTP 500 em erro real.
   - `/api/admin/financeiro/stats/route.ts`: não retornava `401` quando `!session` e retornava métricas fictícias (`15420.50`, `3850.00`, `145` e `Math.random()`) no `catch`. **Corrigido:** exige `ADMIN`/`TREINADOR`, aplica isolamento `TREINADOR`, inclui `semestral` no MRR e retorna HTTP 500 em erro real.
   - `/api/admin/financeiro/transactions/route.ts`: retornava transações falsas (`João Silva`, `Maria Souza`, `Pedro Alves`) no `catch`. **Corrigido:** retorna HTTP 500 em erro real, suporta `?all=true` e isola por `treinadorId` para `TREINADOR`.

2. **Incompatibilidade Prisma/MySQL em Avaliações:**
   - `/api/admin/assessments/route.ts` e `/api/admin/assessments/[id]/route.ts`: passavam objetos diretamente para colunas `String?` (`bioimpedancia`, `dobrasCutaneas`, `perimetros`) e ignoravam `observacoes` e `treinadorId`. **Corrigido:** serialização/desserialização JSON segura, gravação de `observacoes`, validação de entrada e isolamento `TREINADOR`.
   - **Nota sobre `src/lib/assessment-engine.ts`:** Na fórmula de Jackson & Pollock 3 dobras para homens (linha 56), o comentário indica `tórax, abdômen, coxa`, mas o código soma `dobras.triceps + dobras.abdomen + dobras.coxa` porque a interface `DobrasCutaneasData` não possui campo `torax`/`peitoral`. Mantido sem alteração conforme regra de não alterar fórmula científica sem validação externa.

3. **Dados fictícios e `localStorage` na área administrativa:**
   - `src/app/admin/layout.tsx`: removida importação de `MOCK_ALUNO` e leitura de `localStorage`; agora consulta `/api/admin/config` com fallback da sessão.
   - `src/components/admin-sidebar.tsx`: campo `Buscar...` agora filtra os itens do menu em tempo real.
   - `src/app/admin/alunos/[id]/page.tsx`: removidos `'94'` e `'15'` hardcoded.
   - `src/components/students/PhotosTab.tsx`: removidas fotos fictícias do Unsplash, `'Fictício kg'` e `localStorage`; conectado ao MySQL (`FotoAvaliacao`) via novo endpoint `/api/admin/users/[id]/photos`.
   - `src/app/admin/programas/*` e `/api/admin/workouts/[id]`: removidos `mock-1..3`, `localDb` e `setTimeout`; conectados ao Prisma/MySQL com `GET`, `POST`, `PUT` e `DELETE`.
   - `src/app/admin/config/page.tsx`: removido `localStorage` e `setTimeout`; conectado ao MySQL via `/api/admin/config` com alteração de senha habilitada.

4. **Botões sem ação:**
   - `src/app/admin/financeiro/page.tsx`: botão `Ver todas as transações` conectado a `?all=true`.
   - `src/app/admin/chat/page.tsx`: botão de anexo (`Paperclip`) conectado a `<input type="file" accept="image/*" />` com prévia e envio de `anexoUrl`.

---

## 3. Validações e Bloqueios Pendentes

- **TypeScript (`npx tsc --noEmit`)**: executado após a última edição.
- **Build de produção (`npm run build`)**: executado após a última edição.
- **ESLint (`npm run lint`)**: o repositório possui erros pré-existentes de lint (ex.: `@typescript-eslint/no-explicit-any` e scripts `.js` na raiz).
- **Bloqueio de testes ao vivo (Navegador + MySQL local):**
  - O agente de navegador perdeu conexão com o Chrome (`DevToolsActivePort` não encontrado em `C:\Users\bruno\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`).
  - A execução direta de comandos de consulta ao MySQL (`127.0.0.1:3306`) no sandbox é bloqueada pela rede do sandbox e comandos fora do sandbox foram negados anteriormente.
  - Por isso, os fluxos recém-corrigidos estão marcados como `CORRIGIDO` (não `APROVADO`), aguardando validação interativa em navegador + MySQL local com sessão autenticada.
