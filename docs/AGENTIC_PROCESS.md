# Agentic Development Process and Time Log

This document records how AI coding agents are directed, constrained, audited, and timed throughout this assignment. It is updated continuously at each task checkpoint rather than written retroactively at the end.

## 1. Context Engineering Architecture
All agent governance lives inside this repository with zero dependency on host-local configuration or external private tooling:

- **`AGENTS.md` + `CLAUDE.md`**: Lean root engineering contract defining non-negotiable assignment restrictions (frozen starter prop APIs, zero UI component libraries, zero Tailwind CSS, `json-server` scope fidelity), clean-code standards, Node.js/pnpm supply-chain security rules, container/CI standards, commit hygiene, and a progressive-disclosure routing table.
- **Scoped Service Contracts (`client/AGENTS.md`, `server/AGENTS.md`)**: Keep each agent turn focused strictly on the target package's contracts, prop freeze list, API schemas, and local commands.
- **Repository-Local Skills (`.agents/skills/`)**: Seven self-contained `SKILL.md` playbooks loaded on demand:
  1. `clean-code-and-architecture`: Parse-Don't-Validate with Zod, early returns (`max nesting <= 2`), extracted types/schemas, `<= 200-300` line file ceilings, zero silent fallbacks or narrator comments, mechanical ESLint enforcement.
  2. `overseer-and-developer-workflow`: Role split between Architect/Overseer and Scoped Developer, ADR governance, independent audits, continuous process/time logging, and team PR/MR vs. solo assignment commit policy.
  3. `manual-human-signoff`: Agent-agnostic human verification gate with environment prerequisites, task-traceable checklists, and a structured defect-to-Developer remediation loop.
  4. `multi-agent-code-review`: Interactive scope planning, strictly non-overlapping reviewer partitioning, mandatory per-reviewer verification re-review pass, and Blockers / Suggestions / Nitpicks synthesis.
  5. `devops-and-pipeline-management`: Multi-stage non-root Dockerfiles, loopback `compose.yaml`, OpenAPI 3.1 + Bruno CLI validation, and free-tier budget-conscious GitHub Actions CI (`concurrency` cancel-in-progress, caching, concise logs).
  6. `dependency-maintenance-and-security`: Active Node.js 26 LTS pinning (`.nvmrc`, `engines.node`), defense-in-depth `.npmrc` (`ignore-scripts=true`, `save-exact=true`), high/critical CVE audit gate (`pnpm audit --audit-level=high`), lightweight production license audit (`pnpm audit:licenses`), and incremental update procedure.
  7. `ui-craft-and-accessibility`: CSS Modules + Radix primitives only, anti-AI-slop visual/prose rules, WCAG 2.1 AA / keyboard / `:focus-within` / `tabular-nums` / reflow compliance, and Storybook CSF3.
- **Lightweight Execution Plans (`.plans/`)**: `00-roadmap.md` (single source of truth + assignment ID traceability matrix), append-only `decisions.md` (`ADR-001`..`ADR-006`), and 10 atomic task specs (`tasks/01..09-*.md`, including `08b`).

## 2. Human-in-the-Loop and Overseer / Developer Operating Model
1. **Human Owner**: Approves architectural trade-offs, resolves specification ambiguities, reviews diffs at checkpoints, and directs scope/security standards before implementation begins.
2. **Architect / Overseer Agent**: Audits the starter codebase, drafts ADRs and task specs, spawns scoped Developer subagents one task at a time, independently verifies every diff and CLI gate before accepting closure, orchestrates multi-agent code reviews, updates this live process/time log, and pushes verified commits.
3. **Scoped Developer Subagents**: Execute one `.plans/tasks/NN-*.md` spec inside its declared file boundaries, run all headless verification gates, create small single-line Conventional Commits, and hand back structured results without pushing.
4. **Git Delivery Policy**: In team repositories, scoped branches merge via Pull/Merge Requests gated by required CI checks and review. For this solo assignment submission, atomic single-line Conventional Commits (tagged with assignment IDs such as `B1`, `F3`, `S1`) are pushed directly on `main` under the same automated gates.

