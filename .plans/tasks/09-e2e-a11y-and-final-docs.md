---
id: task-09
title: Playwright E2E + Axe Accessibility Suite and Final Process Documentation
status: done
service: root
depends_on: [task-08]
assignment_ids: [B1, B2, F1, F2, F3, F4, F5, F6, F7, F8, F9, UI1, UI2, UI3, SB1, SB2, SB3, S1]
skills:
  - .agents/skills/ui-craft-and-accessibility/SKILL.md
  - .agents/skills/overseer-and-developer-workflow/SKILL.md
  - .agents/skills/devops-and-pipeline-management/SKILL.md
---

# Task 09: Playwright E2E + Axe Accessibility Suite and Final Process Documentation

## 1. Context & Goal
Add end-to-end Playwright + `@axe-core/playwright` verification covering every user flow, keyboard navigation, hover action visibility, and zero WCAG 2.1 AA violations; author `docs/AGENTIC_PROCESS.md` for the technical interview discussion; and synchronize `README.md` with setup, architecture, time spent, and verified task checkboxes.

## 2. Target Files & Boundaries
- Create / Modify: `e2e/playwright.config.ts`, `e2e/tests/todo.spec.ts`, `docs/AGENTIC_PROCESS.md`, `docs/ASSIGNMENT.md` (moved from starter `README.md` with completed checkboxes), `README.md` (concise reviewer-oriented guide), `package.json`, `.github/workflows/ci.yml` (wire E2E job).
- Do NOT include any personal details, local host paths, external private project references, or a conflicting root `LICENSE` file over forked starter code.

## 3. Implementation Steps
1. Configure Playwright + `@axe-core/playwright` with an ephemeral server DB copy so E2E tests never mutate `server/db.json`.
2. Write E2E specs verifying:
   - Initial load, `F7` sort order, and `F8` Footer counts
   - `F3` create todo item via Header button -> Form -> persisted reload
   - `F4` edit todo item label via ListItem edit -> Form -> persisted reload
   - `F5` + `S1` mark item done (verifying `POST /items/:id/done` network call and `finishedAt` timestamp) and uncheck back to todo
   - `F6` delete todo item -> updated Footer counts
   - `UI3` action buttons hidden at rest and revealed on hover and keyboard focus
   - `@axe-core/playwright` WCAG 2.1 AA scan with zero violations
3. Finalize `docs/AGENTIC_PROCESS.md` (maintained continuously at every task checkpoint): reconcile the final time log totals, multi-agent review findings, and final verification metrics for the technical interview.
4. Move the original assignment brief to `docs/ASSIGNMENT.md` (checking off every completed task `B1..B2`, `F1..F9`, `UI1..UI3`, `SB1..SB3`, `S1`), and replace root `README.md` with a concise, plain-English reviewer guide covering:
   - Quick start (local `pnpm`, Docker Compose, Storybook, OpenAPI `/docs`, Bruno CLI, `make check`)
   - Direct links to `docs/ASSIGNMENT.md`, `docs/AGENTIC_PROCESS.md` (and total time spent), `.plans/decisions.md`, `api/openapi.yaml`, and `api/bruno/`
   - Tested environments note (verified locally on macOS + Colima with Node 26 LTS and on Linux via GitHub Actions CI, designed for standard cross-platform execution)
   - Fork scope & attribution note (forked from `datamole-ai/assignments-react` for technical evaluation; original starter copyright remains with upstream; no conflicting root `LICENSE` added)
5. Run the full `make check` + `pnpm test:e2e` + `make docker-verify` sweep.

## 4. Mandatory Verification Gates
- [x] `pnpm check` (lint, format check, typecheck, unit/integration tests, OpenAPI + Bruno contracts, client/server/Storybook builds) exits `0`
- [x] `pnpm test:e2e` passes all E2E and `axe-core` WCAG 2.1 AA assertions with zero violations
- [x] `make docker-verify` passes cleanly
- [x] Self-containment & privacy grep confirms zero leaks of personal info, local paths, or external projects
- [x] `git status` is clean and `server/db.json` is unmodified
- [x] `.plans/00-roadmap.md` and all task specs marked `done`

## 5. Execution Notes & Hand-off Log
- Installed exact-pinned root devDependencies `@playwright/test@1.65.2` and `@axe-core/playwright@4.14.1` (0 high/critical CVEs via `pnpm audit:deps`, 141 permissive production packages via `pnpm audit:licenses`) and installed Chromium via `pnpm exec playwright install chromium`.
- Added `preview.proxy` in `client/vite.config.ts`, `e2e/playwright.config.ts`, hermetic `scripts/run-e2e.mjs` (copies `server/db.json` to OS temp dir, allocates two free loopback ports, always tears down processes and temp dir in `finally`), and 6 Playwright tests in `e2e/tests/todo.spec.ts` covering `F2`/`F7`/`F8`/`B1`/`B2`/`UI1`, full CRUD + `S1` `POST /items/:id/done` + uncheck `PATCH /items/:id` + reload persistence, `UI2`/`UI3` hover & keyboard `:focus-within` + `Escape` focus restoration, WCAG 2.1 AA `axe-core` scans (resting + open Header form), `360x740` responsive reflow, and `/docs/` Swagger UI proxy.
- Wired `test:e2e` in `package.json`, ignored `playwright-report` and `test-results` in `.gitignore`, and added cached Chromium `e2e-and-a11y` job to `.github/workflows/ci.yml`.
- Preserved verbatim starter assignment specification in `docs/ASSIGNMENT.md` with all 18 tasks checked (`B1`, `B2`, `F1`-`F9`, `UI1`-`UI3`, `SB1`-`SB3`, `S1`) and replaced root `README.md` with a plain-English reviewer guide.
- Verified `make check`, `pnpm build`, `pnpm build:storybook`, `make e2e` (`6/6` passed), `make docker-verify`, hygiene/leak scan, and untouched `server/db.json`.
