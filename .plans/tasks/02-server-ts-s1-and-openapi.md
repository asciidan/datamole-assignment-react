---
id: task-02
title: TypeScript Server, S1 Endpoint, Zod Validation, and OpenAPI 3.1
status: done
service: server
depends_on: [task-01]
assignment_ids: [S1]
skills:
  - .agents/skills/clean-code-and-architecture/SKILL.md
  - .agents/skills/devops-and-pipeline-management/SKILL.md
---

# Task 02: TypeScript Server, S1 Endpoint, Zod Validation, and OpenAPI 3.1

## 1. Context & Goal
Refactor `server/` into strict TypeScript wrapping `json-server` and `db.json` (`ADR-002`), implement `S1` (`POST /items/:id/done` setting `isDone: true` and `finishedAt: Date.now()` per `ADR-001` and `ADR-003`), expose `/health` and Swagger UI `/docs`, and author + validate `api/openapi.yaml`.

## 2. Target Files & Boundaries
- Create / Modify: `server/src/types.ts`, `server/src/schemas.ts`, `server/src/app.ts`, `server/src/index.ts`, `server/eslint.config.mjs`, `server/package.json`, `server/tsconfig.json`, `api/openapi.yaml` (remove legacy `server/server.js` once `pnpm start` and `pnpm dev` run the TypeScript build/watch cleanly).
- Do NOT touch: `client/` application components; preserve starter seed data in `server/db.json`.

## 3. Implementation Steps
1. Add `server/eslint.config.mjs` (matching `client/` clean-code gates: `max-depth: 2`, `max-lines: 300`, `no-nested-ternary`, `no-else-return`) and `lint` / `format:check` scripts in `server/package.json`.
2. Define extracted types (`TodoItem`, `DbSchema`, `ServerOptions`) in `server/src/types.ts` and Zod boundary schemas (`itemIdSchema`, `createTodoSchema`, `patchTodoSchema`) in `server/src/schemas.ts`.
3. Build `createServer(options)` in `server/src/app.ts` mounting:
   - `GET /health` -> `200 { status: "ok" }`
   - `GET /docs` -> Swagger UI serving `api/openapi.yaml`
   - `POST /items/:id/done` (`S1`) -> validates ID (`400`), checks existence (`404`), writes `{ isDone: true, finishedAt: Date.now() }` via `lowdb`, returns `200` updated item
   - Validation middleware on `POST /items` (non-empty trimmed `label`, default `isDone: false`, stamp `createdAt: Date.now()`) and `PATCH /items/:id` (validate fields, clear `finishedAt: null` when `isDone === false`)
   - Default `json-server` router on `/items`
4. Create `server/src/index.ts` with `HOST`/`PORT`/`DB_PATH` configuration and graceful `SIGTERM`/`SIGINT` shutdown.
5. Author `api/openapi.yaml` (OpenAPI 3.1.0) covering all endpoints and error shapes, and add `@redocly/cli` validation script (`pnpm lint:openapi`).

## 4. Mandatory Verification Gates
- [x] `pnpm --filter @datamole/react-assignment-server typecheck` exits `0`
- [x] `pnpm --filter @datamole/react-assignment-server build` exits `0`
- [x] `pnpm lint:openapi` (`redocly lint api/openapi.yaml`) exits `0` with zero errors
- [x] Smoke check confirms `/health`, `/docs`, `/items`, and `POST /items/:id/done` work against a disposable db copy without modifying `server/db.json`
- [x] Clean-code check: early returns (`nesting <= 2`), files `<= 200` lines, extracted types/schemas
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Pinned exact runtime dependencies in `server/package.json` (`zod@4.6.7`, `swagger-ui-express@5.0.1`, `yaml@2.9.1`) and aligned ESLint/Prettier/Express 4 type devDependencies with `client/package.json`; added `@redocly/cli@2.86.0` at workspace root (`pnpm lint:openapi`).
- Added `server/eslint.config.mjs` enforcing `max-depth: 2`, `max-lines: 300`, `no-nested-ternary`, and `no-else-return`.
- Implemented strict TypeScript server in `server/src/` (`types.ts`, `json-server.d.ts`, `schemas.ts`, `app.ts`, `index.ts`), removed legacy `server/server.js`, and wired `POST /items/:id/done` (`S1`), `/health`, `/docs`, and Zod validation on `POST /items` and `PATCH /items/:id` (clearing `finishedAt: null` when `isDone: false`).
- Authored `api/openapi.yaml` (OpenAPI 3.1.0) covering all endpoints and error schemas; validated with zero errors via `pnpm lint:openapi`.
- Verified all gates: `lint`, `format:check`, `typecheck`, `build`, `lint:openapi`, `audit:deps` (0 high / 0 critical), `audit:licenses` (139 production packages passed), and an 18-assertion smoke test against compiled `server/dist/index.js` using a temporary copy of `db.json` (confirming `server/db.json` remained unchanged).
