---
name: manual-human-signoff
description: >-
  Defines the agent-agnostic Manual Human Sign-Off gate executed after major feature tracks or
  before final handoff: environment prerequisites, concise task-traceable human verification
  checklist, structured defect intake, scoped Developer remediation loop, and sign-off logging.
  Activate whenever a feature track or release candidate requires human interactive verification.
---

# Manual Human Sign-Off Gate

Automated unit tests, contract checks, and headless E2E suites verify functional invariants and prevent regressions, but they do not replace a human checking real visual polish, interaction feel, keyboard ergonomics, and edge cases. This gate is completely agent-agnostic and works in any editor, terminal, or AI coding harness.

## 1. When to Run This Gate
Run a Manual Human Sign-Off gate:
- After completing the core interactive application track (Backend + Client CRUD/UI).
- After completing Storybook stories and containerized runtime (`compose.yaml`).
- Before final assignment submission / release handoff.

## 2. Step 1: Present Prerequisites & Running Environment
Before asking the human to test, the Overseer must clearly provide:
1. **Isolated Runtime State**: Boot services (or provide exact copy-paste commands) using an isolated temporary copy of `server/db.json` so manual clicking never dirties git-tracked seed data.
2. **Exact Endpoints & Tools**: Local URLs (`http://localhost:5173/`, `http://localhost:5173/docs/`, Storybook `http://localhost:6006/`, Docker `http://127.0.0.1:8080/`) and any prerequisite setup (Node version, active daemon status).
3. **Scope Boundary**: Explicitly state which tasks/features are under sign-off and which deferred items are out of scope for this pass.

## 3. Step 2: Present a Scannable Human Checklist
Provide a concise checklist mapped directly to assignment IDs and user flows:
- **Layout & Visual Craft**: Alignment, spacing, typography, empty/short/long-list behavior, responsive narrowing (~320px-375px), hover states.
- **Core Interactive Flows**: Every CRUD action, persistence across full page reload, sorting order, and live counters.
- **Keyboard & Accessibility Feel**: Tab order, `:focus-visible` outlines, revealing hidden actions via keyboard focus, `Enter` submit, `Escape` cancel, focus restoration.
- **Error & Edge Cases**: Submitting blank input, editing to whitespace, long wrapping labels, API docs usability.

When the active host harness offers a native multi-select clickable checklist UI, present the verification items as clickable checkboxes so the human can tick them off directly. In plain-text harnesses without native multi-select controls, fall back to a numbered Markdown checklist. Keep each checklist item concrete and observable in under 15 seconds.

## 4. Step 3: Capture Verdict & Remediation Loop
Wait for the human's verdict:
- **Approved**:
  1. Record the manual sign-off timestamp, scope, and outcome in `docs/AGENTIC_PROCESS.md`.
  2. Tear down temporary preview processes/temp DB files cleanly (`git status` clean) and proceed to the next roadmap milestone.
- **Issues / Polish Requested**:
  1. Convert each human-reported issue into a clear, scoped remediation list (exact component/file, observed behavior, expected behavior).
  2. Spawn a scoped `Developer` subagent (following `overseer-and-developer-workflow`) to implement the fixes, add/update regression tests, run automated gates, and commit atomically.
  3. Re-audit the diff, restart or refresh the preview environment, and present a targeted **re-check checklist** covering only the fixed items until the human signs off.
