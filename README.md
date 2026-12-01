# React / TypeScript Todo Application

Full-stack TypeScript Todo application built for the Datamole React / TypeScript technical assignment. Every required and optional task (`B1`, `B2`, `F1`-`F9`, `UI1`-`UI3`, `SB1`-`SB3`, `S1`) is implemented while preserving all starter component prop APIs and avoiding UI component libraries and Tailwind CSS.

## Stack Overview

- **Client (`client/`)**: React 19, TypeScript 5.8, Vite 6, CSS Modules + Radix primitives/icons/colors, TanStack Query, Zod boundary parsing, Vitest + React Testing Library, Storybook 9 (CSF3).
- **Server (`server/`)**: Strict TypeScript wrapper around `json-server` backed by `server/db.json`, Zod validation, custom `POST /items/:id/done` (`S1`) endpoint, `GET /health`, Swagger UI at `GET /docs/`, and Supertest integration tests.
- **Contracts & Verification (`api/`, `e2e/`, `scripts/`)**: OpenAPI 3.1 (`api/openapi.yaml`, validated with `@redocly/cli`), headless Bruno collection (`api/bruno/`, executed via `@usebruno/cli`), Playwright Chromium E2E + `@axe-core/playwright` WCAG 2.1 AA suite, hardened multi-stage Docker images + loopback Compose stack, and GitHub Actions CI.

## Quick Start

### Prerequisites

- Node.js `26.14.0` (pinned in `.nvmrc` and `engines.node`)
- `pnpm@10.12.1` (matching `packageManager` in `package.json`)
- Optional: Docker / Colima with Compose v2 for containerized runs

### Local Development

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

- Client dev server: `http://localhost:5173` (proxies `/items`, `/health`, and `/docs` to the API)
- API server: `http://127.0.0.1:3000` (Swagger UI at `http://127.0.0.1:3000/docs/`)
- Storybook dev server:

```bash
pnpm --filter @datamole/react-assignment-client dev:storybook
```

### Docker Compose (Hardened Local Stack)

```bash
make up
```

- Web UI (unprivileged nginx on loopback): `http://127.0.0.1:8080`
- Swagger UI (proxied): `http://127.0.0.1:8080/docs/`
- API server (non-root Node on loopback): `http://127.0.0.1:3000`
- Stop and remove containers:

```bash
make down
```

## Verification Commands

All verification scripts run headlessly against isolated temporary copies of `server/db.json` so tracked seed data is never mutated.

| Command | Scope |
| :--- | :--- |
| `make check` | ESLint, OpenAPI lint, Prettier check, TypeScript typecheck, Vitest suites, CVE/license audits, and Bruno CLI contracts |
| `make test` | Client (Vitest + RTL) and server (Vitest + Supertest) test suites |
| `make contracts` | OpenAPI 3.1 validation (`@redocly/cli`) + 9-request headless Bruno CLI run |
| `make audit` | `pnpm audit --audit-level=high` (0 high/critical) and production SPDX license audit (`scripts/audit-licenses.mjs`) |
| `make build` | Production server (`tsc`) and client (`tsc && vite build`) builds |
| `make storybook` | Static Storybook CSF3 build (`client/storybook-static`) |
| `make e2e` | Playwright Chromium E2E + `@axe-core/playwright` WCAG 2.1 AA suite (requires `pnpm exec playwright install chromium` once) |
| `make docker-verify` | Builds production images, scans image layers for excluded internal files, checks loopback bindings, and smoke-tests Compose |

## Architecture & Documentation

- **Original Assignment Brief & Checklist**: [`docs/ASSIGNMENT.md`](docs/ASSIGNMENT.md) (verbatim starter specification with completed task checkboxes)
- **Agentic Development Process & Time Log**: [`docs/AGENTIC_PROCESS.md`](docs/AGENTIC_PROCESS.md) (context engineering setup, Overseer/Developer workflow, delegation checkpoints, and live time log)
- **Roadmap & Task Traceability**: [`.plans/00-roadmap.md`](.plans/00-roadmap.md) and [`.plans/tasks/`](.plans/tasks/)
- **Architecture Decision Records**: [`.plans/decisions.md`](.plans/decisions.md) (`ADR-001` through `ADR-006`, including canonical `isDone` in `S1`, `POST /items/:id/done`, `json-server` fidelity, client layering, security overrides, and `db.json` retention)
- **API Contract & Bruno Collection**: [`api/openapi.yaml`](api/openapi.yaml) and [`api/bruno/`](api/bruno/)
- **Agent Governance Contracts**: [`AGENTS.md`](AGENTS.md), [`client/AGENTS.md`](client/AGENTS.md), [`server/AGENTS.md`](server/AGENTS.md), and [`.agents/skills/`](.agents/skills/)

## Time Spent

Active engineering time is tracked continuously per phase and task against the 6-hour assignment budget in the live table inside [`docs/AGENTIC_PROCESS.md`](docs/AGENTIC_PROCESS.md#3-live-time-tracking-log-6-hour-assignment-budget).

## Tested Environments

- **Local Development & Containers**: Verified on macOS (Apple Silicon) with Node.js `26.14.0`, `pnpm@10.12.1`, and Colima Docker runtime.
- **Continuous Integration**: Verified automatically on Linux (`ubuntu-latest`) via GitHub Actions (`.github/workflows/ci.yml`), running security/license audits, lint/typecheck/tests/contracts/builds, Playwright Chromium E2E + axe-core accessibility checks, and Docker BuildKit verification.
- Built with standard cross-platform Node.js, Vite, Docker, and pnpm tooling.

## Repository Scope & Attribution

This repository is a technical interview-assignment fork of `datamole-ai/assignments-react`. Original starter code copyright remains with upstream; no conflicting root `LICENSE` file has been added.
