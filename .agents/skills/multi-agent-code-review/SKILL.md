---
name: multi-agent-code-review
description: >-
  Orchestrates Overseer-led multi-agent code reviews across a commit, branch/PR, feature slice, or
  entire repository: interactive scope planning, strictly non-overlapping reviewer partitioning, a
  mandatory verification re-review pass per reviewer, and unified findings grouped into Blockers,
  Suggestions, and Nitpicks. Activate whenever reviewing code, branches, commits, or repository areas.
---

# Multi-Agent Code Review Protocol

Run thorough, zero-duplication code reviews by combining Overseer scoping with specialized, disjoint review agents and a mandatory verification re-review pass before presenting findings.

## 1. Interactive Scope Alignment (Overseer + User)
Before spawning reviewers:
1. Identify the exact review target: single commit, commit range/branch diff, specific module/feature, or whole repository.
2. For broad targets (multi-module changes or whole-repository reviews), **work interactively with the user** to agree on:
   - Which areas or dimensions are in scope and which are explicitly excluded.
   - The review order (for example, critical architecture/contracts first, UI/accessibility second, DevOps/tests third).
   - Whether findings should be report-only or followed by scoped remediation tasks.

## 2. Non-Overlapping Reviewer Partitioning
Spawn as many review agents as the scope warrants (typically 2 to 4 for full-stack slices; 1 for a tiny single-file diff), enforcing **strict zero-overlap boundaries** in every brief:
- **Partition by disjoint files or disjoint lenses**, for example:
  - Reviewer A (`Spec & Architecture`): Frozen starter prop APIs, assignment task compliance, domain purity, Zod boundary validation, clean-code rules (`nesting <= 2`, no narrator comments, no silent fallbacks, file lengths).
  - Reviewer B (`UI Craft & Accessibility`): CSS Modules discipline (zero Tailwind, zero component library), visual layout bugs (`B1`, `B2`, `UI1..UI3`), WCAG 2.1 AA semantics, keyboard/focus-within parity, Storybook CSF3 stories.
  - Reviewer C (`Backend, Contracts & DevOps`): Server routes (`S1`, status codes, persistence hygiene), OpenAPI 3.1 vs. implementation parity, Bruno assertions, Docker hardening, CI workflow, `.dockerignore` leak checks.
  - Reviewer D (`Tests & Edge Cases`): Unit/integration/E2E coverage gaps, flakiness risks, fixture isolation (`db.json` immutability), error-path assertions.
- State explicitly in every reviewer's brief:
  - Exact files and review criteria it owns.
  - Exact areas owned by sibling reviewers that it **must not** duplicate.
  - Requirement to cite exact `file:line` references and concrete reproduction/evidence for every finding (no speculative guesses).

## 3. Mandatory Verification Re-Review Pass
After each reviewer finishes its initial pass:
1. The Overseer sends that reviewer a focused **re-review verification prompt** asking it to:
   - Re-read the exact code lines behind each reported finding to confirm the issue truly exists and was not misread or already handled elsewhere (drop false positives immediately).
   - Check whether any edge case, requirement, or anti-pattern inside its assigned slice was missed during the first pass.
   - Confirm severity classification (`Blocker`, `Suggestion`, or `Nitpick`) matches actual impact.
2. Do not present unverified first-pass findings directly to the user.

## 4. Overseer Synthesis & Output Format
After all re-review passes complete, the Overseer deduplicates any remaining overlap, independently spot-checks every Blocker against the actual files, and presents one concise, structured report:

### Verdict
- One-line status: `Approved`, `Approved with Suggestions`, or `Changes Requested (Blockers Found)`.
- Scope reviewed (commit range / files / lenses) and verification status.

### Blockers (Must Fix)
Items that violate assignment rules, break starter prop APIs, introduce bugs, break accessibility/security/contracts, or fail verification gates.
- `[file:line]` Concrete defect, why it fails, and exact fix.

### Suggestions (High-Value Improvements)
Non-blocking improvements to architecture clarity, test strength, resilience, or UX/DX polish.
- `[file:line]` Concrete recommendation and rationale.

### Nitpicks (Minor Polish)
Small naming, formatting, copy, or readability touches.
- `[file:line]` Brief suggestion.
