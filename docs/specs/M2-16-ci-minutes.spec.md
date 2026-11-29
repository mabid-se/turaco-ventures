# M2-16 Fewer CI minutes

Status: approved
Repo: web
Related spec: M0-08-ci-and-deploy, M0-06-maestro-spike; API `M3-08-ci-minutes` (same changes in the API repo, Q4)
Approved: November 30th, 2026 (owner in chat: "go for implementation")

Tests: n/a (CI configuration). Evidence is GitHub Actions runs and their durations.

## Goal

Cut the GitHub Actions minutes that `ci.yml` uses on each pull request and merge, without losing any check that protects `main`.

## Non-goals

- No change to what the checks test: lint, format check, typecheck, unit tests, build and the Maestro smoke flows stay.
- No faster tests by rewriting tests or splitting them across runners (more runners cost more minutes).
- No change to Vercel; its preview and production builds do not use Actions minutes.
- No change to the Husky hooks.
- No new npm package. Only GitHub's own `actions/cache` is added.

## Owner checks (before the build)

| # | Where | What to tell me |
| - | ----- | --------------- |
| 1 | Repo, Settings, General, Danger zone | Public or private. Public repos use standard runners for free, so minutes only matter for private repos. |
| 2 | Account Settings, Billing and licensing, Usage | Actions minutes this month, by repo (the before number for both repos). |
| 3 | Repo, Settings, Branches or Rules | Any rule on `main` that requires a status check. Q2 needs none (Error behavior). |
| 4 | Actions tab, pull request #58 | How long "Quality gates" and "E2E smoke" took, and whether each push ran twice. This is the "before" number. |

## Acceptance criteria

- AC-1 Given a branch with an open pull request, when the owner pushes to it, then CI starts one run (the pull request run), not two. Today the push and the pull request each start a run.
- AC-2 Given a branch with no pull request yet, when the owner pushes to it, then CI does not run; the Husky hooks have already checked each commit (Q1).
- AC-3 Given a merge to `main`, when CI runs, then the quality gates run and the smoke flows do not; the pull request already ran them (Q3).
- AC-4 Given a pull request run, when the quality gates pass, then the smoke flows run in the same job on the same install and build. Today a second job installs and builds again.
- AC-5 Given a second run on the same lockfile, when it builds, then the Next.js build cache and the Maestro install come from the Actions cache.
- AC-6 Given a run that hangs, when it passes 20 minutes, then GitHub stops it. Today the quality job has no limit (GitHub's default is 6 hours).
- AC-7 Given a pull request or a merge that only changes Markdown files, `docs/` or `.claude/`, when it is pushed, then CI does not run (Q2). Mockups in `docs/design/mockups` count as code, because the unit tests read them.
- AC-8 Given a newer push to the same pull request, when the older run is still going, then the older run is cancelled (kept from today).
- AC-9 Given the docs, when they describe CI, then they say "pull requests and `main`", not "every push".

## Affected modules

- `.github/workflows/ci.yml`
- Docs that say "every push": `docs/requirements-full.md`, `docs/STANDARDS.md`, `docs/milestones/M0-foundations.md`, `docs/reference/deployment.md`, `docs/prompts/README.md` (M0-08 row), `.claude/skills/maestro-e2e/SKILL.md`, `.maestro/README.md`
- `docs/PROGRESS.md`, `docs/milestones/M2-authentication-and-admin-shell.md`

## API contract

Not applicable: no endpoint is used or changed.

## Data and transaction behavior

Not applicable: no app data. Caches are keyed by the lockfile and the Maestro version, so a dependency change starts a fresh cache.

## Authorization behavior

Not applicable: no routes or roles change. The workflow keeps `permissions: contents: read`.

## Error behavior

- A failing step fails the run with its step name, as today.
- A failing smoke flow still uploads the Maestro report, debug output and server log.
- A missing or stale cache only makes the run slower; it never fails it.
- A required status check on `main` would block every docs-only pull request, because the skipped run never reports (AC-7). If owner check 3 finds one, the owner removes it before this slice merges.
- The "E2E smoke (Maestro)" check name goes away, because the smoke flows join the quality job (AC-4).

## Observability behavior

- Each run shows its steps and timings in the Actions tab.
- The pull request for this slice records the before and after minutes (Test evidence).
- No secrets are printed. The only environment values are public (app URL, Turnstile test key).

## Decisions (owner, November 30th, 2026)

- Q1 A: CI runs only for pull requests and `main`, not for branch pushes without a pull request.
- Q2 A: docs-only changes skip CI; mockups still count as code.
- Q3 A: the smoke flows run on pull requests only, not after the merge to `main`.
- Q4 A: the API repo gets the same changes in its own slice, API `M3-08-ci-minutes`.

## Assumptions

- GitHub bills each job rounded up to the next minute, so one job instead of two also saves the rounding (AC-4).
- Markdown stays formatted without CI, because lint-staged runs Prettier on each commit (Q2).

## Test evidence

Tests: n/a (CI configuration, test-first exempt). Planned checks:

| AC | Check | Where |
| -- | ----- | ----- |
| AC-1 | One push to this slice's pull request starts one run | Actions tab |
| AC-2 | A push to a branch with no pull request starts no run | Actions tab |
| AC-3 | The merge to `main` runs the quality gates, no smoke flows | Actions tab |
| AC-4 | The pull request run has one job with the smoke flows after the build | Actions tab |
| AC-5 | The second run shows cache hits for the Next.js cache and Maestro | Run log |
| AC-6 | The job shows `timeout-minutes: 20` | `ci.yml` review |
| AC-7 | A docs-only commit on the pull request starts no run | Actions tab |
| AC-8 | Two quick pushes: the first run shows "cancelled" | Actions tab |
| AC-9 | No "every push" left in the listed docs | `grep` |
| All | Before (owner check 4) and after minutes for one pull request | Pull request text |

Local checks (November 30th, 2026): lint exit 0; format check clean; typecheck exit 0 (after `npx next typegen` cleared stale `.next/types` from the M2-06 branch); `npm test` 176 files, 1032 tests passed; `ci.yml` parses as YAML (one job, 18 steps, `timeout-minutes: 20`). The Actions checks in the table wait for this slice's pull request.

## Implementation notes

- The smoke flow steps run only on `pull_request`; the Turnstile test key moved to the build step, since one build now serves both.
- The path filter lists `.*` and `.*/**` as well as `**`. GitHub's docs do not say whether `**` matches dot folders such as `.maestro`.
- The Next.js cache key follows the Next.js CI caching guide and is computed before `npm ci`, so it never hashes `node_modules`.
- The Maestro cache keeps `~/.maestro` except its `tests` logs, keyed by `MAESTRO_VERSION`; on a hit the install step is skipped.
