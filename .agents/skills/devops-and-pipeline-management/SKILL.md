---
name: devops-and-pipeline-management
description: >-
  Enforces container security hardening, Docker Compose orchestration, Makefile automation,
  OpenAPI 3.1 and Bruno contract validation, and GitHub Actions CI pipeline standards for this
  repository. Activate whenever authoring or modifying Dockerfiles, compose.yaml, .dockerignore,
  Makefile, api/openapi.yaml, api/bruno/, or .github/workflows/.
---

# DevOps, Containers & Pipeline Management

Ensure the application builds, tests, validates contracts, and runs reproducibly across local development, Docker containers, and GitHub Actions CI with zero host-specific assumptions.

## 1. Multi-Stage Dockerfiles & Hardening
1. **BuildKit & Layer Hygiene**:
   - Start every Dockerfile with `# syntax=docker/dockerfile:1.7`.
   - Pin active Node LTS base images (`node:22-alpine` or `node:22-slim` / `node:24-slim` matched across CI and Docker; align with `packageManager: pnpm@10.12.1` via `corepack enable`).
   - Separate `deps` / `builder` stages from minimal `prod` runtime stages.
2. **Production Runtime Hardening**:
   - **Server (`server/Dockerfile`)**: Multi-stage TypeScript build (`pnpm build`), prune devDependencies, run compiled JS as non-root `USER node`, expose port `3000`, and define a `HEALTHCHECK` against `http://127.0.0.1:3000/health` (using Node's built-in `fetch`, requiring zero `curl`).
   - **Client (`client/Dockerfile`)**: Multi-stage Vite production build served by `nginxinc/nginx-unprivileged:1.27-alpine` listening on unprivileged port `8080`, proxying `/api/` (or `/items` and `/health`) to `server:3000`, with SPA fallback and security headers.
   - Never run production containers as `root`.
3. **Strict `.dockerignore`**:
   - Exclude `.git`, `.personal`, `.agents`, `.plans`, `AGENTS.md`, `CLAUDE.md`, `**/AGENTS.md`, `**/node_modules`, `**/dist`, `client/storybook-static`, `playwright-report`, `test-results`, `.env*`, and `*.log` so internal agent files and local secrets never enter Docker build contexts or final image layers.

## 2. Docker Compose (`compose.yaml`)
- Use the modern Compose Specification (omit the deprecated `version:` top-level key).
- Bind all published host ports strictly to loopback (`127.0.0.1:8080:8080`, `127.0.0.1:3000:3000`) so local containers are never exposed on LAN/public Wi-Fi.
- Mirror production security constraints in `compose.yaml`:
  - `cap_drop: [ALL]`
  - `security_opt: ["no-new-privileges:true"]`
  - `read_only: true` with explicit `tmpfs` (for nginx cache/pid and `/tmp`) and writable data volume/bind for `db.json` on `server` so mutations persist cleanly.
  - Explicit `healthcheck` and `depends_on: { server: { condition: service_healthy } }`.

## 3. API Contract Validation (OpenAPI 3.1 + Bruno)
1. **OpenAPI 3.1 (`api/openapi.yaml`)**:
   - Document every endpoint (`/health`, `/items`, `/items/{id}`, `/items/{id}/done`), request/response schemas (`TodoItem`, `CreateTodoRequest`, `UpdateTodoRequest`, `ErrorResponse`), and status codes (`200`, `201`, `400`, `404`).
   - Validate in CI with `@redocly/cli lint api/openapi.yaml` (zero errors).
2. **Bruno Collection (`api/bruno/`)**:
   - Maintain a clean, version-controlled Bruno collection (`bruno.json`, environment config, and `.bru` request specs with declarative `assert` and/or `tests` blocks covering health, list, create, update, `S1` mark-done with `finishedAt` verification, delete, and `404` negative check).
   - Execute headlessly in CI via `@usebruno/cli` (`bru run`) against a disposable temporary server instance so `server/db.json` is never polluted during automated runs.

## 4. GitHub Actions CI Pipeline (`.github/workflows/ci.yml`)
Design fast, deterministic, least-privilege CI jobs triggered on `push` and `pull_request`:
- Explicit top-level `permissions: { contents: read }`.
- Enable pnpm store caching (`actions/setup-node` + `pnpm/action-setup`).
- Split verification into clear, parallelizable jobs with fast failure feedback:
  1. `quality`: ESLint, Prettier check, TypeScript typecheck (`client` + `server`), and OpenAPI lint (`@redocly/cli`).
  2. `unit-and-contracts`: Server Vitest + Supertest integration tests, Client Vitest + RTL tests, and headless Bruno CLI collection run against an ephemeral server.
  3. `build-and-storybook`: Client production build, Server TypeScript build, and Storybook static build.
  4. `e2e-and-a11y`: Playwright E2E + `@axe-core/playwright` accessibility suite against running client + server.
  5. `docker-verify`: Build both `client` and `server` production Docker images, verify no `.agents`/`.plans`/`.personal`/`AGENTS.md` files leaked into final layers, and run a Compose smoke check against `/health` and the client entrypoint.

## 5. Canonical `Makefile`
Expose thin, self-documenting targets (`make help`, `make check`, `make test`, `make contracts`, `make e2e`, `make up`, `make down`, `make docker-verify`) so reviewers and agents run the exact same commands locally and in CI.
