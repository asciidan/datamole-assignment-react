---
id: task-01
title: Tooling, ESLint 9 Flat Config, and Vitest Baseline
status: todo
service: root
depends_on: []
assignment_ids: []
skills:
  - .agents/skills/clean-code-and-architecture/SKILL.md
  - .agents/skills/dependency-maintenance-and-security/SKILL.md
  - .agents/skills/overseer-and-developer-workflow/SKILL.md
---

# Task 01: Tooling, ESLint 9 Flat Config, and Vitest Baseline

## 1. Context & Goal
Establish a clean, deterministic monorepo quality baseline before writing application features: migrate the starter legacy `client/.eslintrc.cjs` to ESLint 9 flat config, add Vitest test runners to `client/` and `server/`, and wire canonical workspace scripts in root `package.json`.

## 2. Target Files & Boundaries
- Create / Modify: `package.json`, `client/package.json`, `client/eslint.config.mjs` (replacing `client/.eslintrc.cjs`), `client/vitest.config.ts`, `client/src/test/setup.ts`, `server/package.json`, `server/tsconfig.json`, `server/vitest.config.ts`.
- Do NOT touch: starter component prop APIs or `server/db.json` seed records.

## 3. Implementation Steps
1. Migrate `client/.eslintrc.cjs` to `client/eslint.config.mjs` compatible with ESLint 9 + `@typescript-eslint` v8 + `eslint-plugin-storybook` + `eslint-config-prettier`, and enable mechanical clean-code gates (`max-depth: ["error", 2]`, `max-lines: ["error", { max: 300, skipBlankLines: true, skipComments: true }]`, `no-nested-ternary: "error"`, `no-else-return: "error"`).
2. Add Vitest + Testing Library (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`) to `client/` and Vitest + Supertest (`vitest`, `supertest`, `@types/supertest`) to `server/` with exact pinned versions (zero `^`/`~`, honoring `.npmrc` `save-exact=true` and `ignore-scripts=true`).
3. Add `"engines": { "node": ">=26.14.0 <27" }` and canonical scripts to root `package.json` (`dev`, `build`, `build:storybook`, `lint`, `format:check`, `typecheck`, `test`, `audit:deps`, `check`).
4. Pin existing floating ranges cleanly where appropriate, run `pnpm install --ignore-scripts`, and verify baseline `pnpm lint`, `pnpm typecheck`, and `pnpm audit --audit-level=high`.

## 4. Mandatory Verification Gates
- [ ] `pnpm install` succeeds cleanly with updated `pnpm-lock.yaml`
- [ ] ESLint 9 runs cleanly via `pnpm --filter @datamole/react-assignment-client lint`
- [ ] Vitest runner boots cleanly in both `client` and `server` (`--passWithNoTests`)
- [ ] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
*(Pending execution.)*
