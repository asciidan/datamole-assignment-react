---
id: task-05
title: Button Component, Layout/List/Footer Bugfixes, and Header Alignment
status: todo
service: client
depends_on: [task-01]
assignment_ids: [B1, B2, F1, F9, UI1]
skills:
  - .agents/skills/ui-craft-and-accessibility/SKILL.md
  - .agents/skills/clean-code-and-architecture/SKILL.md
---

# Task 05: Button Component, Layout/List/Footer Bugfixes, and Header Alignment

## 1. Context & Goal
Implement the reusable `Button` component (`F9`), fix `List` alignment (`B1`), anchor `Footer` to the bottom of `Layout` (`B2`), fix `Footer` `doneItems` typo and `0` defaults (`F1`), and align the `Header` add button to the right (`UI1`) while keeping every starter component prop API 100% unchanged.

## 2. Target Files & Boundaries
- Create / Modify: `client/src/components/Button.tsx`, `client/src/components/Button.module.css`, `client/src/components/Layout.module.css`, `client/src/components/List.module.css`, `client/src/components/Footer.tsx`, `client/src/components/Footer.module.css`, `client/src/components/Header.tsx`, `client/src/components/Header.module.css`, `client/src/components/form/Form.tsx`, `client/src/components/form/Form.module.css`, `client/src/components/form/Input.module.css`, `client/src/components/__tests__/Footer.test.tsx`, `client/src/components/__tests__/Button.test.tsx`.
- Do NOT modify starter prop interfaces on `Layout`, `List`, `Footer`, `Header`, `Form`, `Input`.

## 3. Implementation Steps
1. Create `Button` (`F9`) supporting clean variants (`primary`, `icon`, `danger`, `confirm`, `cancel`), sizes (`sm`, `md`), default `type="button"`, `:focus-visible` ring, and disabled state using CSS Modules and Radix color tokens.
2. Fix `B1` in `List.module.css`: grow to fill available vertical space cleanly (`flex: 1`), align items from top (`align-items: stretch; justify-content: flex-start`), add clean vertical gap/padding and overflow scrolling.
3. Fix `B2` in `Layout.module.css` & `Footer.module.css`: ensure `Footer` always sits anchored at the bottom of `Layout` (`margin-top: auto` on footer and clean flex column sizing in `Layout`).
4. Fix `F1` in `Footer.tsx` & `Footer.module.css`: default `todoItems = 0` and `doneItems = 0`, fix the `Done: {todoItems}` bug to render `{doneItems}`, and space counters cleanly.
5. Fix `UI1` in `Header.module.css` & `Header.tsx`: align title left and add `Button` right (`justify-content: space-between; align-items: center`), replace raw `<button>` in `Header` and `Form` with `Button`, and polish `Input` + `Form` styling (including `Escape` cancel support in `Form`).
6. Add Vitest + RTL tests for `Button` and `Footer`.

## 4. Mandatory Verification Gates
- [ ] `pnpm --filter @datamole/react-assignment-client test` passes
- [ ] `pnpm --filter @datamole/react-assignment-client lint` and `typecheck` exit `0`
- [ ] Zero starter component prop API modifications verified
- [ ] Zero raw HTML `<button>` elements remain in `Header` or `Form`
- [ ] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
*(Pending execution.)*
