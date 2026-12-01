---
name: clean-code-and-architecture
description: >-
  Enforces TypeScript Clean Code and pragmatic layered architecture standards for this repository:
  Parse-Don't-Validate with Zod at outer boundaries, early returns (max nesting <= 2), banning silent
  fallbacks and narrator comments, small cohesive files (<= 200-300 lines) with extracted type/schema
  modules, and consistent repository formatting. Activate whenever designing modules, configuring
  linters, writing, reviewing, or refactoring source code in client/ or server/.
---

# Clean Code & Layered Architecture

AI coding assistants frequently degrade codebases with defensive clutter, silent fallbacks that hide bugs, deeply nested conditionals, redundant comments, and oversized files that tangle transport I/O with domain rules. Enforce every standard below across `client/` and `server/`.

## 1. Parse, Don't Validate
1. **Validate Once at the Outer Boundary**:
   - Parse untrusted inputs (HTTP request bodies, route parameters, server JSON responses, environment variables) once at the boundary using Zod schemas.
   - Convert valid raw data immediately into typed domain models or fail fast with an explicit, structured error.
2. **Trust Internal Types**:
   - Inside domain functions, React hooks, and pure UI components, trust TypeScript's strict types.
   - Do not add redundant `if (x !== null && x !== undefined)` guards or `try/catch` blocks around invariants already guaranteed by the type system.
3. **Ban Silent Fallbacks**:
   - Avoid fallback chains (`value ?? fallback ?? ""`, `catch { return []; }`) that silently swallow API failures or invalid payloads.
   - Apply defaults only when explicitly specified by a domain or assignment requirement (for example, `F1` defaults `todoItems` and `doneItems` in `Footer` to `0`, and `POST /items` defaults `isDone` to `false`).

## 2. Flat Control Flow & Readability
1. **Early Returns (Guard Clauses)**:
   - Handle invalid inputs, loading/error states, and empty cases at the top of functions using early `return` or `throw`.
   - Never write `else` or `else if` immediately after a block that terminates with `return`, `throw`, `continue`, or `break`.
2. **Maximum Nesting Depth (`<= 2`)**:
   - Keep control-flow nesting inside any function to at most 2 levels. Extract well-named helpers when branching grows deeper.
3. **Ban Clever One-Liners**:
   - Avoid nested ternaries, golfed multi-stage array chains on a single line, and short-circuit side effects (`isValid && save()`).
   - Use clear, named intermediate variables on separate lines.

## 3. Self-Explanatory Code & Minimal Comments
- Use precise domain names so code explains *what* it does without commentary.
- Ban narrator comments (`// Sort items`, `// Return footer`) and ASCII divider banners.
- Write comments strictly to explain non-obvious *why* (for example, why a Radix callback narrows `"indeterminate"`, or why an ADR choice preserves a starter prop signature).

## 4. File Size Ceiling & Extracted Contracts
- Target `<= 200 lines` per source file; split any source file exceeding `300 lines` (excluding lockfiles and static fixtures).
- Extract types, DTOs, Zod schemas, and API contracts into dedicated files (`types.ts`, `schemas.ts`) rather than burying them inside UI components or route handlers.

## 5. Pragmatic Layered Boundaries
Maintain inward-pointing dependencies without inventing empty pass-through boilerplate:
- **`client/src/domain/`**: Pure TypeScript types, Zod schemas, sorting (`F7`), and counting (`F8`). Zero imports from React, TanStack Query, or `fetch`.
- **`client/src/api/`**: HTTP transport and Zod response parsing. Depends on `domain/`, never on React components.
- **`client/src/hooks/`**: TanStack Query hooks coordinating server state, cache updates, and mutations.
- **`client/src/components/`**: Pure visual components respecting the frozen starter prop APIs.
- **`server/src/`**: Separate `types.ts`, `schemas.ts`, `app.ts` (`createServer` factory), and `index.ts` (process lifecycle) so integration tests run hermetically against `createServer()`.

## 6. Formatting, Mechanical Lint Gates & Anti-AI-Slop Prose
- Follow root `.editorconfig` and `.prettierrc` (`tabWidth: 4`, `semi: true`, `printWidth: 120`, `trailingComma: "es5"`) and ensure every text file ends with a single LF newline.
- Enforce clean-code ceilings mechanically in ESLint: `max-depth: ["error", 2]`, `max-lines: ["error", { max: 300, skipBlankLines: true, skipComments: true }]`, `no-nested-ternary: "error"`, and `no-else-return: "error"`.
- Zero emojis, zero em dashes (`U+2014`), zero decorative smart quotes, zero ampersand-paired cliché headings (`X & Y` such as "Architecture & Documentation", "Scope & Attribution", or "Contracts & Verification" -- use short single-topic headings), zero repetitive bold-lead colon templates (`- **Term (path/)**: ...`), zero inflated summary openings, and zero generic AI-buzzword prose ("delve", "tapestry", "seamless", "robust", "cutting-edge", "elevate") in code, comments, UI copy, docs, or commit messages.
