---
name: ui-craft-and-accessibility
description: >-
  Enforces authentic CSS Modules craftsmanship, frozen starter prop APIs, WCAG 2.1 AA / keyboard
  accessibility, and Storybook CSF3 verification for the React client. Activate whenever creating,
  styling, modifying, or reviewing UI components, CSS Modules, Storybook stories, or E2E a11y checks.
---

# UI Craft, CSS Modules & Accessibility

Build a crisp, restrained, human-crafted interface using the repository's existing CSS Modules and Radix color palette (`olive`, `grass`, `black-alpha`), without adding visual clutter, component libraries, or Tailwind CSS.

## 1. Strict Assignment UI Boundaries
- **Zero Component Libraries**: Never install Material UI, Chakra UI, Ant Design, shadcn/ui, or similar libraries. Use only semantic HTML elements, CSS Modules, and the already-installed Radix packages (`@radix-ui/react-checkbox`, `@radix-ui/react-icons`, `@radix-ui/colors`).
- **Zero Tailwind CSS**: Author clean, maintainable CSS Modules (`*.module.css`) using Radix CSS custom properties.
- **Frozen Starter Prop APIs**: Never change the prop interface of `Container`, `Layout`, `Header`, `List`, `ListItem`, `Footer`, `Checkbox`, `Form`, or `Input`.

## 2. Visual Craft, Anti-AI-Slop Banlist & Layout Requirements
- **Zero AI-Slop Visuals & Copy**: Never introduce neon/violet/indigo gradients, glowing radial orbs, `backdrop-filter: blur()` glassmorphism, decorative sparkle badges, emojis, em dashes (`U+2014`), or AI-buzzword copy. Use `font-variant-numeric: tabular-nums` on numeric counters (such as `Footer` Todo/Done totals) so digits do not jitter on updates.
- **Relative Units Over Raw Pixels**: Use relative CSS units (`rem`, `em`, `%`, `vh`) for spacing, padding, gaps, sizing, typography, and border-radii so layouts adapt cleanly to user root font-size preferences and 200% zoom; reserve `px` strictly for 1px/2px hairline borders, focus outline widths, and subtle box-shadow offsets.
- **Layout (`B2`)**: `Layout` must anchor `Footer` to the bottom even when the list is empty or short (flex column with growing content region or `margin-top: auto` on footer). Keep sensible spacing and scroll behavior when many items exist.
- **List (`B1`)**: Align non-empty list items consistently from the top with clean vertical rhythm, subtle dividers or hover states, and proper handling of long wrapping labels without pushing action buttons off-screen.
- **Header (`UI1`, `F3`)**: Align the title left and the add button right (`justify-content: space-between; align-items: center`). When adding a todo, cleanly toggle the add button into `Form` (and return to the button on submit or cancel).
- **ListItem (`UI2`, `UI3`, `F4`, `F5`, `F6`)**:
  - Align checkbox + label on the left and edit/delete action buttons on the right (`margin-left: auto` on the actions container, `min-width: 0` + wrapping on label).
  - Hide action buttons by default and reveal them smoothly on `:hover` AND `:focus-within` (never `display: none`, which breaks keyboard tabbing into the buttons; use `opacity: 0` / `visibility` or `opacity: 0` with `pointer-events: none` on non-focused states and full visibility on `:hover` and `:focus-within`).
  - Visually distinguish completed (`isDone`) items (muted olive text + subtle line-through) while maintaining `>= 4.5:1` contrast.
- **Button (`F9`)**:
  - Replace every raw HTML `<button>` across the application with a dedicated `Button` component supporting clear variants (`primary`, `icon`, `danger`, `confirm`, `cancel` or similar clean set), consistent sizing, hover/active/disabled states, and clear `:focus-visible` outlines.
  - Default `type="button"` unless explicitly passed `type="submit"` or `type="reset"` so buttons inside forms never submit accidentally.

## 3. WCAG 2.1 AA Accessibility Checklist
Verify both programmatically (`@axe-core/playwright`) and structurally:
1. **Landmarks & Headings**: Single `<main>`, semantic `<header>`, `<footer>`, `<h1>` in `Header`, semantic list (`<ul>`/`<li>` or clean ARIA semantics if `List` renders `div`).
2. **Accessible Names**: Every icon-only button (`PlusIcon`, `Pencil1Icon`, `TrashIcon`, `CheckIcon`, `Cross1Icon`) must expose a clear `aria-label` (e.g. `"Add todo item"`, `"Edit <label>"`, `"Delete <label>"`, `"Save"`, `"Cancel"`).
3. **Checkbox-Label Association**: Connect `Checkbox` and its label via unique `id` (`useId()`) + `htmlFor` so clicking the label toggles completion and screen readers announce the item name.
4. **Keyboard Usability**:
   - Full Tab/Shift+Tab reachability across add button, form input, submit/cancel, checkboxes, and edit/delete buttons.
   - `Enter` submits `Form`; `Escape` cancels `Form` and restores focus cleanly.
   - Never suppress focus outlines without replacing them with an obvious `:focus-visible` ring.
5. **Motion, Target Size, Reflow & Contrast**:
   - Wrap non-essential CSS transitions in `@media (prefers-reduced-motion: no-preference)`.
   - Keep interactive click/tap targets at least `24x24 CSS px` (`>= 28x28` or `>= 32x32` preferred for icon buttons).
   - Verify clean reflow at `320px` viewport width and `200%` browser zoom without horizontal clipping.
   - Maintain `>= 4.5:1` text contrast and `>= 3:1` UI component/focus-ring contrast.

## 4. Storybook CSF3 Standards
- Write all stories in CSF3 (`Meta<typeof Component>`, `StoryObj<typeof Component>`).
- Cover `SB1` (`Layout`), `SB2` (`Button` variants), and `SB3` (`ListItem` hover action reveal, demonstrating both resting and hover/focus-revealed states cleanly).
- Fix any broken starter stories (`ListItem.stories.tsx` prop typo, `List.stories.tsx` `StoryObj` typing and missing `key` props) so `pnpm build:storybook` succeeds with zero warnings or errors.
