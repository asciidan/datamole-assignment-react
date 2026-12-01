---
name: dependency-maintenance-and-security
description: >-
  Enforces Node.js LTS runtime pinning, pnpm supply-chain security (ignore-scripts, exact version
  pinning, frozen lockfile, high/critical CVE audit gates), and safe incremental dependency update
  workflows. Activate whenever adding, upgrading, removing, or auditing npm dependencies, Node.js
  versions, .npmrc, .nvmrc, or lockfiles.
---

# Dependency Maintenance & Node.js / pnpm Supply-Chain Security

Protect the workspace against supply-chain attacks, floating-range drift, and unpatched high/critical vulnerabilities while keeping dependency maintenance predictable and verifiable.

## 1. Non-Negotiable Node.js & pnpm Security Rules
1. **Current Active Node.js LTS Only**:
   - Standardize on the current active Node.js LTS release (`v26.14.0` / `26.x`), pinned in root `.nvmrc`, enforced via `engines.node` in root `package.json`, and mirrored across Dockerfiles (`node:26-alpine` / `node:26-slim`) and GitHub Actions (`node-version-file: .nvmrc`).
2. **Defense-in-Depth Lifecycle Script Blocking (`ignore-scripts`)**:
   - While pnpm v10 blocks dependency build scripts by default unless allowlisted, this repository explicitly enforces `ignore-scripts=true` in root `.npmrc` and passes `--ignore-scripts` in CI and Docker installs so arbitrary `preinstall`/`install`/`postinstall` hooks never execute automatically.
   - If a tool requires an external binary (for example, Playwright Chromium), install that binary explicitly through its documented CLI command (`pnpm exec playwright install chromium`) instead of enabling global lifecycle scripts.
3. **Strict Exact Version Pinning**:
   - Root `.npmrc` sets `save-exact=true`. Pin all newly added and updated dependencies to exact versions (`"1.2.3"`), never floating `^` or `~` ranges.
   - Keep `pnpm-lock.yaml` committed and up to date; always run `pnpm install --frozen-lockfile --ignore-scripts` in CI and Docker builds.
   - Keep dependency count lean; justify every new runtime package before adding it.
4. **High/Critical Vulnerability Gate**:
   - Run `pnpm audit --audit-level=high` locally after dependency changes and in CI on every push/PR.
   - Any `high` or `critical` advisory fails the gate and blocks completion until remediated.
5. **Lightweight Production License Monitoring**:
   - Run `pnpm audit:licenses` (`scripts/audit-licenses.mjs`, zero extra npm dependencies, backed by `pnpm licenses list --prod --json`) after any runtime dependency change and inside the `security-audit` CI job.
   - Allow standard permissive SPDX licenses (`MIT`, `ISC`, `BSD-2-Clause`, `BSD-3-Clause`, `Apache-2.0`, `0BSD`, `CC0-1.0`, `CC-BY-4.0`, `BlueOak-1.0.0`, `Python-2.0`, `Unlicense`) on production runtime dependencies; fail on strong copyleft (`GPL*`, `AGPL*`, `SSPL*`, `BUSL*`) or `UNKNOWN` licenses. Dev/test/build tooling remains unrestricted.

## 2. Safe Dependency Update Procedure
When performing routine maintenance or addressing a security advisory:
1. **Inspect Before Upgrading**:
   - Run `pnpm audit --audit-level=high` and `pnpm outdated -r` to see exact drift and security impact.
   - Never run a blind global major upgrade across all packages at once.
2. **Group Updates Safely**:
   - Separate security patches, runtime dependency updates (`client`/`server` `dependencies`), and dev/build toolchain updates (`devDependencies`) into distinct small atomic commits.
   - Review release notes and breaking changes before crossing any major version boundary, especially for frozen-API UI primitives (`@radix-ui/*`), React, Vite, Storybook, or ESLint.
3. **Update With Exact Pins & Blocked Scripts**:
   - Apply targeted updates (`pnpm --filter <pkg> add --save-exact <name>@<version>`) so `.npmrc` `ignore-scripts=true` and `save-exact=true` remain honored.
   - For vulnerable transitive dependencies that cannot yet be resolved by updating their direct parent, apply a minimal scoped entry under `pnpm.overrides` in root `package.json` with a note in `.plans/decisions.md` or the commit summary, and verify the parent package's tests still pass.
   - Never downgrade security thresholds or silently ignore `high`/`critical` findings.
4. **Inspect Lockfile & Verify Everything**:
   - Review `git diff package.json client/package.json server/package.json` to confirm exact version pins and zero unintended package additions.
   - Run `pnpm audit --audit-level=high` and the full workspace verification gate (`pnpm check`, plus `pnpm test:e2e` and `make docker-verify` when runtime/build packages change).
   - Commit updates in small, focused single-line Conventional Commits (e.g. `chore(deps): pin and update vitest toolchain`, `fix(security): remediate high advisory in <pkg>`).
