---
id: task-04
title: Client Domain Layer, Zod API Client, and TanStack Query Hooks
status: done
service: client
depends_on: [task-02]
assignment_ids: [F2, F7, F8, S1]
skills:
  - .agents/skills/clean-code-and-architecture/SKILL.md
---

# Task 04: Client Domain Layer, Zod API Client, and TanStack Query Hooks

## 1. Context & Goal
Implement the pure client domain layer (types, Zod schemas, `F7` sorting, `F8` counting), the typed HTTP API client calling `/items` and `S1` (`POST /items/:id/done`), and TanStack Query hooks with unit tests.

## 2. Target Files & Boundaries
- Create / Modify: `client/package.json`, `client/vite.config.ts` (dev proxy to server), `client/src/domain/todo.types.ts`, `client/src/domain/todo.schemas.ts`, `client/src/domain/todo.logic.ts`, `client/src/domain/__tests__/todo.logic.test.ts`, `client/src/api/todoApi.ts`, `client/src/api/__tests__/todoApi.test.ts`, `client/src/hooks/useTodos.ts`, `client/src/main.tsx` (`QueryClientProvider`).
- Do NOT touch: starter component prop APIs.

## 3. Implementation Steps
1. Install `@tanstack/react-query` and `zod` in `client/`.
2. Configure Vite dev proxy (`/api` or direct `/items` with `VITE_API_BASE_URL` default `""` + proxy to `http://127.0.0.1:3000`) so both local `vite` dev and Docker nginx proxy work seamlessly without hardcoded localhost URLs in browser bundles.
3. Implement `src/domain/todo.schemas.ts` + `todo.types.ts` (`TodoItem`, `TodoCounts`) and pure `src/domain/todo.logic.ts`:
   - `sortTodos(items)`: `F7` -> incomplete (`isDone === false`) first, then `createdAt` descending (immutable, deterministic tie-break by `id` desc).
   - `countTodos(items)`: `F8` -> returns `{ todoItems, doneItems }`.
4. Implement `src/api/todoApi.ts` with `fetchTodos`, `createTodo`, `updateTodoLabel`, `markTodoDone` (`POST /items/:id/done`), `markTodoUndone` (`PATCH /items/:id`), and `deleteTodo`, parsing every response through Zod schemas and throwing typed `ApiError` on non-2xx responses.
5. Implement TanStack Query hooks in `src/hooks/useTodos.ts` and wrap `App` with `QueryClientProvider` in `src/main.tsx`.
6. Write Vitest unit tests covering `sortTodos`, `countTodos`, Zod parsing, and API error paths.

## 4. Mandatory Verification Gates
- [x] `pnpm --filter @datamole/react-assignment-client test` passes all domain & API tests
- [x] `pnpm --filter @datamole/react-assignment-client typecheck` and `lint` exit `0` (0 errors in all Task 04 files; only the 4 pre-existing starter typecheck errors in `App.tsx` and starter stories and 8 starter lint warnings remain until Tasks 06-07)
- [x] Zero React or `fetch` imports inside `client/src/domain/`
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Installed exact-pinned `@tanstack/react-query@5.108.4` and `zod@4.6.7` in `client/` with `ignore-scripts=true` and verified `pnpm audit:deps` (0 high, 0 critical) and `pnpm audit:licenses` (141 production packages).
- Added Vite dev proxy in `client/vite.config.ts` for `/items`, `/health`, and `/docs` targeting `process.env.API_PROXY_TARGET ?? "http://127.0.0.1:3000"`.
- Implemented pure domain layer in `client/src/domain/` (`todo.types.ts`, `todo.schemas.ts`, `todo.logic.ts`) with `sortTodos` (`F7`) and `countTodos` (`F8`).
- Implemented Zod-parsed HTTP API client (`client/src/api/todoApi.ts`), `createAppQueryClient` (`client/src/api/queryClient.ts`), TanStack Query hooks (`client/src/hooks/useTodos.ts` routing done toggles to `POST /items/:id/done` per `S1` and undone toggles to `PATCH /items/:id`), and `QueryClientProvider` wiring in `client/src/main.tsx`.
- Added 25 Vitest unit tests across `todo.logic.test.ts`, `todoApi.test.ts`, and `useTodos.test.tsx`; all 25 pass.