## 3. Live Time Tracking Log (6-Hour Assignment Budget)

| Phase / Task | Window (CET) | Duration | Mode / Actors | Commits | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Phase 0: Audit & Architecture Alignment | 18:55 - 19:10 | 15 min | Human + Overseer | - | `done` |
| Phase 1A: Repo Hygiene, Contracts, Skills & Plans | 19:10 - 19:15 | 5 min | Human + Overseer | `38dc495`..`44c8407` | `done` |
| Phase 1B: Harness Hardening (Review, Anti-Slop, Security, CI Budget) | 19:23 - 19:33 | 10 min | Human + Overseer | `1f61c17`..`9a03f5c` | `done` |
| Task 01: Tooling, ESLint 9 Flat Config, Vitest & CVE Remediation | 19:33 - 19:45 | 12 min | `Task 01 Developer` -> Overseer Audit + Human Review | `93ed511`..`374b839` | `done` |
| Process Governance: Continuous Live Logging Setup | 19:45 - 19:49 | 4 min | Human + Overseer | `b4af569` | `done` |
| Governance Polish: Prod License Audit & README Plan | 19:55 - 19:59 | 4 min | Human + Overseer | `a45d731`..`7585a6f` | `done` |
| Task 02: TypeScript Server, `S1`, Zod & OpenAPI 3.1 | 20:00 - 20:07 | 7 min | `Task 02 Developer` -> Overseer Audit | `88193a5`..`df5265c` | `done` |
| Task 03: Supertest Integration Suite & Bruno CLI Contracts | 20:07 - 20:15 | 8 min | `Task 03 Developer` -> Overseer Audit | `5a01684`..`25c7062` | `done` |
| Task 04: Client Domain (`F7`, `F8`), Zod API & TanStack Query | 20:20 - 20:26 | 6 min | `Task 04 Developer` -> Overseer Audit | `d53b73f`..`5d130ba` | `done` |
| Task 05: `Button` (`F9`), `B1`/`B2`/`F1`/`UI1` & `Form` Styling | 20:26 - 20:31 | 5 min | `Task 05 Developer` -> Overseer Audit | `0dda90c`..`11fbf2a` | `done` |
| Task 06: Full CRUD (`F2`-`F8`, `S1`), `ListItem` (`UI2`/`UI3`) & `App` | 20:31 - 20:37 | 6 min | `Task 06 Developer` -> Overseer Audit | `bd36813`..`2eddabb` | `done` |
| Manual Human Sign-Off #1 + Remediation Loop | 20:38 - 21:05 | 14 min | Browser Verifier + Human + `Sign-Off #1 Remediation Developer` | `87f0632`..`9c5d541` | `done` |
| Task 07: Storybook CSF3 (`SB1`-`SB3`), Story Fixes & `ws` Advisory | 21:12 - 21:20 | 8 min | `Task 07 Developer` -> Overseer Audit + CVE Fix | `8070e8c`..`5660700` | `done` |
| Task 08: Hardened Dockerfiles, Compose, `Makefile` & Free-Tier CI | 21:20 - 21:27 | 7 min | `Task 08 Developer` -> Overseer Audit | `12443c4`..`a9c6b08` | `done` |
| Task 08b: Restrained Visual Polish, Auto-Focus & `rem` Units | 21:38 - 21:45 | 7 min | `Task 08b Developer` -> Overseer Audit | `4083e1c`..`3ef1ed7` | `done` |
| Task 09: Playwright E2E + `axe-core` WCAG AA & README Overhaul | 21:45 - 21:54 | 9 min | `Task 09 Developer` -> Overseer Audit | `f608046`..`8547d70` | `done` |
| Manual Human Sign-Off #2 Remediation (`pnpm 12`, UI & README) | 22:03 - 22:14 | 11 min | Human + `Sign-Off #2 Remediation Developer` -> Overseer Audit | `4d06dcc`..`531b3b1` | `done` |
| Sign-Off #2 Final Polish (`Layout` height, zero-flash delete) and Close | 22:19 - 22:25 | 6 min | Human + Overseer | `8accc07`..`9ad01fa` | `done` |

