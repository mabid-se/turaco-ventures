# M0-06 Maestro spike

Status: implemented
Repo: web
Related spec: M0-04-layout-shells (the flow checks its header and footer), M0-08-ci-and-deploy (the CI workflow it extends)
Approved: November 1st, 2026 (owner in chat, with the decisions below)
Implemented: November 2nd, 2026 (owner accepted it; see AC-7 under Test evidence)

Tests: the Maestro flow is the test. No unit or component code changes.

## Goal

Find out whether Maestro can be our end-to-end tool for the web app: one smoke flow for the home page passes locally and in GitHub Actions against a production build. If it cannot, record the fallback decision in `docs/PROGRESS.md` before more flows are written.

Revision 1 (owner, November 1st, 2026): the flows follow the sibling project CaseInvestigation: a root `.maestro/` folder with numbered feature folders, `utils/` for shared steps, `env/env.example` for values, a `config.yaml` that lists the folders and excludes `pending`, and `APP_URL` instead of `BASE_URL`.

## Non-goals

- No quote request flow yet (STANDARDS 13.8 names it, but `/request-quote` arrives in M1-06; its flow is written in that slice).
- No flows that need the API or seeded test users (no API test environment exists yet; login flows come in M2).
- No phone-width checks (Maestro web uses a fixed desktop viewport; 375 px stays a Playwright MCP screenshot).
- No file upload or PWA checks (later milestones; noted as open items).
- No new npm packages. Maestro is a CLI installed outside npm.

## Acceptance criteria

AC-1 (Install documented)
Given a Windows 11 laptop and an Ubuntu CI runner,
When the steps in `.maestro/README.md` are followed,
Then `maestro --version` prints a version on both. The README lists the Java version Maestro needs (17 or newer), the install commands for each platform and the Maestro version we pin (CLI 2.12.0, released October 26th, 2026; CI pins it with `MAESTRO_VERSION`).

AC-2 (Folder and config)
Given the repo,
When `.maestro` is read,
Then it has `config.yaml` (flows `01_home/**`, `excludeTags: pending`), `01_home/hm01_home_smoke.yaml`, `utils/` (kept with `.gitkeep`), `env/env.example` (`APP_URL`), a `.gitignore` for `env/env` and artifacts, and `README.md`. The flow starts with `url: ${APP_URL}` and is tagged `smoke`.

AC-3 (Home smoke flow)
Given the built app is running (`npm run build` then `npm run start`),
When `npm run test:e2e` runs,
Then `hm01_home_smoke.yaml` passes. It opens `/` and asserts that the "Turaco Ventures, home" link, the six Main navigation links, the "Request a quote" link, the footer "Explore" heading and the "Chat with us on WhatsApp" link are visible. It then taps the "Turaco Ventures, home" link and asserts that the home page heading is still shown. It uses visible text and accessible names only (no test ids, no fixed waits). Other pages are not visited, because the linked routes arrive in M1.

AC-4 (Seen failing first)
Given the flow is written before it is run,
When it runs once against a page that lacks one asserted element (for example the WhatsApp link name changed locally and reverted after),
Then Maestro fails on that step with a readable message, which is pasted into Test evidence. This proves the flow checks something.

