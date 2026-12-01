---
id: task-08
title: Hardened Dockerfiles, Compose Stack, Makefile, and GitHub Actions CI
status: done
service: devops
depends_on: [task-03, task-07]
assignment_ids: []
skills:
  - .agents/skills/devops-and-pipeline-management/SKILL.md
  - .agents/skills/dependency-maintenance-and-security/SKILL.md
---

# Task 08: Hardened Dockerfiles, Compose Stack, Makefile, and GitHub Actions CI

## 1. Context & Goal
Containerize both `server` and `client` with hardened multi-stage production Dockerfiles, root `compose.yaml` (loopback-only ports, non-root, `cap_drop: [ALL]`, healthchecks), strict `.dockerignore`, canonical `Makefile`, and a comprehensive GitHub Actions CI workflow (`.github/workflows/ci.yml`).

## 2. Target Files & Boundaries
- Create / Modify: `.dockerignore`, `server/Dockerfile`, `client/Dockerfile`, `client/nginx.conf`, `compose.yaml`, `Makefile`, `.github/workflows/ci.yml`.
- Do NOT leak `.personal/`, `.agents/`, `.plans/`, `AGENTS.md`, or `CLAUDE.md` into Docker images.

## 3. Implementation Steps
1. Create strict root `.dockerignore` excluding git metadata, `.personal/`, `.agents/`, `.plans/`, `AGENTS.md`, `CLAUDE.md`, build outputs, and node_modules.
2. Create `server/Dockerfile` (multi-stage `node:26-alpine` + `pnpm install --frozen-lockfile --ignore-scripts` build -> pruned non-root `USER node` runtime with built-in Node `fetch` `HEALTHCHECK` against `127.0.0.1:3000/health`).
3. Create `client/Dockerfile` + `client/nginx.conf` (multi-stage `node:26-alpine` Vite build -> `nginxinc/nginx-unprivileged` on port `8080` proxying `/items`, `/health`, and `/docs` to `server:3000` with SPA fallback and security headers).
4. Create root `compose.yaml` (`127.0.0.1:8080:8080` client, `127.0.0.1:3000:3000` server, `cap_drop: [ALL]`, `no-new-privileges:true`, `read_only: true` + `tmpfs`, healthy dependency ordering).
5. Create `Makefile` (`help`, `check`, `test`, `contracts`, `audit`, `e2e`, `up`, `down`, `docker-verify`) including a loopback host-port guard on `compose.yaml`, and free-tier budget-efficient `.github/workflows/ci.yml` (`concurrency` cancel-in-progress, `.nvmrc` Node 26, pnpm/BuildKit/Playwright caching, concise logs, dedicated `security-audit` job running `pnpm audit --audit-level=high` and `pnpm audit:licenses`, `verify`, `e2e-and-a11y`, and `docker-verify`).
6. Verify Docker production builds, image leak inspection (zero agent/personal files inside layers), live `compose` healthcheck + API/UI smoke test, and clean teardown.

## 4. Mandatory Verification Gates
- [x] `docker compose build` succeeds cleanly for both `server` and `client`
- [x] Image layer leak audit confirms zero `.agents/`, `.plans/`, `.personal/`, `AGENTS.md`, or `CLAUDE.md` files inside final images
- [x] `docker compose up -d` brings both services `healthy` on `127.0.0.1` and serves both client UI and `/health` + `/items`
- [x] `docker compose down --remove-orphans` tears down cleanly
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Completed on local macOS + Colima Docker (`27.4.0 linux/aarch64`).
- `node:26-alpine` (resolved to Node `v26.14.0`, matching `.nvmrc`) does not bundle `corepack` in Node 25+, so builder stages install exact `pnpm@10.12.1` via `npm install --global --ignore-scripts pnpm@10.12.1` and run `pnpm install --frozen-lockfile --ignore-scripts`.
- Added optional `SEED_DB_PATH` support in `server/src/schemas.ts` and `server/src/index.ts` so `server` seeds `/data/db.json` from `/app/seed/db.json` on first boot under `read_only: true` without needing a shell entrypoint.
- Verified with `make docker-verify`: loopback port check passed (2 published ports bound to `127.0.0.1`), non-root user checks passed (`todo-server:local` as `node`, `todo-client:local` as `nginx`), layer leak audit scanned 7,661 server entries and 2,216 client entries with zero forbidden files, live Compose smoke passed (`/health`, client HTML + security headers, `/items` returning 4 seeded items, `/docs/` Swagger UI), and clean teardown removed containers/volumes.
- Verified with `make check`: ESLint, OpenAPI lint, Prettier, TypeScript typecheck, Vitest (21 server + 56 client tests), `pnpm audit --audit-level=high` (0 high/critical), `pnpm audit:licenses` (141 production packages), and Bruno contracts (9/9 requests, 4/4 tests, 22/22 assertions) all passed. `server/db.json` remained untouched.
