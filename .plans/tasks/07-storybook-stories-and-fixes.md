---
id: task-07
title: Storybook CSF3 Stories (SB1, SB2, SB3) and Starter Story Fixes
status: todo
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
- [ ] `pnpm --filter @datamole/react-assignment-client build:storybook` exits `0`
- [ ] `pnpm --filter @datamole/react-assignment-client lint` and `typecheck` exit `0`
- [ ] All stories use valid CSF3 syntax with zero React key or prop warnings
- [ ] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
*(Pending execution.)*
