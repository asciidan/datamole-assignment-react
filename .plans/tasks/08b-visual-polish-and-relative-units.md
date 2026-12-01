---
id: task-08b
title: Restrained Visual Polish, Form Auto-Focus, and Relative CSS Units
status: todo
service: client
depends_on: [task-08]
assignment_ids: [B1, B2, F1, F3, F4, F9, UI1, UI2, UI3]
skills:
  - .agents/skills/ui-craft-and-accessibility/SKILL.md
  - .agents/skills/clean-code-and-architecture/SKILL.md
---

# Task 08b: Restrained Visual Polish, Form Auto-Focus, and Relative CSS Units

## 1. Context & Goal
Apply five restrained, human-crafted UX and visual refinements permitted by the assignment ("Feel free to do any visual modifications that - in your opinion - improve the design of the application") while converting client CSS Module measurements from raw `px` to relative `rem` units (keeping `px` strictly for 1px/2px borders, focus outlines, and subtle shadow offsets) and preserving every frozen starter prop API.

## 2. Target Files & Boundaries
- Modify: `client/src/components/Container.module.css`, `client/src/components/Layout.module.css`, `client/src/components/Header.module.css`, `client/src/components/List.module.css`, `client/src/components/ListItem.tsx`, `client/src/components/ListItem.module.css`, `client/src/components/Checkbox.module.css`, `client/src/components/Footer.tsx`, `client/src/components/Footer.module.css`, `client/src/components/Button.module.css`, `client/src/components/form/Form.module.css`, `client/src/components/form/Input.tsx`, `client/src/components/form/Input.module.css`, `client/src/App.module.css`, and related unit tests if needed.
- Do NOT modify any starter component public prop API. Do NOT introduce gradients, glassmorphism, or AI-slop styling.

## 3. Implementation Steps
1. Auto-focus `Input` inside `Form` on mount (placing caret at the end of `initialValue`) and add a quiet placeholder `"What needs to be done?"` while keeping `InputProps` and `FormProps` 100% unchanged.
2. Refine `ListItem` action buttons so Edit and Delete share the same calm neutral icon surface on row hover, revealing the subtle red danger tint (`--red-3` / `--red-11`) only when hovering or focusing the Delete button itself.
3. Add `data-done={isDone ? "true" : "false"}` on `ListItem`'s root element and style a subtle hairline divider before the first completed item (`[data-done="false"] + [data-done="true"]`) so `F7` active-vs-done grouping reads clearly at a glance.
4. Refine `Container` (`--olive-2` backdrop) and `Layout` (`max-width: 40rem`, `min-height: 56vh`, `padding: 1.5rem 1.75rem`, subtle layered elevation) plus restrained `Footer` counters (quiet flat `--olive-2` / `--grass-2` badges with hairline border, muted label, bold `tabular-nums` value).
5. Convert client CSS Module dimensions, spacing, padding, gaps, font sizes, and radii to relative `rem` units (keeping `1px`/`2px` strictly for crisp borders, focus outlines, and shadow offsets).
6. Add a unit test verifying `Form` auto-focuses the input on mount and re-run `make check && pnpm build && pnpm build:storybook`.

## 4. Mandatory Verification Gates
- [ ] `make check` exits `0` (0 lint errors/warnings, 0 TS errors, all tests pass, audits pass)
- [ ] `pnpm build && pnpm build:storybook` exit `0`
- [ ] Zero starter prop API changes verified
- [ ] `.plans/00-roadmap.md` and this task spec updated

## 5. Execution Notes & Hand-off Log
*(Pending execution.)*
