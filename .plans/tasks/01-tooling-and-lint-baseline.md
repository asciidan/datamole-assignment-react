---
id: task-01
title: Tooling, ESLint 9 Flat Config, and Vitest Baseline
status: done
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
- [x] `pnpm install` succeeds cleanly with updated `pnpm-lock.yaml`
- [x] ESLint 9 runs cleanly via `pnpm --filter @datamole/react-assignment-client lint`
- [x] Vitest runner boots cleanly in both `client` and `server` (`--passWithNoTests`)
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Pinned all direct `dependencies` and `devDependencies` across `client/package.json` and `server/package.json` to exact versions (zero `^`/`~`).
- Updated Storybook 9.0.x -> `9.1.21`, Vite `6.3.5` -> `6.4.6`, ESLint `9.30.0` -> `9.39.5`, and `@typescript-eslint/*` -> `8.74.0`, and added scoped range `pnpm.overrides` in root `package.json` for vulnerable transitive packages (`body-parser`, `brace-expansion`, `browserslist`, `compression`, `cross-spawn`, `flatted`, `glob`, `lodash`, `minimatch`, `nanoid`, `path-to-regexp`, `picomatch`, `postcss`, `proxy-addr`, `rollup`, `source-map-js`, `ws`). Reduced `pnpm audit --audit-level=high` from 43 high + 3 critical advisories to 0 high / 0 critical (exit code 0).
- Migrated `client/.eslintrc.cjs` to `client/eslint.config.mjs` with `@eslint/js`, `@typescript-eslint/eslint-plugin` `flat/recommended`, `eslint-plugin-storybook` `flat/recommended`, `eslint-config-prettier`, and clean-code gates (`max-depth`, `max-lines`, `no-nested-ternary`, `no-else-return`). Set `storybook/no-renderer-packages` to `warn` on `**/*.stories.{ts,tsx}` until Task 07 migrates starter stories from `@storybook/react` to `@storybook/react-vite`.
- Created `client/vitest.config.ts`, `client/src/test/setup.ts`, `server/tsconfig.json`, and `server/vitest.config.ts`. Both `client` and `server` Vitest runners exit 0 with `--passWithNoTests`.
- Pre-existing starter issues preserved untouched for downstream tasks:
  - `client/src/App.tsx`: Prettier formatting warning and `TS2741` missing `children` on `<List />` (Task 06).
  - `client/src/components/Footer.tsx` (`doneItems` unused warning, Task 05) and `ListItem.tsx` (`onItemLabelEdit` unused warning, Task 06).
  - `client/src/components/stories/List.stories.tsx` (`TS2305` `action` import from `@storybook/addon-actions`, `TS2353` `children` on `LiteeItemProp`, Task 07) and `ListItem.stories.tsx` (`TS2353` `checked` prop instead of `isDone`, Task 07).
  - `server/tsconfig.json`: `TS18003` no inputs in `src/` until Task 02 creates `server/src/`.
