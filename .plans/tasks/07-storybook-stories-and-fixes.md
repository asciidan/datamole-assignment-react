---
id: task-07
title: Storybook CSF3 Stories (SB1, SB2, SB3) and Starter Story Fixes
status: done
service: client
depends_on: [task-06]
assignment_ids: [SB1, SB2, SB3]
skills:
  - .agents/skills/ui-craft-and-accessibility/SKILL.md
---

# Task 07: Storybook CSF3 Stories (SB1, SB2, SB3) and Starter Story Fixes

## 1. Context & Goal
Deliver all optional Storybook CSF3 stories (`SB1` `Layout`, `SB2` `Button` variants, `SB3` `ListItem` hover action reveal) and repair the existing broken starter stories (`ListItem.stories.tsx` and `List.stories.tsx`) so Storybook builds and renders cleanly with zero TypeScript or React warnings.

## 2. Target Files & Boundaries
- Create / Modify: `client/src/components/stories/Layout.stories.tsx` (`SB1`), `client/src/components/stories/Button.stories.tsx` (`SB2`), `client/src/components/stories/ListItem.stories.tsx` (`SB3` + fix `isDone` prop), `client/src/components/stories/List.stories.tsx` (fix `StoryObj<typeof List>` and React `key` props).
- Do NOT change component prop APIs.

## 3. Implementation Steps
1. Fix `ListItem.stories.tsx` (`checked: true` -> `isDone: true`, add `onItemDoneToggle` action) and add `HoverActions` story (`SB3`) showcasing resting vs. hover/focus-revealed action visibility (including interactive guidance / Storybook `play` or visual showcase).
2. Fix `List.stories.tsx` (`StoryObj<typeof List>` and explicit `key` props on items; add an `Empty` story as well).
3. Create `Layout.stories.tsx` (`SB1`) demonstrating empty list (footer pinned at bottom per `B2`), populated list, and overflow list.
4. Create `Button.stories.tsx` (`SB2`) showcasing all `Button` variants, sizes, icon buttons, and disabled states.
5. Run `pnpm --filter @datamole/react-assignment-client build:storybook` and `lint`.

## 4. Mandatory Verification Gates
- [x] `pnpm --filter @datamole/react-assignment-client build:storybook` exits `0`
- [x] `pnpm --filter @datamole/react-assignment-client lint` and `typecheck` exit `0`
- [x] All stories use valid CSF3 syntax with zero React key or prop warnings
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Migrated all story files and `client/.storybook/preview.tsx` from `@storybook/react` to `@storybook/react-vite` and replaced the broken `@storybook/addon-actions` import with `storybook/actions`.
- Removed unused deprecated `@storybook/addon-actions` devDependency from `client/package.json` and synced `pnpm-lock.yaml`; verified `pnpm install --frozen-lockfile --ignore-scripts`.
- Removed temporary `storybook/no-renderer-packages: "warn"` override in `client/eslint.config.mjs`, restoring `"error"` enforcement with 0 lint errors and 0 lint warnings across `client` and `server`.
- Fixed `ListItem.stories.tsx` (`checked` -> `isDone`, added `onItemDoneToggle`) and `List.stories.tsx` (`StoryObj<typeof meta>`, explicit `key` props, added `Empty` story).
- Added `SB1` (`Layout.stories.tsx`: `EmptyList`, `WithItems`, `LongList`), `SB2` (`Button.stories.tsx`: `Primary`, `Secondary`, `Ghost`, `Danger`, `Small`, `RoundIcon`, `Disabled`, `AllVariants`), and `SB3` (`ListItem.stories.tsx`: `HoverActions` interactive showcase demonstrating `UI2`/`UI3` pointer hover and keyboard `:focus-within` reveal).
- Verification: `pnpm lint` (0 errors, 0 warnings), `pnpm format:check` (pass), `pnpm typecheck` (0 errors), `pnpm build` (pass), `pnpm build:storybook` (pass, 23 indexed stories), `pnpm test` (77/77 pass: 56 client + 21 server), `pnpm audit:licenses` (pass, 141 production packages).
- Pre-existing blocker noted outside Task 07 scope: `pnpm check` fails at `pnpm audit:deps` (`GHSA-37g9-w4hg-h9qr`, high severity on `ws >=8.0.0 <8.23.0` via root devDependency `@usebruno/cli > @usebruno/requests > ws`; root `package.json` currently pins `ws@>=8.0.0 <8.21.0: 8.23.1`).
