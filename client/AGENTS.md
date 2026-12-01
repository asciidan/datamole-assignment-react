# Client Application (`client/`) - Scoped Agent Contract

React 19 + TypeScript 5.8 + Vite 6 + CSS Modules frontend for the Todo application, paired with Storybook 9 CSF3 and Vitest + React Testing Library.

## 1. Responsibility & Architecture
Separate pure presentation from domain logic and server-state orchestration:
- `src/components/`: Pure presentational UI components + CSS Modules + colocated `stories/` (CSF3). Keep starter components strictly visual and stateless except for local UI toggle/input state required by `F3` (`Header`) and `F4` (`ListItem`).
- `src/domain/`: Pure, framework-free TypeScript domain models, Zod schemas (`Parse, Don't Validate`), sorting (`F7`), and counting (`F8`) functions. Zero React or `fetch` imports.
- `src/api/`: Typed HTTP client calling the backend API (`/items`, `POST /items/:id/done`), parsing every response through Zod schemas and throwing structured API errors.
- `src/hooks/`: TanStack Query hooks (`useTodos`, `useCreateTodo`, `useUpdateTodoLabel`, `useToggleTodoDone`, `useDeleteTodo`) managing cache invalidation, loading, and error states.
- `src/App.tsx`: Top-level container wiring hooks to pure UI components (`Container`, `Layout`, `Header`, `List`, `ListItem`, `Footer`) plus clean loading, empty, and error states.

## 2. Frozen Starter Component Prop APIs (NON-NEGOTIABLE)
NEVER add required props, rename props, or change callback signatures on any starter component:
- `Container`: `{ children: React.ReactNode }`
- `Layout`: `{ children: React.ReactNode }`
- `Header`: `{ children: React.ReactNode; onItemAdd: (label: string) => void }`
- `List`: `{ children: React.ReactNode }`
- `ListItem`: `{ label: string; isDone: boolean; onItemLabelEdit: (label: string) => void; onItemDoneToggle: (isDone: boolean) => void; onItemDelete: () => void }` (preserve exported `LiteeItemProp` type alias for backward compatibility while exporting `ListItemProps` if desired)
- `Footer`: `{ todoItems?: number; doneItems?: number }`
- `Checkbox`: `CheckboxProps` from `@radix-ui/react-checkbox`
- `Form`: `{ initialValue: string; onSubmit: (value: string) => void; onCancel: () => void }`
- `Input`: `{ value: string; onValueChange: (value: string) => void }`

New component allowed by task `F9`:
- `Button` (`src/components/Button.tsx` + `Button.module.css` + `Button.stories.tsx`): reusable button supporting visual variants (e.g. primary/add, icon/ghost, danger, confirm/cancel) and full native `<button>` accessibility attributes, replacing every raw HTML `<button>` element across the client.

## 3. Styling, Accessibility & Storybook Rules
- **CSS Modules Only**: Use CSS Modules (`*.module.css`) and Radix color tokens (`--olive-*`, `--grass-*`, `--black-a*`, plus `--red-*` if needed for destructive/error states). NEVER add Tailwind CSS or third-party UI component libraries.
- **Relative CSS Units**: Prefer relative units (`rem`, `em`, `%`, `vh`) for typography, spacing, padding, gaps, widths, radii, and interactive target sizes so the UI scales cleanly with browser font-size settings and 200% zoom. Reserve `px` strictly for crisp 1px/2px hairline borders, focus-outline widths, and subtle shadow offsets.
- **Hover + Keyboard Parity (`UI3`)**: `ListItem` action buttons must be visually hidden by default and revealed on `:hover` AND `:focus-within` so keyboard and assistive-technology users can always reach edit/delete actions.
- **Accessible Semantics**: Every icon-only `Button` must have an explicit `aria-label`; checkboxes must have accessible labels linked to their todo item; forms must support `Enter` submit and `Escape` cancel; focus rings must remain clearly visible (`:focus-visible`).
- **Storybook CSF3**: Maintain clean stories for all components, including `SB1` (`Layout`), `SB2` (`Button` variants), and `SB3` (`ListItem` hover action reveal), with zero TypeScript errors or React key warnings.

## 4. Local Commands (`client/`)
- Dev server: `pnpm --filter @datamole/react-assignment-client dev`
- Storybook: `pnpm --filter @datamole/react-assignment-client dev:storybook`
- Typecheck & Build: `pnpm --filter @datamole/react-assignment-client build`
- Lint: `pnpm --filter @datamole/react-assignment-client lint`
- Unit & Component tests: `pnpm --filter @datamole/react-assignment-client test`
- Storybook static build: `pnpm --filter @datamole/react-assignment-client build:storybook`