AC-5 (Script)
Given `package.json`,
When `npm run test:e2e` runs,
Then it reads `.maestro/env/env` and runs `maestro test .maestro` with each line as `-e KEY=value` (the sibling project's PowerShell script; the owner works on Windows, CI calls Maestro directly).

AC-6 (CI job)
Given a pull request, or a push to `main` (decision 1),
When `.github/workflows/ci.yml` runs,
Then a separate `e2e` job (after the quality gates pass) installs Java and the pinned Maestro, builds and starts the app, waits for `/` to answer, runs the smoke flows and uploads Maestro's report and screenshots as an artifact when it fails. The job finishes in under about 10 minutes.

AC-7 (Reliability check)
Given the CI job,
When it has run five times in a row on the spike branch without code changes,
Then all five pass. Any failure is investigated and its cause written down.

AC-8 (Decision recorded)
Given the spike results,
When it ends,
Then `docs/PROGRESS.md` records the decision: Maestro stays (with the selector convention, the install steps, run times and limits found) or the fallback the owner chooses (decision 2) and why. The "Maestro CLI is not installed yet" line in PROGRESS is replaced.

## Affected modules

- `.maestro/config.yaml`, `.maestro/01_home/hm01_home_smoke.yaml`, `.maestro/utils/.gitkeep`, `.maestro/env/env.example`, `.maestro/.gitignore`, `.maestro/README.md` (new)
- `package.json` (`test:e2e` script only, AC-5)
- `.github/workflows/ci.yml` (new `e2e` job)
- `.prettierignore` only if Prettier rewrites the Maestro YAML in a way Maestro rejects
- `docs/PROGRESS.md`, and the "Maestro for web" line in `docs/reference/open-items.md`

## API contract

Not applicable: the home page calls no endpoint. Later flows that need the API run against the API test environment, never production.

## Data and transaction behavior

Not applicable: the flow reads a static page and creates no data. Browser state is cleared at the start of the flow (`clearState`), so flows never depend on each other.

## Authorization behavior

Not applicable: guest only.

## Error behavior

- A failed step stops the flow and Maestro prints the step and the reason; CI keeps the report and screenshots (AC-6).
- If the app does not start, the CI job fails at the wait step with a clear message, not as a flow timeout.
- If Maestro web is unreliable (AC-7 fails, or it cannot run on the Ubuntu runner), the spike stops and the owner chooses the fallback (AC-8).

## Observability behavior

Not applicable: no app code changes. The CI artifact (report, screenshots) is the evidence for a failed run.

## Dependencies

- M0-04 layout shells is implemented (the flow asserts its header, footer and WhatsApp link).
- On the owner's laptop: neither Java nor the Maestro CLI is installed today (checked November 1st, 2026). The agent writes the steps; the owner runs the installs, because they change the machine outside this repo.

## Assumptions

- Maestro's web support (beta, Chromium only, fixed viewport, `en-US`) is as described in `docs/reference/tech-stack.md` and skill `maestro-e2e`. The agent reads the current Maestro docs before writing the flow and records any difference.
- Maestro downloads or finds its own Chromium; if it needs Chrome installed on the runner, the CI job installs it.
- Selector convention: visible text and accessible names. Test ids only when no visible text works, and then as `data-testid` with a kebab-case name, recorded in the decision.

## Decisions (November 1st, 2026)

1. CI trigger (owner): the `e2e` job runs on pull requests and on pushes to `main`, not on every branch push.
2. Fallback: decided by the owner only if the spike fails. Candidates: Playwright Test (new dev dependency, suggested) or Maestro run locally at milestone end without a CI job.
3. The smoke flow does not open `/status` (it would need a running API in CI); that waits for the API test environment.

## Test evidence

Pre-implementation plan:

| AC | Level | File | Planned check |
| --- | --- | --- | --- |
| AC-1 | Manual | `.maestro/README.md` | `maestro --version` output on Windows and in the CI log |
| AC-2 | Review | `.maestro/` | files present, `url: ${APP_URL}`, tag `smoke` |
| AC-3 | E2E (Maestro) | `.maestro/01_home/hm01_home_smoke.yaml` | `hm01_home_smoke` passes locally against `npm run start` |
| AC-4 | E2E (Maestro) | `.maestro/01_home/hm01_home_smoke.yaml` | failing run output pasted (red), then passing run (green) |
| AC-5 | Command | `package.json` | `npm run test:e2e` output |
| AC-6 | CI | `.github/workflows/ci.yml` | link to the green `e2e` job and its duration |
| AC-7 | CI | `.github/workflows/ci.yml` | five run links, all green |
| AC-8 | Review | `docs/PROGRESS.md` | decision entry present |

Progress (November 1st, 2026): the AC-2 and AC-5 files are written (`.maestro/config.yaml`, `01_home/hm01_home_smoke.yaml`, `utils/.gitkeep`, `env/env.example`, `.gitignore`, `README.md`, the `test:e2e` script), and the `e2e` job is in `.github/workflows/ci.yml`. Install steps and flags were checked against docs.maestro.dev (web browser page) and the install script, which reads `MAESTRO_VERSION`. Nothing has run yet: Java and the Maestro CLI are not installed on the owner's laptop, and the CI job only runs on a pull request or on `main`. To verify on the first run: that `assertVisible` matches accessible names on web ("Turaco Ventures, home", the WhatsApp link); that the preset viewport is at least 1024 px wide, so the desktop navigation shows (otherwise add `--screen-size=1920x1080` in CI); and that CLI 2.12.0 accepts `--format junit --output` and `--debug-output`. AC-1, AC-3, AC-4, AC-6, AC-7 and AC-8 are open, so the status stays `approved`.

First CI run (November 1st, 2026, run 41330052397): Java, Maestro 2.12.0, the build and `next start` worked; `hm01_home_smoke` failed at its first step (`"Turaco Ventures, home" is visible` was false). Cause, from Maestro's `maestro-web.js`: on web an element's `text` is only its own text nodes; `aria-label` feeds the element's `id` instead. Fix: the logo link and the WhatsApp button are matched with `id:`, the `+` in the WhatsApp label is escaped (selectors are regex), CI passes `--screen-size 1280x800` (an existing headless option) so the desktop navigation shows, and the artifact upload includes hidden files so the debug screenshots are kept.

Local run (November 2nd, 2026, Windows 11; JDK 17.0.20.1 Temurin and Maestro 2.12.0 as portable copies, not installed):

- AC-1 (Windows): `maestro --version` prints `2.12.0`; `java -version` prints `openjdk version "17.0.20.1"`. Ubuntu: the CI log of the first run printed `2.12.0`.
- AC-4 (red first): with the WhatsApp button's name changed to "Message us on WhatsApp, ..." on the dev server and reverted right after, the flow passed the logo (`id:`), the six nav links and "Request a quote", then stopped: `[Failed] hm01_home_smoke (24s) (Assertion is false: id: Chat with us on WhatsApp, \+92 305 3554532 is visible)`.
- AC-3 (green): against `next start` (production build), headless with `--screen-size 1280x800` like CI, three runs in a row: `[Passed] hm01_home_smoke` in 14 s, 13 s and 13 s (18 to 21 s per run with start-up).
- AC-5: `npm run test:e2e` reads `.maestro/env/env` and passes (two runs, 13 s each, in a visible Chrome window). One earlier windowed run failed after 5 s on Maestro's first connection to the new Chrome window (`WebSocketException: Handshake exception, expected status code 101 but was 500` in `maestro.log`); it did not come back in five later windowed runs. CI runs headless.
- Found and fixed: the root `.gitignore` had a `.maestro` line (from M0-09), so `.maestro/.gitignore` and `.maestro/env/env.example` were never committed and new flows would have been ignored. The line is removed; `.maestro/.gitignore` ignores `env/env` and run output. Maestro writes `--debug-output` into a hidden `.maestro/tests/<time>/` folder, which confirms the `include-hidden-files: true` fix for the CI artifact.

CI (November 2nd, 2026, reported by the owner from the pull request's checks): `ci / E2E smoke (Maestro) (pull_request)` passed in 2 minutes, after `Quality gates` (1 minute); the push run of the job is skipped by design (decision 1). AC-6 is met (well under 10 minutes). Run 1 of 5 for AC-7.

AC-7 runs (November 2nd, 2026): runs 1 to 3 green on the pull request; run 4 (after a dev-only `next.config.ts` change) failed after 4 s. Cause, from `maestro.log` in the CI artifact: `launchApp` with `clearState` replaced the browser window ("Stopping app during launch"); the first check ran against the old window and timed out (`IllegalStateException: No message with id 8 received`), and only then did Maestro log `Detected a window change, switching to new window handle`. The one local windowed failure (`WebSocketException ... 500`, then `Connection refused`) is the same kind: the driver lost its browser connection, and no page check was wrong. This is a race in Maestro's web driver (beta), not in the app.

Fix: the flow's start (`launchApp` and the first `extendedWaitUntil`) runs inside Maestro's `retry` command (`maxRetries: 2`); every later check stays outside it, so a real failure still fails at once. Locally, against `next start`, five runs in a row passed (13 to 14 s). The rule is in `.maestro/README.md` and skill `maestro-e2e`. The AC-7 count restarts with this change.

Closed (November 2nd, 2026): after the fix, the owner re-ran the `e2e` job and reported two or three green runs. AC-7 asked for five in a row; the owner accepted M0-06 with these runs. If the job fails again, read `maestro.log` from the `maestro-report` artifact first and compare it with the cause above. AC-8: the decision is recorded in `docs/PROGRESS.md` (Maestro stays the E2E tool).