- **Total Active Engineering Time**: `144 min` (`2h 24m`) of the `360 min` (6-hour) assignment budget.

## 4. Live Agent Action, Delegation, and Checkpoint Log

### Phase 0: Starter Codebase Audit and Decision Gates (18:55 - 19:10)
- **Overseer Audit Findings**:
  - Identified planted bugs in starter code: `Footer.tsx` renders `Done: {todoItems}` instead of `doneItems` and lacks `0` defaults (`F1`); `ListItem.tsx` swaps `Pencil1Icon` / `TrashIcon` handlers and exports `LiteeItemProp` (referenced by `List.stories.tsx`); `ListItem.stories.tsx` passes `checked: true` instead of `isDone: true`; `List.stories.tsx` uses `StoryObj<typeof ListItem>` and omits React `key` props; `client/.eslintrc.cjs` uses legacy format with ESLint 9.
  - Surfaced specification discrepancy between `server/db.json` (`isDone`) and `README.md` `S1` (`done`).
- **Human Decisions Locked**:
  - `ADR-001`: Keep `isDone` canonical in `S1` (`isDone: true`, `finishedAt: Date.now()`) and clear `finishedAt: null` on uncheck.
  - `ADR-002`: Wrap `json-server` in strict TypeScript + Zod rather than replacing it with an unrelated backend framework, honoring assignment scope and timebox.
  - `ADR-003`: Use `POST /items/:id/done` (AIP-136 state-transition action semantics) with OpenAPI 3.1 (`/docs` Swagger UI + Redocly lint) and Bruno CLI contract tests.
  - `ADR-004`: Client architecture using TanStack Query + Zod + CSS Modules with frozen starter prop APIs and preserved `.prettierrc` (`tabWidth: 4`).

### Phase 1: Self-Contained AI Harness and Security Baseline (19:10 - 19:33)
- **Actions**:
  - Added `.personal/` to `.gitignore` (`38dc495`) before creating any other files.
  - Authored `AGENTS.md`, `CLAUDE.md`, `client/AGENTS.md`, `server/AGENTS.md` (`8d9aac6`), initial 4 repo-local skills (`18f6be8`), and `.plans/` roadmap + ADRs + 9 atomic task specs (`44c8407`).
  - Human review checkpoint triggered two targeted upgrades:
    1. Added `.editorconfig`, `multi-agent-code-review` skill (disjoint reviewer partitioning + verification re-review pass), mechanical ESLint clean-code rules (`max-depth: 2`, `max-lines: 300`, `no-nested-ternary`, `no-else-return`), and explicit anti-AI-slop prose/visual rules (`1f61c17`, `6f229d1`).
    2. Added `.nvmrc` (`26.14.0`), `.npmrc` (`ignore-scripts=true`, `save-exact=true`, verified empirically via `pnpm config list --location=project`), `dependency-maintenance-and-security` skill, high/critical CVE CI gate, and free-tier GitHub Actions budget rules (`1205ddb`, `9a03f5c`).
- **Audit Gate**: Automated self-containment and hygiene check passed across all 24 harness files (zero personal info, zero local host paths, zero em dashes/smart quotes, LF endings).

### Task 01: Tooling, ESLint 9 Flat Config, and Vitest Baseline (19:33 - 19:45)
- **Delegation**: Defined reusable `scoped-developer` subagent and dispatched `Task 01 Developer` against `.plans/tasks/01-tooling-and-lint-baseline.md`.
- **Developer Output**:
  - Migrated `client/.eslintrc.cjs` to `client/eslint.config.mjs` with ESLint 9 flat config and mechanical clean-code gates (`6b2a162`).
  - Configured Vitest + RTL (`client/`) and Vitest + Supertest + TypeScript (`server/`) (`99ff29e`).
  - Exact-pinned all dependencies across `client/package.json` and `server/package.json`, added `engines.node`, upgraded same-major dev packages (`vite 6.4.6`, `storybook 9.1.21`, `eslint 9.39.5`), and applied 19 scoped transitive `pnpm.overrides` (`93ed511`), reducing `pnpm audit --audit-level=high` from 43 high + 3 critical advisories to 0 high / 0 critical.
  - Preserved all starter component files and `server/db.json` untouched, documenting 4 pre-existing starter TypeScript errors for Tasks 05-07 (`b2e7d3a`).
