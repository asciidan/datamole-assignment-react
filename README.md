# Todo Application

React and TypeScript Todo application completed for the Datamole technical assignment. It covers `B1`, `B2`, `F1` through `F9`, `UI1` through `UI3`, `SB1` through `SB3`, and `S1`. All starter component prop interfaces are preserved, and no UI component libraries or Tailwind CSS are used.

## Setup

Install Node.js `26.14.0` (see `.nvmrc`) and `pnpm@12.25.1` (pinned in `package.json`), then install dependencies with lifecycle scripts disabled:

```bash
pnpm install --frozen-lockfile --ignore-scripts
```

## Running locally

Start both the Vite client and the TypeScript `json-server` backend:

```bash
pnpm dev
```

- Client dev server: `http://localhost:5173` (proxies `/items`, `/health`, and `/docs` to the API)
- API server: `http://127.0.0.1:3000` (Swagger UI at `http://127.0.0.1:3000/docs/`)

Run Storybook for the client components:

```bash
pnpm --filter @datamole/react-assignment-client dev:storybook
```

## Docker

Build and start the containerized stack on loopback ports (`127.0.0.1`):

```bash
make up
```

- Client (unprivileged nginx): `http://127.0.0.1:8080`
- Swagger UI (proxied): `http://127.0.0.1:8080/docs/`
- API server (non-root Node): `http://127.0.0.1:3000`

Stop and remove the containers:

```bash
make down
```

## Checks

Automated test scripts run against temporary copies of `server/db.json` so tracked seed data stays unchanged.

| Command | What it runs |
| :--- | :--- |
| `make check` | ESLint, OpenAPI lint, Prettier check, TypeScript typecheck, client and server Vitest suites, CVE and license audits, and Bruno CLI contracts |
| `make test` | Client (Vitest and React Testing Library) and server (Vitest and Supertest) tests |
| `make contracts` | OpenAPI 3.1 validation via `@redocly/cli` and the 9-request headless Bruno collection |
| `make audit` | `pnpm audit --audit-level=high` and production runtime license check (`scripts/audit-licenses.mjs`) |
| `make build` | Production server (`tsc`) and client (`tsc && vite build`) builds |
| `make storybook` | Static Storybook build into `client/storybook-static` |
| `make e2e` | Playwright Chromium E2E and `@axe-core/playwright` WCAG 2.1 AA checks (install browser once via `pnpm exec playwright install chromium`) |
| `make docker-verify` | Production Docker image builds, excluded-file layer scan, loopback binding check, and live Compose smoke test |

## Project layout

- `client/`: React 19, TypeScript 5.8, Vite 6, CSS Modules, Radix primitives/icons/colors, TanStack Query, Zod boundary schemas, Vitest, and Storybook 9.
- `server/`: TypeScript wrapper around `json-server` backed by `server/db.json`, Zod validation, `POST /items/:id/done` (`S1`), `GET /health`, Swagger UI at `/docs/`, and Supertest tests.
- `api/openapi.yaml` and `api/bruno/`: OpenAPI 3.1 contract and headless Bruno test collection.
- `e2e/`: Playwright end-to-end and axe-core accessibility suite.
- `docs/ASSIGNMENT.md`: Original assignment brief with completed task checkboxes.
- `docs/AGENTIC_PROCESS.md`: Notes on how this repo was planned, executed, and verified with agents, including the time log.
- `.plans/decisions.md`: Architecture Decision Records (`ADR-001` through `ADR-006`).
- `.plans/00-roadmap.md` and `.plans/tasks/`: Task breakdown and completion status.

## Time spent

Active engineering time against the 6-hour assignment budget is logged per task in [`docs/AGENTIC_PROCESS.md`](docs/AGENTIC_PROCESS.md#3-live-time-tracking-log-6-hour-assignment-budget).

## Tested environments

- Local macOS (Apple Silicon) with Node.js `26.14.0`, `pnpm@12.25.1`, and Colima Docker runtime.
- Linux (`ubuntu-latest`) in GitHub Actions (`.github/workflows/ci.yml`), running security and license audits, lint, typecheck, unit and integration tests, API contracts, production builds, Storybook build, Playwright E2E and axe-core checks, and Docker verification.

## Attribution

This repository is an interview-assignment fork of `datamole-ai/assignments-react`. Copyright for the original starter code remains with upstream, and no conflicting root `LICENSE` file has been added.
