# Development Roadmap

Single source of truth for execution sequencing, assignment task coverage, and verification status.

## Task Index

| # | File | Assignment IDs | Scope | Depends On | Status |
| :- | :--- | :--- | :--- | :--- | :--- |
| 01 | `tasks/01-tooling-and-lint-baseline.md` | - | Root scripts, ESLint 9 flat config, Vitest setup | none | `done` |
| 02 | `tasks/02-server-ts-s1-and-openapi.md` | `S1` | TS `json-server`, Zod, `POST /items/:id/done`, `/health`, OpenAPI 3.1 + `/docs` | `01` | `done` |
| 03 | `tasks/03-bruno-collection-and-api-tests.md` | `S1` | Bruno collection (`api/bruno/`), `@usebruno/cli` runner, Vitest + Supertest suite | `02` | `done` |
| 04 | `tasks/04-client-api-and-domain-layer.md` | `F2`, `F7`, `F8` | Pure domain schemas/sorting/counting, Zod API client, TanStack Query hooks | `02` | `done` |
| 05 | `tasks/05-client-button-and-layout-fixes.md` | `B1`, `B2`, `F1`, `F9`, `UI1` | `Button` component, `Layout`/`List`/`Footer` bugfixes, `Header` alignment | `01` | `done` |
| 06 | `tasks/06-client-crud-and-listitem-ui.md` | `F2`, `F3`, `F4`, `F5`, `F6`, `F7`, `F8`, `UI2`, `UI3` | Full `App` wiring, `Header`/`ListItem` `Form` toggles, `ListItem` fix + hover/focus actions | `04`, `05` | `done` |
| 07 | `tasks/07-storybook-stories-and-fixes.md` | `SB1`, `SB2`, `SB3` | `Layout`, `Button`, `ListItem` hover CSF3 stories + fix broken starter stories | `06` | `done` |
| 08 | `tasks/08-docker-compose-and-ci-pipeline.md` | - | Hardened Dockerfiles, `compose.yaml`, `.dockerignore`, `Makefile`, GitHub Actions CI | `03`, `07` | `done` |
| 08b | `tasks/08b-visual-polish-and-relative-units.md` | `B1`, `B2`, `F1`, `F3`, `F4`, `F9`, `UI1`-`UI3` | Restrained UX polish (auto-focus, symmetric hover actions, card framing, footer counters, done separator, `rem` units) | `08` | `done` |
| 09 | `tasks/09-e2e-a11y-and-final-docs.md` | All | Playwright E2E + `axe-core` a11y suite, `docs/AGENTIC_PROCESS.md`, final `README.md` sync | `08b` | `done` |

## Assignment Traceability Matrix

| Assignment ID | Covered In Task |
| :--- | :--- |
| `B1` (`List` content alignment) | Task 05 |
| `B2` (`Footer` bottom alignment in `Layout`) | Task 05 |
| `F1` (`Footer` default `0` counters + `doneItems` bugfix) | Task 05 |
| `F2` (Load todo items from server) | Task 04, Task 06 |
| `F3` (Add todo item via `Header` -> `Form`) | Task 06 |
| `F4` (Edit todo item label via `ListItem` -> `Form`) | Task 06 |
| `F5` (Toggle todo done/todo state) | Task 06 |
| `F6` (Delete todo item) | Task 06 |
| `F7` (Sort: incomplete first, then `createdAt` desc) | Task 04, Task 06 |
| `F8` (Count todo/done items in `Footer`) | Task 04, Task 06 |
| `F9` (Reusable `Button` component) | Task 05, Task 06 |
| `UI1` (`Header` add button right alignment) | Task 05 |
| `UI2` (`ListItem` actions right alignment) | Task 06 |
| `UI3` (`ListItem` actions visible on hover + focus-within) | Task 06 |
| `SB1` (`Layout` stories) | Task 07 |
| `SB2` (`Button` variant stories) | Task 07 |
| `SB3` (`ListItem` hover action visibility story) | Task 07 |
| `S1` (Custom mark-done endpoint + `finishedAt` + client usage) | Task 02, Task 03, Task 04, Task 06 |

## Status Legend
- `todo`: Not started
- `in-progress`: Active development
- `blocked`: Waiting on external input or architectural decision
- `done`: All task verification gates passed and synced
