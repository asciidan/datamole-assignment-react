# React / TypeScript Todo Application - Agent Engineering Contract

Full-stack TypeScript Todo application built with a strict, self-contained agentic engineering workflow: React 19 + Vite + CSS Modules client, TypeScript-wrapped `json-server` API with OpenAPI 3.1 and Bruno contract validation, Storybook CSF3, Playwright E2E + accessibility verification, and hardened Docker/CI pipelines.

## 1. Repository Map
- `client/`: React 19 + TypeScript 5.8 + Vite 6 + CSS Modules + TanStack Query + Zod + Storybook 9 + Vitest/RTL.
- `server/`: Strict TypeScript wrapper over `json-server` backed by `db.json`, Zod boundary validation, custom `S1` endpoint (`POST /items/:id/done`), `/health`, and Swagger UI at `/docs`.
- `api/`: OpenAPI 3.1 contract (`api/openapi.yaml`) and Bruno collection (`api/bruno/`) executed headlessly via `@usebruno/cli`.
- `e2e/`: Playwright end-to-end and `@axe-core/playwright` accessibility test suite.
- `.agents/skills/`: 100% self-contained repository-local engineering skills (zero external/host skill dependencies).
- `.plans/`: Lightweight 1-day execution roadmap (`00-roadmap.md`), append-only ADRs (`decisions.md`), and atomic task specs (`tasks/01..09-*.md`).
- `docs/`: Architecture and agentic development process documentation (`docs/AGENTIC_PROCESS.md`).

## 2. Non-Negotiable Assignment & Engineering Invariants
- **Strict Prop-API Freeze**: NEVER modify the public props interface of any starter UI component in `client/src/components/` (`Container`, `Layout`, `Header`, `List`, `ListItem`, `Footer`, `Checkbox`, `Form`, `Input`). See `client/AGENTS.md` for the frozen prop signatures.
- **UI Restrictions**: NEVER install or use a UI component library (e.g. Material UI, Chakra UI, Ant Design) and NEVER install or use Tailwind CSS. Use CSS Modules and the provided Radix primitives/icons/colors only.
- **Server Scope Fidelity**: Keep `json-server` and `server/db.json` as the persistence/router engine. Wrap it cleanly in TypeScript with Zod boundary validation; do not replace it with an unrelated backend framework or database.
- **Canonical `S1` Field (`ADR-001`, `ADR-003`)**: `POST /items/:id/done` sets `isDone: true` and `finishedAt: Date.now()` and returns the updated item (`200 OK`, `404` if missing, `400` if ID is invalid). Unchecking an item via `PATCH /items/:id` sets `isDone: false` and clears `finishedAt: null`.
- **Clean Code & Layering (`clean-code-and-architecture`)**: Validate untrusted inputs once at outer boundaries with Zod (`Parse, Don't Validate`). Trust internal types, ban silent fallbacks and narrator comments, use early returns (`max nesting <= 2`), extract types/contracts into dedicated files, and keep source files `<= 200` lines (`300` hard split).
- **Formatting & Style**: Enforce `.editorconfig` and `.prettierrc` (`tabWidth: 4`, `semi: true`, `printWidth: 120`, `trailingComma: "es5"`, LF trailing newlines) plus mechanical ESLint gates (`max-depth: 2`, `max-lines: 300`, `no-nested-ternary`, `no-else-return`).
- **Node.js & pnpm Supply-Chain Security (`dependency-maintenance-and-security`)**: Pin current active Node.js LTS (`26.14.0` in `.nvmrc`, `engines.node`, Docker `node:26`, and CI) and `pnpm@12.25.1` (`packageManager` and Docker builder stages), enforce `.npmrc` (`ignore-scripts=true`, `save-exact=true`), install with `--frozen-lockfile --ignore-scripts`, pin exact versions for all new/updated dependencies, fail CI on `high`/`critical` vulnerabilities (`pnpm audit --audit-level=high`), and run lightweight production license monitoring (`pnpm audit:licenses` via `scripts/audit-licenses.mjs`, blocking strong copyleft/unknown runtime licenses while keeping dev/build tools unrestricted).
- **Documentation & Fork Attribution Policy**: Move the original assignment brief to `docs/ASSIGNMENT.md` and replace root `README.md` with a concise, plain-English reviewer guide (Task 09) stating tested environments honestly (local macOS + Colima, plus Linux GitHub Actions CI) and noting that this is an interview-assignment fork with original starter copyright remaining with upstream (do not add a conflicting `LICENSE` file).
- **Container & Pipeline Hardening (`devops-and-pipeline-management`)**: Bind local Docker ports strictly to `127.0.0.1`, enforce non-root `USER`, `read_only: true` where compatible, `cap_drop: [ALL]`, explicit `HEALTHCHECK`, strict `.dockerignore` excluding `.agents/`, `.plans/`, `AGENTS.md`, `CLAUDE.md`, and `.personal/`, and free-tier budget-efficient GitHub Actions CI (`concurrency` cancel-in-progress, caching, concise logs).
- **Anti-AI-Slop Prose & Character Policy**: Never use emojis, em dashes (`U+2014`), decorative smart quotes, ampersand-paired cliché headings (`X & Y` such as "Architecture & Documentation", "Scope & Attribution", or "Contracts & Verification" -- use short single-topic headings), repetitive bold-lead colon bullet walls (`- **Term (path/)**: ...`), inflated summary openings, or generic AI-buzzword prose (e.g. "delve", "tapestry", "seamless", "robust", "cutting-edge", "elevate", "game-changer") in code, comments, UI copy, `.plans/`, documentation, or commit messages. Write plain, concrete engineering English.
- **Repository Self-Containment**: Never reference local workstation paths, external private repositories, or host-global skills anywhere in this repository.