- **Overseer Audit & Human Diff Review**:
  - Independently re-ran `pnpm audit --audit-level=high`, `pnpm lint`, and `pnpm test` (all exit 0) and inspected full Task 01 diffs with the human owner.
  - Recorded `ADR-005` for transitive security overrides and added server ESLint/Prettier enforcement into Task 02 (`374b839`), then pushed to `origin/main`.
- **Human Checkpoint Finding**: Caught that `docs/AGENTIC_PROCESS.md` was deferred to Task 09 instead of being maintained live. Bootstrapped continuous logging immediately and codified it into `AGENTS.md` and `overseer-and-developer-workflow/SKILL.md`.
- **Governance Polish (19:55 - 19:59)**: Added zero-dependency `scripts/audit-licenses.mjs` (`pnpm audit:licenses`, backed by `pnpm licenses list --prod --json`) to enforce a permissive SPDX allowlist on production runtime dependencies without restricting dev/build tools; codified the Task 09 `README.md` -> `docs/ASSIGNMENT.md` overhaul, tested-environment clarity (local macOS + Colima, Linux GitHub Actions CI), and non-conflicting fork attribution policy in `AGENTS.md` and Task 08/09 specs.

### Task 02: TypeScript Server, `S1` Endpoint, Zod Validation, and OpenAPI 3.1 (20:00 - 20:07)
- **Delegation**: Dispatched `Task 02 Developer` (`scoped-developer`) against `.plans/tasks/02-server-ts-s1-and-openapi.md`.
- **Developer Output**:
  - Added `server/eslint.config.mjs` (matching mechanical clean-code gates) and exact-pinned runtime/dev dependencies (`zod@4.6.7`, `swagger-ui-express@5.0.1`, `yaml@2.9.1`, root `@redocly/cli@2.86.0`) (`88193a5`).
  - Authored `api/openapi.yaml` (OpenAPI 3.1.0, intentionally omitting `info.license` per fork attribution policy) (`267d8e0`).
  - Migrated `server/server.js` into strict TypeScript (`server/src/types.ts`, `schemas.ts`, `app.ts`, `index.ts`) with injectable `createServer(options)`, `GET /health`, `GET /docs`, `POST /items/:id/done` (`S1` setting `isDone: true` + `finishedAt: Date.now()`), `PATCH /items/:id` clearing `finishedAt: null` on uncheck, and malformed-JSON `400` handling (`d432de9`, `df5265c`).
- **Overseer Audit**: Independently inspected all server modules and re-ran `lint`, `format:check`, `typecheck`, `build`, `lint:openapi`, `audit:deps` (0 high/critical), and `audit:licenses` (139 permissive production packages). All passed with zero errors.

### Task 03: Bruno Collection, Headless CLI Runner, and Server Integration Tests (20:07 - 20:15)
- **Delegation**: Dispatched `Task 03 Developer` (`scoped-developer`) against `.plans/tasks/03-bruno-collection-and-api-tests.md`.
- **Developer Output**:
  - Built 21 hermetic Vitest + Supertest integration tests in `server/src/__tests__/server.test.ts` covering CRUD, `S1`, `400`/`404` edge cases, `/health`, and `/docs` without mutating `server/db.json` (`5a01684`).
  - Added 9-request Bruno collection under `api/bruno/` (`bruno.json`, `environments/local.bru`, `01..09-*.bru`), exact-pinned `@usebruno/cli@4.4.0` (with scoped `@faker-js/faker` override resolving high advisory `GHSA-qxc2-j82w-r537`), and `scripts/run-bruno-tests.mjs` wired to `pnpm test:contracts` (`49e80f8`, `25c7062`).
- **Overseer Audit**: Independently re-ran Vitest (`21/21` passed in 435ms), `pnpm test:contracts` (`9/9` Bruno requests, `4/4` tests, `22/22` assertions passed in 560ms), `audit:deps`, `audit:licenses`, and confirmed `git diff server/db.json` is empty. Updated `ADR-005` with the `@faker-js/faker` override.

