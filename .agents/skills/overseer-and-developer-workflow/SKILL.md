---
name: overseer-and-developer-workflow
description: >-
  Defines the two-role Architect/Overseer and Scoped Developer execution pattern for this repository:
  task scoping, ADR governance, independent verification audits, doc-sync checks, atomic commit
  hygiene, and team PR/MR vs. solo assignment handoff conventions. Activate when planning work,
  delegating or resuming a task spec, auditing completed work, or preparing commits.
---

# Overseer & Developer Workflow

This repository applies a clear separation between architectural oversight and scoped implementation so every change stays aligned with the assignment specification, passes deterministic verification gates, and produces an auditable commit history.

## 1. Role Boundaries

### Architect / Overseer Role
Owns direction, scope discipline, and verification:
1. Reads `README.md`, `AGENTS.md`, `.plans/00-roadmap.md`, and `.plans/decisions.md` before authorizing implementation.
2. Resolves spec ambiguities with the human owner and records locked choices as append-only ADRs (`ADR-NNN`) in `.plans/decisions.md`.
3. Assigns one scoped task spec from `.plans/tasks/NN-<slug>.md` at a time with explicit target files, exclusions, and verification gates.
4. Independently audits completed diffs against assignment restrictions (frozen starter prop APIs, no UI library, no Tailwind, clean code, doc sync, passing tests) before approving task closure.
5. Runs a Manual Human Sign-Off gate (`.agents/skills/manual-human-signoff/SKILL.md`) after major feature tracks and before final delivery, converting any human-found defects into scoped Developer remediation tasks.
6. Never silently expands scope or marks a task `done` when a verification gate is failing or skipped.

### Scoped Developer Role
Owns clean, verified execution of the assigned task:
1. Reads the active `.plans/tasks/NN-<slug>.md`, target service `AGENTS.md`, and relevant skills before editing code.
2. Marks task YAML `status: in-progress` when starting work.
3. Modifies only files within the task's stated scope; flags unexpected blockers or spec conflicts back to the Overseer instead of guessing.
4. Executes every mandatory verification gate headlessly (lint, typecheck, unit/integration tests, contract tests, builds, E2E/a11y as applicable) and fixes root causes rather than bypassing checks.
5. Updates `.plans/tasks/NN-<slug>.md` (`status: done` + concise handoff notes) and `.plans/00-roadmap.md` before committing.

## 2. Task Execution & Doc-Sync Protocol
Before closing any task, verify all items:
- [ ] All acceptance criteria and verification commands in `.plans/tasks/NN-<slug>.md` pass with exit code `0`.
- [ ] Starter component prop APIs remain completely unmodified.
- [ ] Contract docs (`api/openapi.yaml`, `api/bruno/`) match server behavior if any endpoint changed.
- [ ] `.plans/00-roadmap.md` and the task spec status are synchronized with zero stale status entries.
- [ ] `docs/AGENTIC_PROCESS.md` is updated continuously with the task's actual time window, elapsed duration, running total, subagent delegation, commits, and audit findings.
- [ ] No untracked temporary files or `.personal/` files are staged (`git status`).

## 3. Git Branching, PR/MR Policy & Atomic Commits
- **Team / Production Workflow (Standard)**:
  - Each task or cohesive feature lands via a short-lived branch (`feat/<task-id>-<slug>`, `fix/<task-id>-<slug>`) opened as a Pull Request / Merge Request.
  - Required GitHub Actions CI checks (lint, typecheck, unit/integration, OpenAPI + Bruno contracts, Storybook build, Playwright E2E + a11y, Docker prod build) and human/overseer review gate the merge.
- **Solo Assignment Delivery Mode (Active Here)**:
  - Because this repository is a solo take-home assignment delivered via a public GitHub repository link, atomic commits are recorded directly on `main` without ceremonial self-approved PRs, while enforcing the exact same CI and verification gates.
- **Commit Message Contract**:
  - Strictly single-line Conventional Commits (`<type>(<scope>): <summary>`) with **zero** commit body, paragraphs, or trailers.
  - Whenever a commit solves (fully or partly) an assignment task, include the exact task ID (`B1`, `B2`, `F1`..`F9`, `UI1`..`UI3`, `SB1`..`SB3`, `S1`), for example:
    - `fix(client): B1 fix list content alignment`
    - `feat(client): F9 add reusable Button component`
    - `feat(server): S1 implement POST /items/:id/done endpoint`
  - Keep commits small, frequent, and atomic; never bundle unrelated refactors, tooling, and multiple features into a single giant commit.
  - Never force-push, rewrite published history, or bypass git hooks without explicit approval.
