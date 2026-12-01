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
   - Pin the current active Node.js LTS base image matching `.nvmrc` (`node:26-alpine` or `node:26-slim`) and install exact `pnpm@12.25.1` (`npm install --global --ignore-scripts pnpm@12.25.1`).
   - Always pass `--frozen-lockfile --ignore-scripts` on `pnpm install` inside Docker builds.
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
Design fast, deterministic, least-privilege, **free-tier budget-conscious** CI jobs triggered on `push` and `pull_request`:
- Explicit top-level `permissions: { contents: read }`.
- Enable `concurrency` (`group: ci-${{ github.ref }}`, `cancel-in-progress: true`) so rapid follow-up pushes immediately cancel superseded runs and save free-tier runner minutes.
- Read Node version from `.nvmrc` (`node-version-file: .nvmrc`) and always install with `pnpm install --frozen-lockfile --ignore-scripts`.
- **Effective Caching**:
  - Cache the pnpm store via `actions/setup-node` (`cache: pnpm`).
  - Cache Playwright Chromium binaries keyed on `pnpm-lock.yaml` hash (install Chromium only, never Firefox/WebKit).
  - Use Docker BuildKit GitHub Actions cache (`cache-from: type=gha`, `cache-to: type=gha,mode=max`) for image builds.
- **Short, Low-Noise Outputs**:
  - Suppress download progress bars and update banners (`CI=true`, `NO_UPDATE_NOTIFIER=1`, `pnpm --silent` / concise Vitest reporters on pass), emitting full diagnostics only when a check fails.
- **Budget-Efficient Job Layout** (avoid paying redundant checkout + install overhead across tiny jobs):
  1. `security-audit`: Dedicated dependency security job running `pnpm audit --audit-level=high` (fails on any `high` or `critical` vulnerability) and `pnpm audit:licenses` (lightweight production runtime SPDX license allowlist check).
  2. `verify` (single cached install): Lint, Prettier check, TypeScript typecheck (`client` + `server`), OpenAPI lint (`@redocly/cli`), Server + Client Vitest suites, headless Bruno CLI contract run, Client + Server + Storybook builds.
  3. `e2e-and-a11y`: Playwright E2E + `@axe-core/playwright` accessibility suite (Chromium only) against running client + server.
  4. `docker-verify`: Build both `client` and `server` production Docker images with GHA layer caching, verify zero `.agents`/`.plans`/`.personal`/`AGENTS.md`/`CLAUDE.md` files leaked into final layers, and run a Compose smoke check against `/health` and the client entrypoint.

## 5. Canonical `Makefile`
Expose thin, self-documenting targets (`make help`, `make check`, `make test`, `make contracts`, `make e2e`, `make up`, `make down`, `make docker-verify`) so reviewers and agents run the exact same commands locally and in CI.
