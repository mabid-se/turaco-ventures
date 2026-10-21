# M0-01 Scaffold and tooling (T3 baseline)
Status: draft
Repo: web
Related spec: none
Proposed: October 22nd, 2026

## Goal
Adopt a T3-based project scaffold for `turaco-web` while preserving this repo's standards (npm-only, strict lint/type/test gates, and OpenAPI client flow to the separate `turaco-api` repo).

## Non-goals
- Build M0-02 or later feature slices (format helpers, API wiring, layouts, shared components, Maestro flow, CI deploy).
- Implement business features or production screens.
- Decide milestone M2 auth provider behavior without explicit owner approval.

## Acceptance criteria
AC-1 (T3 scaffold baseline)
Given M0-01 is being redefined for a T3 baseline,
When setup is documented and implemented,
Then the repository baseline is created from `npm create t3-app@latest` (with the exact selected options documented in `docs/SETUP-M0.md`) and the generated structure is aligned to this repo's standards.

AC-2 (npm and runtime policy)
Given repo standards require npm only,
When the T3 baseline is applied,
Then `package-lock.json` is the only lockfile, scripts run with npm, `.nvmrc` and `engines.node` remain consistent, and no Yarn/pnpm/Bun lockfiles are committed.

AC-3 (Tooling and scripts parity)
Given required commands for local and CI checks,
When the baseline is finalized,
Then `package.json` provides the required scripts (`dev`, `build`, `start`, `lint`, `lint:fix`, `format`, `format:check`, `typecheck`, `test`, `test:watch`, `test:coverage`, `test:e2e`, `api:sync`, `api:generate`, `prepare`) and they execute successfully on the configured Node/npm versions.

AC-4 (Lint/style architecture guardrails)
Given architecture and style rules in `docs/STANDARDS.md` and `AGENTS.md`,
When linting is run,
Then ESLint rules enforce no inline `style`, no conditional class logic in `className`/`cn`, max 200 lines for non-exempt component files, and restricted imports for views/shared components.

AC-5 (Hooks and commit policy)
Given local quality gates are mandatory,
When commit checks run,
Then Husky hooks (`pre-commit`, `commit-msg`, `pre-push`), lint-staged and commitlint block invalid commits without using `--no-verify`.

AC-6 (Repo-specific files and skeleton)
Given this web repo depends on the sibling API repo,
When setup is complete,
Then required files/folders exist and are configured (`scripts/api-sync.mjs`, `openapi/`, `src/lib/api/generated/`, `src/test/setup.ts`, `e2e/maestro/`, `.env.example`) and `api:sync` copies from `../turaco-api/openapi.json`.

AC-7 (T3 feature alignment)
Given T3 can generate optional stacks (for example auth, DB, RPC),
When options are selected,
Then each selected T3 option is either (a) kept with a documented purpose compatible with this repo architecture, or (b) removed/disabled with documented rationale, and no duplicate API data layer is introduced unintentionally.

AC-8 (Documentation alignment)
Given setup docs drive future agent runs,
When M0-01 is updated,
Then `docs/SETUP-M0.md`, `docs/PROGRESS.md`, and this spec accurately reflect the T3 baseline choices and verification outcomes.

AC-9 (Proof checklist passes)
Given the M0 setup proof checklist,
When verification is run,
Then `npm run format`, `npm run lint`, `npm run typecheck`, and `npm test` pass; bad-view and bad-message commits fail for expected reasons; a valid conventional commit passes; and a non-exempt file over 200 lines fails lint.

## Affected modules
- Root setup/config: `package.json`, `package-lock.json`, `.nvmrc`, `.gitignore`, `.env.example`, `README.md`
- Tooling config: `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `vitest.config.mts`, `.lintstagedrc.json`, `commitlint.config.mjs`, `.husky/*`
- Scripts and setup helpers: `scripts/api-sync.mjs`
- Test setup and baseline files: `src/test/setup.ts`, temporary sanity test, T3-generated starter files to keep/remove
- Documentation: `docs/SETUP-M0.md`, `docs/PROGRESS.md`, `docs/specs/M0-01-scaffold-and-tooling.spec.md`

## API contract
Not applicable: this slice does not implement feature endpoints. It only ensures the OpenAPI sync/generate pipeline is prepared for later slices.

## Data and transaction behavior
Not applicable: no business data model or transactional behavior is introduced in this slice.

## Authorization behavior
Not applicable for product behavior in M0-01. If the selected T3 baseline includes auth scaffolding, it must be treated as setup artifact only unless explicitly approved for use in milestone scopes.

## Error behavior
- Setup and verification commands fail with actionable CLI output when configuration is invalid.
- `api:sync` fails clearly when `../turaco-api/openapi.json` is missing.
- Hook failures block commit/push and report the failing rule/check.

## Observability behavior
Not applicable for product telemetry. Verification relies on command and hook outputs captured under Test evidence.

## Open questions
- Which exact `create-t3-app` options do you want enabled at scaffold time: auth, Prisma, tRPC, Drizzle, Tailwind (Tailwind assumed yes)?
- If auth is enabled in scaffold, do we keep it as dormant setup code or remove it to keep M2 on Better Auth only?
- If tRPC is enabled in scaffold, should it be removed immediately to avoid conflicting with the OpenAPI-generated client architecture?

## Assumptions
- This is a scope change to M0-01; previous implemented evidence is superseded once this spec is approved.
- Configuration/setup work remains test-first exempt (`Tests: n/a (configuration)`), but proof checks are still mandatory.
- npm remains the only package manager.

## Test evidence
Tests: n/a (configuration).

Pre-implementation plan:

| AC | Level | Artifact / command | Check |
|---|---|---|---|
| AC-1, AC-8 | Setup verification | `docs/SETUP-M0.md`, generated scaffold files | T3 command/options documented and reflected in files |
| AC-2, AC-3 | Setup verification | `package.json`, lockfiles, `.nvmrc` | npm-only lockfile policy and required scripts/engines match spec |
| AC-4, AC-9 | Static analysis | `npm run lint` | Guardrail rules trigger correctly on intentionally bad file |
| AC-3, AC-9 | Static analysis | `npm run typecheck` | Passes |
| AC-3, AC-9 | Unit test runner | `npm test` | Passes with baseline sanity coverage |
| AC-5, AC-9 | Git hooks | bad-view commit attempt | Commit blocked with expected lint errors |
| AC-5, AC-9 | Git hooks | bad-message commit attempt | Commit blocked by commitlint |
| AC-5, AC-9 | Git hooks | valid conventional commit | Commit succeeds |
| AC-9 | Static analysis | `npm run lint` with >200-line non-exempt file | Fails with `max-lines` |
| AC-6 | File checks | required setup paths/files | Required files/folders exist and `api:sync` path is correct |
