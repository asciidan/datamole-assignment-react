---
id: task-03
title: Bruno Collection, CLI Contract Runner, and Server Integration Tests
status: done
service: server
depends_on: [task-02]
assignment_ids: [S1]
skills:
  - .agents/skills/devops-and-pipeline-management/SKILL.md
  - .agents/skills/clean-code-and-architecture/SKILL.md
---

# Task 03: Bruno Collection, CLI Contract Runner, and Server Integration Tests

## 1. Context & Goal
Create a version-controlled Bruno API collection under `api/bruno/` with automated assertions executed via `@usebruno/cli`, plus comprehensive Vitest + Supertest server integration tests verifying every CRUD and `S1` edge case hermetically.

## 2. Target Files & Boundaries
- Create / Modify: `api/bruno/**`, `scripts/run-bruno-tests.mjs`, `server/src/__tests__/server.test.ts`, root `package.json`.
- Do NOT touch: `server/db.json` (must remain clean after all tests run).

## 3. Implementation Steps
1. Write Vitest + Supertest tests in `server/src/__tests__/server.test.ts` using isolated temporary `db.json` fixtures covering:
   - `GET /health`
   - `GET /items`
   - `POST /items` (valid creation stamps `createdAt` + defaults `isDone: false`; rejects blank `label` with `400`)
   - `PATCH /items/:id` (edit label, toggle `isDone: false` clears `finishedAt: null`, rejects empty label with `400`)
   - `POST /items/:id/done` (`S1`: sets `isDone: true` and numeric `finishedAt`; `400` on invalid ID; `404` on missing ID)
   - `DELETE /items/:id`
2. Author Bruno collection under `api/bruno/` (`bruno.json`, `environments/local.bru`, ordered `.bru` requests with assertions covering full CRUD + `S1` mark-done + `404` negative check).
3. Add `scripts/run-bruno-tests.mjs` that boots the compiled server against an ephemeral temp copy of `db.json` on an ephemeral/test port, runs `bru run --env local`, checks exit code, and cleans up the temp DB and server process.
4. Wire `pnpm test:contracts` in root `package.json` to run OpenAPI lint + Bruno CLI validation.

## 4. Mandatory Verification Gates
- [x] `pnpm --filter @datamole/react-assignment-server test` passes all cases
- [x] `pnpm test:contracts` passes OpenAPI lint and every Bruno assertion headlessly
- [x] `git status` confirms `server/db.json` is unmodified
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Added 21 Vitest + Supertest integration tests in `server/src/__tests__/server.test.ts` using temporary `db.json` fixtures per test (`GET /health`, `GET /docs/`, `GET /items`, `POST /items`, `POST /items/:id/done` S1, `PATCH /items/:id`, `DELETE /items/:id`).
- Installed `@usebruno/cli@4.4.0` as an exact-pinned root devDependency and added scoped transitive override `"@faker-js/faker@<=10.4.0": "10.6.0"` in root `package.json` to remediate GHSA-qxc2-j82w-r537 (`pnpm audit --audit-level=high`: 0 high, 0 critical).
- Added version-controlled Bruno collection under `api/bruno/` (9 ordered requests covering full CRUD, S1 `POST /items/:id/done`, unchecking, 404, and 400 validation) and `scripts/run-bruno-tests.mjs` booting the compiled server on an ephemeral `127.0.0.1` port with a temp copy of `db.json`.
- Wired `"test:contracts": "pnpm lint:openapi && node scripts/run-bruno-tests.mjs"` in root `package.json`.
- All gates passed: server lint, Prettier format check, TypeScript typecheck, Vitest (21/21), `pnpm test:contracts` (OpenAPI valid + Bruno 9/9 requests, 4/4 tests, 22/22 assertions), `pnpm audit:deps` (0 high / 0 critical), `pnpm audit:licenses` (139 production packages passed), and `server/db.json` unmodified.
