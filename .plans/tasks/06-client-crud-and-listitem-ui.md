---
id: task-06
title: Client CRUD Wiring, Form Toggles, and ListItem UI/Bugfixes
status: done
service: client
depends_on: [task-04, task-05]
assignment_ids: [F2, F3, F4, F5, F6, F7, F8, F9, UI2, UI3, S1]
skills:
  - .agents/skills/ui-craft-and-accessibility/SKILL.md
  - .agents/skills/clean-code-and-architecture/SKILL.md
---

# Task 06: Client CRUD Wiring, Form Toggles, and ListItem UI/Bugfixes

## 1. Context & Goal
Complete all interactive Todo flows end-to-end: toggle between add button and `Form` in `Header` (`F3`), toggle between edit button and `Form` in `ListItem` (`F4`), fix swapped edit/delete handlers in `ListItem` (`F6`), toggle done/todo using `S1` (`F5`, `S1`), align and hover/focus-reveal `ListItem` actions (`UI2`, `UI3`), replace remaining raw `<button>` tags (`F9`), and wire sorted/counted server data in `App.tsx` (`F2`, `F7`, `F8`).

## 2. Target Files & Boundaries
- Create / Modify: `client/src/components/Header.tsx`, `client/src/components/ListItem.tsx`, `client/src/components/ListItem.module.css`, `client/src/components/Checkbox.module.css`, `client/src/components/Container.module.css`, `client/src/App.tsx`, `client/src/App.module.css`, `client/src/components/__tests__/Header.test.tsx`, `client/src/components/__tests__/ListItem.test.tsx`, `client/src/__tests__/App.test.tsx`.
- Do NOT modify starter prop APIs (`HeaderProps`, `ListItem` props / `LiteeItemProp`, `FormProps`, `ListProps`, `FooterProps`, `LayoutProps`, `ContainerProps`).

## 3. Implementation Steps
1. Wire `Header.tsx` (`F3`): local `isAdding` state toggling between the add `Button` (`aria-label="Add todo item"`) and `<Form initialValue="" ... />`; trim non-empty submissions, call `onItemAdd(trimmed)`, and close the form on submit or cancel.
2. Wire `ListItem.tsx` & `ListItem.module.css` (`F4`, `F5`, `F6`, `F9`, `UI2`, `UI3`):
   - Connect `Checkbox` and `<label>` with `useId()` + `htmlFor`; narrow Radix `checked` callback (`checked === true`) before calling `onItemDoneToggle`.
   - Fix swapped handlers: `Pencil1Icon` opens inline `<Form initialValue={label} ... />` calling `onItemLabelEdit(trimmed)` on submit; `TrashIcon` calls `onItemDelete()`.
   - Replace both raw `<button>` elements with `Button` (`aria-label` on each).
   - Align action buttons to the right (`UI2`) and reveal them on `:hover` and `:focus-within` (`UI3`).
   - Add clear completed state styling (`line-through`, accessible muted olive color) and clean wrapping for long labels.
3. Wire `App.tsx` (`F2`, `F7`, `F8`, `S1`):
   - Load items with `useTodos()`, sort via `sortTodos`, compute counts via `countTodos`.
   - Connect `Header.onItemAdd`, `ListItem.onItemLabelEdit`, `ListItem.onItemDoneToggle` (calling `POST /items/:id/done` when `true` and `PATCH /items/:id` when `false`), `ListItem.onItemDelete`, and `Footer` counters.
   - Render accessible loading, empty, and retryable error states inside `List`.
4. Write comprehensive Vitest + RTL tests for `Header`, `ListItem`, and full `App` CRUD + sorting + counting flows.

## 4. Mandatory Verification Gates
- [x] `pnpm --filter @datamole/react-assignment-client test` passes all unit and component tests
- [x] `pnpm --filter @datamole/react-assignment-client lint` and `format:check` exit `0`; Vite production bundle succeeds (3 pre-existing starter story `tsc` errors remain scoped to Task 07)
- [x] Zero raw HTML `<button>` elements remain anywhere under `client/src/components/` (except inside `Button.tsx`)
- [x] Zero starter component prop API modifications verified
- [x] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
- Completed `Header` add toggle (`F3`) with responsive `flex-wrap` layout and focus restoration to the add button on submit/cancel.
- Completed `ListItem` (`F4`, `F5`, `F6`, `F9`, `UI2`, `UI3`) with `useId()` checkbox-label binding, Radix checked narrowing, inline `Form` editing, fixed delete handler, `Button` replacements, right-aligned hover/focus-within action reveal, and accessible completed-item and checkbox styles.
- Wired `App.tsx` (`F2`, `F7`, `F8`, `S1`) to `useTodos` and mutation hooks with `sortTodos`, `countTodos`, loading/empty/retryable query error states, and dismissible mutation error alerts.
- Verification: `test` passed (9 files, 56 tests), `lint` passed (0 errors; only 6 pre-existing starter story warnings), `format:check` passed (100%), `vite build` passed; `typecheck` reports 0 errors in app/component code (only 3 pre-existing starter story errors reserved for Task 07).
