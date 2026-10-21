# M0-01 Scaffold and tooling
Status: implemented
Repo: web
Related spec: none
Approved: October 22nd, 2026

## Goal
Set up `turaco-web` foundations in this repo without manual owner setup, so M0 feature slices can start immediately with consistent tooling, guardrails and commands.

## Non-goals
- Build M0-02 or later feature slices (format helpers, API wiring, layouts, shared components, Maestro flow, CI deploy).
- Implement business features or production screens.
- Add dependencies beyond those listed in `docs/SETUP-M0.md`.

## Acceptance criteria
AC-1 (Project scaffold)
Given the current repo does not have the expected M0 baseline,
When M0-01 is implemented,
Then the repository contains a Next.js App Router scaffold aligned with `docs/SETUP-M0.md` (TypeScript strict, Tailwind, `src/` directory, `@/*` alias), uses npm only, commits `package-lock.json`, and removes `bun.lock`/Yarn lockfiles.

AC-2 (Dependencies and scripts)
Given the M0 setup dependency list and required scripts,
When M0-01 is implemented,
Then `package.json` includes the required runtime/dev dependencies and scripts (`dev`, `build`, `start`, `lint`, `lint:fix`, `format`, `format:check`, `typecheck`, `test`, `test:watch`, `test:coverage`, `test:e2e`, `api:sync`, `api:generate`, `prepare`) and sets Node engine constraints compatible with `docs/SETUP-M0.md`, with `.nvmrc` pinned to `24`.

AC-3 (Lint, format and test configuration)
Given standards in `docs/STANDARDS.md` and setup config in `docs/SETUP-M0.md`,
When M0-01 is implemented,
Then ESLint, Prettier and Vitest configuration files exist and enforce the intended rules for this milestone (including no inline `style`, no conditional class logic in `className`/`cn`, 200-line cap, view-layer import restrictions, and disallowing disabled/focused Vitest tests).

AC-4 (Hooks and commit policy)
Given mandatory local quality gates,
When M0-01 is implemented,
Then Husky hooks (`pre-commit`, `commit-msg`, `pre-push`), lint-staged, and commitlint are configured so bad commits are blocked without using `--no-verify`.

AC-5 (Project files and skeleton)
Given M0 foundation folders and helper files,
When M0-01 is implemented,
Then required setup files exist (`.nvmrc`, `.env.example`, `scripts/api-sync.mjs`, relevant config files), the folder skeleton from `docs/SETUP-M0.md` exists, and generated/ignored paths are configured as documented.

AC-6 (Documentation alignment)
Given this repo is owner-guided by docs,
When M0-01 is implemented,
Then `README.md` is reduced to the project-specific minimal version, and setup-related docs and `AGENTS.md` references remain consistent with actual runnable commands.

AC-7 (Proof checklist passes)
Given the proof checklist in `docs/SETUP-M0.md`,
When verification is run after implementation,
Then command checks pass (`npm run format`, `npm run lint`, `npm run typecheck`, `npm test`), bad-view/bad-message commit checks fail for the expected reasons, a valid conventional commit passes, and `npm run lint` rejects a >200-line non-exempt component.

AC-8 (Current-repo migration)
Given this repo may start from a non-baseline scaffold,
When M0-01 is implemented,
Then conflicting scaffold artifacts are migrated to the documented baseline without changing milestone scope (for example replacing mismatched scripts/config and removing conflicting setup artifacts not used by the approved standard).

## Affected modules
- Root setup/config: `package.json`, `.nvmrc`, `.gitignore`, `.env.example`, `README.md`
- Tooling config: ESLint, Prettier, Vitest, lint-staged, commitlint, Husky hook files
- Scripts: `scripts/api-sync.mjs`
- Test setup: `src/test/setup.ts` and temporary sanity test file (until replaced by M0-02 tests)
- Folder structure under `src/`, `docs/`, `openapi/`, and `e2e/maestro/`

## API contract
Not applicable: this slice does not consume API endpoints. It only prepares `api:sync` and `api:generate` tooling for later slices.

## Data and transaction behavior
Not applicable: no business data model or transactional writes are introduced.

## Authorization behavior
Not applicable: no auth flows, guards, or role checks are implemented in this slice.

## Error behavior
- Setup and verification commands must fail with actionable CLI output when configuration is invalid.
- `api:sync` must fail clearly if `../turaco-api/openapi.json` does not exist.
- Hook failures must block commit/push and report the exact failing check.

