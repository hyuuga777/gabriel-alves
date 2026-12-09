# Finalização do Painel do Aluno e Páginas Públicas — FitnessPro

Auditoria técnica, correções e verificação das páginas públicas (`/` e fluxos de aquisição/autenticação), `src/middleware.ts` e área do aluno (`/aluno/**`, `/api/aluno/**`).

**Status permitidos:** `PENDENTE`, `EM AUDITORIA`, `CORRIGIDO`, `TESTADO`, `APROVADO`, `BLOQUEADO`.

---

## 1. Área Pública (9 páginas físicas `page.tsx`)

| Rota | Arquivo | Status | Observações e evidências |
|---|---|---|---|
| `/` | `src/app/page.tsx` | EM AUDITORIA | Consome `/api/plans`; pendente validação ao vivo |
| `/como-funciona` | `src/app/como-funciona/page.tsx` | EM AUDITORIA | Página institucional estática; pendente validação ao vivo |
| `/contato` | `src/app/contato/page.tsx` | CORRIGIDO | Formulário conectado a novo endpoint `POST /api/contato` (grava notificação para `ADMIN` no MySQL), corrigido erro de digitação (`Dúvidas`); pendente teste ao vivo |
| `/assinar` | `src/app/assinar/page.tsx` | CORRIGIDO | Removido array hardcoded `plans`; agora busca planos reais em `/api/plans` com estado vazio e carregamento; pendente teste ao vivo |
| `/checkout` | `src/app/checkout/page.tsx` | CORRIGIDO | Removido `planDetails` fixo e simulação com `setTimeout`; carrega plano real de `/api/plans` e registra pedido em `POST /api/checkout` (`User`, `Assinatura` `SUSPENSA` e `Pagamento` `pending`); pendente teste ao vivo *(integração com gateway Mercado Pago depende de credenciais externas)* |
| `/cadastro` | `src/app/cadastro/page.tsx` | EM AUDITORIA | Consome `/api/auth/register`; pendente teste ao vivo |
| `/login` | `src/app/login/page.tsx` | EM AUDITORIA | Autenticação via NextAuth; pendente teste ao vivo |
| `/esqueci-senha` | `src/app/esqueci-senha/page.tsx` | CORRIGIDO | Corrigida chamada de `/api/auth/forgot-password` (inexistente) para `/api/forgot-password`; pendente teste ao vivo |
| `/recuperar-senha` | `src/app/recuperar-senha/page.tsx` | CORRIGIDO | Adicionada rota `/recuperar-senha` em `publicRoutes` no `src/middleware.ts` para não redirecionar usuários deslogados para `/login`; pendente teste ao vivo |

---

## 2. Painel do Aluno (8 páginas físicas `page.tsx`)

| Rota | Arquivo | Status | Observações e evidências |
|---|---|---|---|
| `/aluno/dashboard` | `src/app/aluno/dashboard/page.tsx` | CORRIGIDO | Removidos `MOCK_ALUNO`, `MOCK_ASSINATURA`, `MOCK_TREINOS` e `MOCK_EVOLUCAO`; conectado a `/api/aluno/perfil`, `/api/aluno/dashboard`, `/api/aluno/treinos` e `/api/aluno/evolucao`; pendente teste ao vivo |
| `/aluno/treinos` | `src/app/aluno/treinos/page.tsx` | CORRIGIDO | Removido `MOCK_TREINOS`; Server Component conectado ao MySQL (`prisma.atribuicaoTreino.findMany`); pendente teste ao vivo |
| `/aluno/treinos/[id]` | `src/app/aluno/treinos/[id]/page.tsx` | CORRIGIDO | Removido `MOCK_TREINOS`; Server Component conectado ao MySQL (`prisma.atribuicaoTreino.findUnique`) com botão `Iniciar Treino`; pendente teste ao vivo |
| `/aluno/treinos/[id]/executar` | `src/app/aluno/treinos/[id]/executar/page.tsx` | CORRIGIDO | Removido `MOCK_TREINOS` e `console.log` simulado; carrega treino via `/api/aluno/treinos/[id]` e grava `TreinoLog` + `ExercicioLog` (incluindo `rpe` e `notas`) via `POST /api/aluno/treinos/log`; pendente teste ao vivo |
| `/aluno/evolucao` | `src/app/aluno/evolucao/page.tsx` | CORRIGIDO | Consome `/api/aluno/evolucao` e agora possui link direto na navegação do `StudentLayout`; pendente teste ao vivo |
| `/aluno/chat` | `src/app/aluno/chat/page.tsx` | EM AUDITORIA | Consome `/api/chat/trainer`, `/api/chat/[userId]` e `/api/chat`; pendente teste ao vivo |
| `/aluno/pagamentos` | `src/app/aluno/pagamentos/page.tsx` | CORRIGIDO | Removidos `Plano Mensal Pro`, `R$ 99,90` e histórico fictício; conectado ao novo endpoint `GET /api/aluno/pagamentos` com estado vazio e link real para chat/planos; pendente teste ao vivo |
| `/aluno/perfil` | `src/app/aluno/perfil/page.tsx` | EM AUDITORIA | Consome `/api/aluno/perfil`; pendente teste ao vivo |

---

## 3. Validações e Bloqueios Pendentes

- **TypeScript (`npx tsc --noEmit`)**: executado após a última edição.
- **Testes ao vivo (Navegador + MySQL local)**: permanecem bloqueados até que o Google Chrome esteja com depuração remota ativa (`chrome://inspect/#remote-debugging`) e o fluxo completo seja testado contra o servidor local `http://localhost:3000`.
- **Gateway de Pagamento Externo**: o checkout público cria pedidos reais com status `pending` no MySQL; a aprovação automática via Mercado Pago depende de credenciais (`MP_ACCESS_TOKEN`) e webhook configurados em ambiente externo.
