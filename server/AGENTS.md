# API Server (`server/`) - Scoped Agent Contract

Strict TypeScript wrapper around `json-server` backed by `db.json`, providing REST CRUD on `/items`, the custom `S1` completion action (`POST /items/:id/done`), `/health`, and OpenAPI 3.1 Swagger UI at `/docs`.

## 1. Responsibility & Architecture
Keep `json-server` and `db.json` as the persistence and default CRUD engine while adding clean TypeScript boundaries and testability:
- `src/types.ts`: Extracted `TodoItem`, `DbSchema`, and typed `lowdb` helper contracts.
- `src/schemas.ts`: Zod boundary schemas for creating items, patching items, and validating positive integer `:id` route parameters (`Parse, Don't Validate`).
- `src/app.ts`: Exported `createServer(options)` factory returning the configured Express/`json-server` application (accepting an injectable `dbPath` or in-memory object so Vitest + Supertest tests run hermetically without mutating `db.json`).
- `src/index.ts`: Thin process entrypoint binding `HOST` (default `0.0.0.0` in container / `127.0.0.1` locally if overridden) and `PORT` (default `3000`) with graceful `SIGTERM`/`SIGINT` shutdown.

## 2. API Contract & Invariants
- **Standard `/items` CRUD (`json-server`)**:
  - `GET /items`, `GET /items/:id`, `POST /items`, `PATCH /items/:id`, `DELETE /items/:id`.
  - On `POST /items`: validate non-empty trimmed `label` (reject empty/whitespace with `400`), default `isDone` to `false` if omitted, and stamp `createdAt = Date.now()`.
  - On `PATCH /items/:id`: validate provided fields (`label` non-empty if present, `isDone` boolean if present); when `isDone` is explicitly set to `false`, clear `finishedAt: null`.
- **Custom `S1` Endpoint (`ADR-001`, `ADR-003`)**:
  - `POST /items/:id/done`
  - Validate `:id` as a positive integer (`400` on invalid ID).
  - Look up item in `router.db.get("items")` (`404` if not found).
  - Persist `isDone: true` and `finishedAt: Date.now()` via `lowdb` `.assign(...).write()` and return `200 OK` with the updated JSON item.
- **Operational & Documentation Routes**:
  - `GET /health`: returns `200 OK` with `{ "status": "ok" }` for Docker `HEALTHCHECK` and readiness checks.
  - `GET /docs`: serves interactive Swagger UI backed by `api/openapi.yaml` (loaded cleanly from a resolved path that works in dev, build, and Docker).
- **Contract Sync**: Any route, status code, or payload change MUST stay synchronized with `api/openapi.yaml` and `api/bruno/`.

## 3. Local Commands (`server/`)
- Dev server (watch): `pnpm --filter @datamole/react-assignment-server dev`
- Build TypeScript: `pnpm --filter @datamole/react-assignment-server build`
- Start compiled server: `pnpm --filter @datamole/react-assignment-server start`
- Typecheck: `pnpm --filter @datamole/react-assignment-server typecheck`
- Integration tests (Vitest + Supertest): `pnpm --filter @datamole/react-assignment-server test`