## 3. Canonical Workspace Commands
*(Root scripts and `Makefile` targets are bootstrapped in Task 01 and Task 08.)*
- Install dependencies: `pnpm install --frozen-lockfile --ignore-scripts`
- Audit dependencies (fails on high/critical): `pnpm audit --audit-level=high`
- Audit production runtime licenses: `pnpm audit:licenses`
- Run full verification gate: `make check` (or `pnpm check`)
- Run lint + typecheck + unit/integration tests: `pnpm lint && pnpm typecheck && pnpm test`
- Validate OpenAPI + Bruno collection: `pnpm test:contracts`
- Build client + server + Storybook: `pnpm build && pnpm build:storybook`
- Run Playwright E2E + axe-core a11y suite: `pnpm test:e2e`
- Boot containerized stack (`127.0.0.1` loopback): `make up` / tear down: `make down`

## 4. Repository-Local Skills (`.agents/skills/`)
Always read the applicable skill `SKILL.md` before designing, coding, reviewing, or modifying pipelines:
- `.agents/skills/clean-code-and-architecture/SKILL.md`: Clean code, Parse-Don't-Validate, early returns, file size limits, pragmatic layered architecture.
- `.agents/skills/overseer-and-developer-workflow/SKILL.md`: Architect/Overseer review & gate auditing vs. scoped Developer task execution, doc-sync, and Git workflow.
- `.agents/skills/manual-human-signoff/SKILL.md`: Agent-agnostic Manual Human Sign-Off gate (prerequisites, task-traceable checklist, defect-to-Developer remediation loop).
- `.agents/skills/multi-agent-code-review/SKILL.md`: Overseer-led non-overlapping multi-agent code review with verification re-review pass and Blockers / Suggestions / Nitpicks synthesis.
- `.agents/skills/devops-and-pipeline-management/SKILL.md`: Multi-stage Docker hardening, Compose profiles, free-tier efficient GitHub Actions CI, OpenAPI + Bruno contract gates.
- `.agents/skills/dependency-maintenance-and-security/SKILL.md`: Node.js 26 LTS pinning, pnpm `ignore-scripts` and exact version pinning, high/critical CVE audit gate, safe update workflow.
- `.agents/skills/ui-craft-and-accessibility/SKILL.md`: CSS Modules styling, anti-AI-slop visual rules, prop-API preservation, WCAG 2.1 AA / keyboard accessibility, Storybook CSF3.

## 5. Development Execution Protocol (`.plans/` & Git)
1. **Plan First**: Before writing code, read `.plans/00-roadmap.md`, `.plans/decisions.md`, the active task spec in `.plans/tasks/`, and the target service's `AGENTS.md`.
2. **Task Lifecycle**: Set task YAML frontmatter `status: in-progress` when starting. Run every verification gate in the task spec headlessly before marking `status: done`, syncing `.plans/00-roadmap.md`, and appending the task's real timestamps, duration, agent actions, and audit outcome to `docs/AGENTIC_PROCESS.md`.
3. **Overseer / Developer Split**: Follow `.agents/skills/overseer-and-developer-workflow/SKILL.md`. Keep scope tight to the active task; record any approved architectural change as a new append-only `ADR-NNN` in `.plans/decisions.md`.
4. **Atomic Git Commits**:
   - Commit frequently in small, focused, verifiable increments.
   - Use strictly single-line Conventional Commits with **zero** commit body or trailers.
   - Include the assignment task ID in every commit that solves (fully or partly) an assignment task, e.g.:
     - `fix(client): B1 fix list content alignment`
     - `feat(server): S1 add POST /items/:id/done endpoint`
     - `docs(plans): add task roadmap and ADRs`
   - In a team setting, changes land through scoped feature branches and Pull/Merge Requests with required CI gates; for this solo assignment handoff, atomic commits are pushed directly on `main` after passing local and CI verification gates.

## 6. Progressive Disclosure Routing Table
Load only the files needed for your current task:

| Trigger / Question | Read This File |
| :--- | :--- |
| Assignment tasks, restrictions, and grading criteria | `docs/ASSIGNMENT.md`, `client/README.md`, `server/README.md` |
| Task sequence, status, and dependencies | `.plans/00-roadmap.md` |
| Locked architectural decisions (ADRs) | `.plans/decisions.md` |
| Client component contracts, state, CSS Modules, a11y | `client/AGENTS.md`, `.agents/skills/ui-craft-and-accessibility/SKILL.md` |
| Server routes, Zod schemas, OpenAPI, Bruno contracts | `server/AGENTS.md`, `api/openapi.yaml` |
| Docker, Compose, Makefile, GitHub Actions CI | `.agents/skills/devops-and-pipeline-management/SKILL.md` |
| Node.js/pnpm security, version pinning, dependency updates | `.agents/skills/dependency-maintenance-and-security/SKILL.md` |
| Multi-agent review, handoffs, and commit hygiene | `.agents/skills/overseer-and-developer-workflow/SKILL.md`, `.agents/skills/multi-agent-code-review/SKILL.md` |
| Manual human sign-off checklists and defect loop | `.agents/skills/manual-human-signoff/SKILL.md` |
| Agentic workflow narrative for interview review | `docs/AGENTIC_PROCESS.md` |