### Tasks 04, 05, and 06: Client Track (20:20 - 20:37)
- **Task 04 (`Task 04 Developer`, 20:20 - 20:26)**: Added exact-pinned `@tanstack/react-query@5.108.4` and `zod@4.6.7`, Vite dev proxy (`/items`, `/health`, `/docs`), pure `client/src/domain/` (`sortTodos` `F7`, `countTodos` `F8`, Zod schemas), `client/src/api/todoApi.ts` (`POST /items/:id/done` `S1`, zero silent fallbacks), `client/src/hooks/useTodos.ts`, and `QueryClientProvider` in `main.tsx` (`d53b73f`..`5d130ba`). Overseer verified `25/25` unit tests, zero domain framework leaks, `0` high/critical CVEs, and `141` permissive prod packages.
- **Task 05 (`Task 05 Developer`, 20:26 - 20:31)**: Built reusable `Button` (`F9`) with CSS Modules and Radix tokens (`grass`/`olive`/`red`), fixed `List` alignment (`B1`), anchored `Footer` to bottom of `Layout` (`B2`), fixed `Footer` `doneItems` typo and `0` defaults with `tabular-nums` (`F1`), aligned `Header` button right (`UI1`), and replaced raw `<button>` tags in `Header` and `Form` with `Button` plus `Escape` cancel (`0dda90c`..`11fbf2a`). Overseer verified `42/42` tests and zero starter prop API changes.
- **Task 06 (`Task 06 Developer`, 20:31 - 20:37)**: Added `Header` `F3` form toggle with focus restoration (`bd36813`), fixed swapped `ListItem` edit/delete handlers with `useId()` checkbox-label association, inline `Form` edit (`F4`), right-aligned hover + `:focus-within` actions (`UI2`, `UI3`) (`506c9a5`), and wired `App.tsx` end-to-end with `F2`, `F7`, `F8`, `S1`, loading/empty/retry/mutation-error states (`a654e90`, `2eddabb`). Overseer independently verified `77/77` workspace tests (`56` client + `21` server), `pnpm format:check` 100% green, zero raw `<button>` tags outside `Button.tsx`, and zero starter prop API mutations.

### Manual Human Sign-Off #1 and Remediation Loop (20:38 - 21:05)
- **Live Preview & Browser Verification**: Booted local API against an isolated temp DB copy (`/tmp/todo-preview-db.json`) and Vite dev server (`http://localhost:5173/`); ran browser verification across initial render, hover states, CRUD + reload persistence, and `/docs/` Swagger UI with 0 console/page errors.
- **Process Upgrade**: Added repo-local skill `.agents/skills/manual-human-signoff/SKILL.md` (`87f0632`) and upgraded `CLAUDE.md` to cross-platform `@AGENTS.md` import syntax (`023b2ad`).
- **Human Sign-Off #1 Findings & Remediation**:
  - Human verified all core CRUD, sort, hover, keyboard, and layout checks via native clickable checklist, and flagged verbose internal task/engine wording (`S1`, `json-server`) in the Swagger UI header of `api/openapi.yaml`.
  - Dispatched `Sign-Off #1 Remediation Developer` to polish `api/openapi.yaml` public descriptions (`e0ad97c`), re-verified `pnpm test:contracts` (9/9 Bruno requests, 22/22 assertions) and 21/21 server tests, restarted preview API, and obtained full human sign-off on re-check. Stopped preview servers and cleaned temp DB cleanly.

