# Architecture Decision Records (ADRs)

Append-only record of key architectural and specification decisions for this assignment.

## ADR-001: Keep `isDone` as the Canonical Completion Field in `S1`
- **Status**: Accepted
- **Context**: `server/db.json` and the frozen starter `ListItem` component (`isDone: boolean`) use `isDone` for completion state, whereas `README.md` task `S1` says *"sets the `done` field to `true` and the `finishedAt` field to current time"*.
- **Decision**: Keep `isDone` as the single canonical boolean field on `TodoItem`. Calling `S1` sets `isDone: true` and `finishedAt: Date.now()`. Unchecking an item (`F5`) sends `PATCH /items/:id` with `{ isDone: false, finishedAt: null }` so completion timestamps stay consistent.
- **Consequences**: Prevents dual-field drift (`done` vs `isDone`) in `db.json` and preserves 100% compatibility with starter seed data and frozen `ListItem` props. Documented clearly in `api/openapi.yaml` and submission notes.

## ADR-002: Wrap `json-server` in Strict TypeScript Rather Than Replacing It
- **Status**: Accepted
- **Context**: `server/README.md` defines `json-server` and `db.json` with `/items` as the backend foundation, and the assignment has a ~6-hour target budget with a strict instruction not to deviate unnecessarily from the assignment.
- **Decision**: Retain `json-server` and `db.json` as the persistence and REST CRUD engine, while refactoring `server/` into strict TypeScript (`src/types.ts`, `src/schemas.ts`, `src/app.ts`, `src/index.ts`) with Zod boundary validation, an injectable `createServer()` factory for hermetic tests, and a `/health` endpoint.
- **Consequences**: Zero unnecessary framework churn (no unrequested NestJS/PostgreSQL rewrite), full end-to-end TypeScript safety, deterministic integration testing without mutating `server/db.json`, and clean Dockerization.

## ADR-003: Use `POST /items/:id/done` for the Custom `S1` Completion Action
- **Status**: Accepted
- **Context**: Task `S1` asks for a custom endpoint to mark a single todo item as done and set `finishedAt` to the current timestamp, leaving HTTP method and path design to the author.
- **Decision**: Implement `POST /items/:id/done` following custom state-transition action semantics (Google AIP-136), since the request carries no patch payload and performs a server-computed side effect (`finishedAt: Date.now()`). Returns `200 OK` with the updated `TodoItem`, `400 Bad Request` on non-integer IDs, and `404 Not Found` when the item does not exist.
- **Consequences**: Clear separation between generic partial updates (`PATCH /items/:id`) and the server-timestamped completion action (`POST /items/:id/done`), explicitly documented in `api/openapi.yaml` and verified by Bruno CLI tests.

## ADR-004: Client Architecture with TanStack Query, Zod, and CSS Modules
- **Status**: Accepted
- **Context**: The client must preserve all starter component prop APIs, avoid UI component libraries and Tailwind CSS, and cleanly separate data fetching/state from pure presentational components (`client/README.md`).
- **Decision**: Layer `client/src/` into pure `domain/` (types, Zod schemas, `F7` sorting, `F8` counting), `api/` (typed `fetch` client with Zod boundary parsing), `hooks/` (TanStack Query queries/mutations with cache invalidation and clean loading/error states), and `components/` (pure CSS Modules UI components + `F9` `Button`). Preserve the repository `.prettierrc` (`tabWidth: 4`, `semi: true`, `printWidth: 120`) to keep diffs minimal and consistent with starter files.
- **Consequences**: Fast, testable domain logic decoupled from React, resilient server-state management with automatic cache synchronization, and strict adherence to all UI restrictions.

## ADR-005: Scoped Transitive `pnpm.overrides` for High/Critical CVE Remediation
- **Status**: Accepted
- **Context**: The starter lockfile contained 43 high and 3 critical advisories across transitive dependencies under `json-server@0.17.4` (Express 4 ecosystem), Storybook 9.0.x, Vite 6.3.x, and ESLint, while our supply-chain policy requires `pnpm audit --audit-level=high` to pass with zero high/critical findings and exact dependency pinning.
- **Decision**: Upgrade direct devDependencies safely within their existing major versions (`storybook 9.1.21`, `vite 6.4.6`, `eslint 9.39.5`, `@typescript-eslint/* 8.74.0`), keep `json-server@0.17.4` intact per `ADR-002`, and apply scoped version-range `pnpm.overrides` in root `package.json` (`body-parser`, `brace-expansion`, `browserslist`, `compression`, `cross-spawn`, `flatted`, `glob`, `lodash`, `minimatch`, `nanoid`, `path-to-regexp`, `picomatch`, `postcss`, `proxy-addr`, `rollup`, `source-map-js`, `ws` widened to `<8.23.0 -> 8.23.1` for `GHSA-37g9-w4hg-h9qr`, plus `@faker-js/faker@<=10.4.0 -> 10.6.0` added in Task 03 to remediate `GHSA-qxc2-j82w-r537` under `@usebruno/cli`).
- **Consequences**: `pnpm audit --audit-level=high` passes with 0 high and 0 critical vulnerabilities without breaking starter packages or replacing `json-server`. Any future direct upgrade should re-check whether overrides can be removed.

## ADR-006: Retain File-Backed `db.json` Over PostgreSQL
- **Status**: Accepted
- **Context**: A relational database such as PostgreSQL is standard in production services, raising the question of whether to replace `server/db.json` with PostgreSQL and migrations for this assignment.
- **Decision**: Retain `server/db.json` via `json-server` as the default local store (overridable via `DB_PATH` for isolated automated tests and Docker named volumes) rather than introducing PostgreSQL, an ORM, or schema migrations.
- **Consequences**: Preserves strict fidelity to `server/README.md`, guarantees zero-friction local startup (`pnpm dev` with no local database installation or port conflicts), avoids over-engineering a 5-field todo schema inside the 6-hour assignment budget, and keeps the persistence layer isolated behind `createServer()`, Zod boundary schemas, OpenAPI 3.1, and Bruno contract tests so a production database swap would not affect the client or HTTP contract.
