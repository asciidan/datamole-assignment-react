---
id: task-09
title: Playwright E2E + Axe Accessibility Suite and Final Process Documentation
status: todo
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
- Create / Modify: `e2e/playwright.config.ts`, `e2e/tests/todo.spec.ts`, `docs/AGENTIC_PROCESS.md`, `README.md`, `package.json`, `.github/workflows/ci.yml` (wire E2E job).
- Do NOT include any personal details, local host paths, or external private project references.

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
3. Author `docs/AGENTIC_PROCESS.md` clearly documenting:
   - Context engineering architecture (`AGENTS.md`, scoped contracts, repo-local skills, `.plans/`, ADRs)
   - Overseer + Developer workflow (and team PR/MR vs. solo assignment mode)
   - Quality and verification harness (Vitest, OpenAPI 3.1 + Redocly, Bruno CLI, Storybook, Playwright + axe-core, hardened Docker + CI)
   - Human-in-the-loop checkpoints, trade-offs, and actual time spent
4. Update `README.md` checkboxes for every completed task, add a concise Solution Overview section linking to `docs/AGENTIC_PROCESS.md`, `.plans/decisions.md`, `api/openapi.yaml`, and `api/bruno/`, and run the full `make check` + `pnpm test:e2e` + `make docker-verify` sweep.

## 4. Mandatory Verification Gates
- [ ] `pnpm check` (lint, format check, typecheck, unit/integration tests, OpenAPI + Bruno contracts, client/server/Storybook builds) exits `0`
- [ ] `pnpm test:e2e` passes all E2E and `axe-core` WCAG 2.1 AA assertions with zero violations
- [ ] `make docker-verify` passes cleanly
- [ ] Self-containment & privacy grep confirms zero leaks of personal info, local paths, or external projects
- [ ] `git status` is clean and `server/db.json` is unmodified
- [ ] `.plans/00-roadmap.md` and all task specs marked `done`

## 5. Execution Notes & Hand-off Log
*(Pending execution.)*