### Tasks 07, 08, 08b, and 09: Storybook, Docker, Visual Polish, and E2E (21:12 - 21:54)
- **ADR-006 (`8070e8c`)**: Recorded the deliberate architectural decision to retain `server/db.json` over PostgreSQL for strict assignment fidelity and zero-friction local setup.
- **Task 07 (`Task 07 Developer`, 21:12 - 21:20)**: Migrated all stories to `@storybook/react-vite` and `storybook/actions`, removed unused `@storybook/addon-actions`, fixed broken starter stories (`List.stories.tsx` keys/typing, `ListItem.stories.tsx` `isDone`), tightened `storybook/no-renderer-packages` to `error`, and added `SB1` (`Layout`), `SB2` (`Button` variants), and `SB3` (`ListItem` hover/focus showcase) (`e287fa0`..`91673d9`). Surfaced `GHSA-37g9-w4hg-h9qr` (`ws <8.23.0`) under `@usebruno/cli` without violating scope; Overseer widened the `ws` override in root `package.json` and updated `ADR-005` (`5660700`), bringing `pnpm check && pnpm build && pnpm build:storybook` to 100% green (`0` errors, `0` warnings, 23 Storybook stories built).
- **Task 08 (`Task 08 Developer`, 21:20 - 21:27)**: Built multi-stage `node:26-alpine` `server/Dockerfile` (`USER node`, built-in Node `fetch` `HEALTHCHECK`, `SEED_DB_PATH` initialization under `read_only: true`), `client/Dockerfile` (`nginxinc/nginx-unprivileged:1.27-alpine`, `USER nginx`, SPA + `/items`/`/health`/`/docs` proxy, security headers), loopback-only `compose.yaml` (`cap_drop: [ALL]`, `no-new-privileges:true`, `read_only: true`), strict `.dockerignore`, `scripts/verify-docker.mjs`, `Makefile`, and free-tier budget-conscious `.github/workflows/ci.yml` (`12443c4`..`a9c6b08`). Verified live on macOS + Colima (`make docker-verify`: 9,877 image entries scanned with 0 leaks, both containers `Healthy`, live HTTP smoke pass, clean teardown) and `make check` exit 0.
- **Task 08b (`Task 08b Developer`, 21:38 - 21:45)**: Codified relative CSS units (`rem`/`em`) in `client/AGENTS.md` and `ui-craft-and-accessibility/SKILL.md` (`4083e1c`). Applied five restrained UX/visual enhancements (auto-focused `Form` input with caret-at-end and quiet placeholder, symmetric `ListItem` ghost hover actions with delete-only red tint, `data-done` hairline divider before first completed item, `40rem`/`56vh` card framing on `--olive-2`, flat hairline `Footer` counters) and converted client CSS Modules to `rem` (`a6b62a4`..`e475215`). Verified `78/78` workspace tests, `make check`, `pnpm build`, `pnpm build:storybook`, and zero raw `px` layout/spacing values. GitHub Actions CI run on Linux passed on the first run.
- **Task 09 (`Task 09 Developer`, 21:45 - 21:54)**: Added exact-pinned `@playwright/test@1.65.2` and `@axe-core/playwright@4.14.1` (zero new overrides needed), `e2e/playwright.config.ts`, `scripts/run-e2e.mjs` (hermetic temp DB copy + `vite preview` proxy), 6 Playwright + WCAG 2.1 AA tests (`f608046`), cached Chromium `e2e-and-a11y` GitHub Actions job (`8846d5b`), moved the starter prompt verbatim to `docs/ASSIGNMENT.md` with all 18 checkboxes ticked, and replaced root `README.md` with a plain-English reviewer guide (`8bbc2df`, `4155448`). Overseer re-verified `make e2e` (`6/6` passed in `4.1s`, 0 axe violations), removed the Node 26 `corepack` note from `README.md`, and synced `AGENTS.md` routing to `docs/ASSIGNMENT.md`.