## Observability behavior
Not applicable for product telemetry. This slice only requires clear command/hook logs as verification evidence.

## Assumptions
- Owner requests agent-led setup (manual setup step is intentionally skipped for this repo).
- Configuration/setup work is test-first exempt (`Tests: n/a (configuration)`), but proof checks are still mandatory.
- Dependency list remains restricted to `docs/SETUP-M0.md` for M0-01.
- Lockfile policy for this repo is npm-only: remove `bun.lock` and keep `package-lock.json` as the sole lockfile.
- Node baseline for this repo is `24` (`.nvmrc`), with `engines.node` set accordingly.

## Test evidence
Tests: n/a (configuration).

Pre-implementation plan:

| AC | Level | Artifact / command | Check |
|---|---|---|---|
| AC-1, AC-2 | Setup verification | `package.json`, lockfiles | Required scripts/deps present; npm lockfile authoritative |
| AC-3 | Static analysis | `npm run lint` | Rules trigger correctly on intentionally bad file |
| AC-3, AC-7 | Static analysis | `npm run typecheck` | Passes |
| AC-3, AC-7 | Unit test runner | `npm test` | Passes (with sanity test in M0-01) |
| AC-4, AC-7 | Git hooks | bad-view commit attempt | Commit blocked with expected lint errors |
| AC-4, AC-7 | Git hooks | bad-message commit attempt | Commit blocked by commitlint |
| AC-4, AC-7 | Git hooks | valid conventional commit | Commit succeeds |
| AC-7 | Static analysis | `npm run lint` with >200-line non-exempt file | Fails with `max-lines` |
| AC-5 | File checks | config and skeleton paths | Required files/folders exist |
| AC-6 | Documentation | `README.md`, docs references | Commands/docs are consistent |

Post-implementation evidence (run on October 22nd, 2026, Node v24.13.1, npm 11.8.0):
- Baseline: `next@16.4.2`, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.3, shadcn (Radix, Nova preset).
- Bad view (`src/features/demo/views/Bad.tsx`) commit blocked by pre-commit: `6 problems (6 errors, 0 warnings)` — restricted `@tanstack/react-query` import, `style` prop, `className` ternary, ternary in `cn()`, nested ternary. Message: `husky - pre-commit script failed (code 1)`.
- Bad commit message (`git commit -m "added stuff"`) blocked by commit-msg: `subject may not be empty [subject-empty]`, `type may not be empty [type-empty]`, `found 2 problems, 0 warnings`.
- Long file (`src/components/shared/TooLong.tsx`, 211 lines) rejected by `npm run lint`: `File has too many lines (211). Maximum allowed is 200 max-lines`.
- Green run: `npm run format` (clean, no diffs) and `npm run format:check` → `All matched files use Prettier code style!`.
- Lint result: `npm run lint` → no output, exit 0.
- Typecheck result: `npm run typecheck` → exit 0.
- Test result: `npm test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)`.
- Build result: `npm run build` → `Compiled successfully`, routes `/` and `/_not-found` prerendered.
- Valid conventional commit: recorded in `docs/PROGRESS.md` (commit on `chore/m0-01-scaffold`).

Independent re-verification (October 22nd, 2026, Node v24.13.1, npm 11.8.0, branch `chore/m0-01-scaffold`, clean working tree before and after):
- `npm run format:check` → `Checking formatting... All matched files use Prettier code style!`
- `npm run lint` → no output, exit 0
- `npm run typecheck` → no output, exit 0
- `npm test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)`
- `npm run build` → `Compiled successfully in 623ms`, routes `/` and `/_not-found` prerendered
- Bad view (`src/features/demo/views/Bad.tsx`): `git commit -m "feat(demo): add bad view"` blocked in pre-commit with `6 problems (6 errors, 0 warnings)` — `no-restricted-imports` (`@tanstack/react-query`), `react/forbid-dom-props` (`style`), `no-restricted-syntax` for the `className` ternary and the ternary inside `cn()`, and `no-nested-ternary`; tail line `husky - pre-commit script failed (code 1)`. File deleted and `git reset` run.
- Bad message (`git commit --allow-empty -m "added stuff"` with a clean stage) blocked in commit-msg: `subject may not be empty [subject-empty]`, `type may not be empty [type-empty]`, `found 2 problems, 0 warnings`.
- Long file (`src/components/shared/TooLong.tsx`, 211 lines) rejected by `npm run lint`: `File has too many lines (211). Maximum allowed is 200  max-lines`. File deleted; lint green again.
- Configuration fixes needed in this run: none.