### Manual Human Sign-Off #2 Remediation (22:03 - 22:14)
- **Human Sign-Off #2 Findings**: Flagged pill-styled `Footer` counters as AI-generated looking, double gray/green focus border on `Input`, missing inline delete confirmation in `ListItem`, AI phrasing/ampersand headings in `README.md`, and outdated `pnpm@10.12.1` pinning vs. installed `pnpm@12.25.1`.
- **Remediation (`Sign-Off #2 Remediation Developer`)**:
  - Upgraded `packageManager` and Dockerfiles to `pnpm@12.25.1`, migrated `overrides` into `pnpm-workspace.yaml` with `minimumReleaseAge` intact, fixed `scripts/audit-licenses.mjs` for pnpm 12 `-r` workspace scoping with a zero-package fail-fast guard, and passed `--ignore-scripts` to `pnpm deploy` (`4d06dcc`, `52617da`).
  - Replaced `Footer` pills with plain-text `tabular-nums` counters separated by a hairline rule and unified `Input` focus into a single green border (`ddf42e9`).
  - Added inline delete confirmation in `ListItem` (preserving `LiteeItemProp`, auto-focused Cancel, `Escape` focus restore, updated unit + Playwright/axe-core tests) (`a1baa4e`).
  - Hardened anti-AI-slop writing rules in `AGENTS.md` and `clean-code-and-architecture/SKILL.md` (banning ampersand-paired cliché headings and bold-lead bullet walls) and rewrote `README.md` plainly (`f8e25f7`).
- **Verification**: `make check` (`79/79` unit/integration tests, 9/9 Bruno, 0 high/critical CVEs, 138 prod licenses), `pnpm build && pnpm build:storybook`, `make e2e` (`6/6` Chromium + axe-core), and `make docker-verify` all passed on `pnpm@12.25.1`.
- **Final Polish and Sign-Off #2 Passed (22:19 - 22:25)**: Tightened `Layout` `min-height` to `clamp(20rem, 38vh, 26rem)` to eliminate excess vertical gap on large monitors while keeping `Footer` anchored (`B2`, `8accc07`), and fixed a 1-frame delete-confirmation flash in `ListItem` paired with optimistic removal + error rollback in `useDeleteTodo` (`bafc609`, regression test added; `80/80` unit/integration tests, `6/6` Playwright E2E + axe-core, `9/9` Bruno). Human signed off on the live Docker stack, Storybook, and `README.md`; tore down preview containers cleanly (`9ad01fa`).

## 5. Planned Next Steps and Scope Trade-Offs

Four follow-up improvements were deliberately deferred to keep within the assignment timebox and personal AI subscription quota:

1. **Full-repository multi-agent code review**: The workflow skill in `.agents/skills/multi-agent-code-review/SKILL.md` (non-overlapping reviewer slices plus a mandatory verification re-review pass) was prepared for a final whole-repo pass, but we skipped executing it after hitting personal paid AI usage quota limits. Instead, verification relied on per-task Overseer diff audits, two human manual sign-off passes (catching both OpenAPI copy and UI/UX defects), and the full automated CI gate.
2. **Light DDD / Onion architecture on `server/` and matching agent context**: Per `ADR-002` and `ADR-006`, `server/src/` currently stays a thin TypeScript wrapper over `json-server` (`types.ts`, `schemas.ts`, `app.ts`, `index.ts`). If this backend grew beyond a take-home scope, the next step would be splitting `server/src/` into inward-pointing `domain/` (entities, value objects, domain errors), `application/` (use cases and repository/clock ports), and `infrastructure/` (`lowdb` or PostgreSQL adapters plus HTTP handlers), along with updating `server/AGENTS.md`, `clean-code-and-architecture/SKILL.md`, and ESLint import-boundary rules (`no-restricted-imports`) to enforce those layers mechanically.
3. **Incremental cross-major dependency upgrades**: Starter major versions (`json-server@0.17.4`, `vite@6`, `storybook@9`, `eslint@9`, `typescript@5.8`, `react@19.1`) were intentionally preserved to stay faithful to the assignment baseline and avoid cross-major breakage inside a 6-hour budget, while pinning exact versions and remediating all high/critical starter advisories via same-major patches and scoped `pnpm-workspace.yaml` `overrides` (`ADR-005`). A planned maintenance pass following `.agents/skills/dependency-maintenance-and-security/SKILL.md` would upgrade those direct packages across majors and retire the corresponding transitive overrides.
4. **Further security hardening**: Pin third-party GitHub Actions to full commit SHAs instead of major tags, add SAST (`CodeQL`) and container vulnerability / SBOM scanning (`Trivy`) to CI, configure automated exact-pinned dependency update PRs, and add strict `Content-Security-Policy`, explicit CORS allowlists, and rate limiting before any internet-facing deployment.
