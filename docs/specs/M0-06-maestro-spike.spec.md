# M0-06 Maestro spike

Status: draft
Repo: web
Related spec: M0-04-layout-shells (the flow checks its header and footer), M0-08-ci-and-deploy (the CI workflow it extends)

Tests: the Maestro flow is the test. No unit or component code changes.

## Goal

Find out whether Maestro can be our end-to-end tool for the web app: one smoke flow for the home page passes locally and in GitHub Actions against a production build. If it cannot, record the fallback decision in `docs/PROGRESS.md` before more flows are written.

## Non-goals

- No quote request flow yet (STANDARDS 13.8 names it, but `/request-quote` arrives in M1-06; its flow is written in that slice).
- No flows that need the API or seeded test users (no API test environment exists yet; login flows come in M2).
- No phone-width checks (Maestro web uses a fixed desktop viewport; 375 px stays a Playwright MCP screenshot).
- No file upload or PWA checks (later milestones; noted as open items).
- No new npm packages. Maestro is a CLI installed outside npm.

## Acceptance criteria

AC-1 (Install documented)
Given a Windows 11 laptop and an Ubuntu CI runner,
When the steps in `e2e/maestro/README.md` are followed,
Then `maestro --version` prints a version on both. The README lists the Java version Maestro needs, the install commands for each platform and the Maestro version we pin.

AC-2 (Folder and config)
Given the repo,
When `e2e/maestro` is read,
Then it has `config.yaml` (flow paths `flows/*`), `flows/home-smoke.yaml`, an empty `subflows/` folder kept with `.gitkeep`, and `README.md`. The flow starts with `url: ${BASE_URL}` and is tagged `smoke`.

AC-3 (Home smoke flow)
Given the built app is running (`npm run build` then `npm run start`),
When `npm run test:e2e` runs,
Then `home-smoke.yaml` passes. It opens `/` and asserts that the "Turaco Ventures, home" link, the six Main navigation links, the "Request a quote" link, the footer "Explore" heading and the "Chat with us on WhatsApp" link are visible. It then taps the "Turaco Ventures, home" link and asserts that the home page heading is still shown. It uses visible text and accessible names only (no test ids, no fixed waits). Other pages are not visited, because the linked routes arrive in M1.

AC-4 (Seen failing first)
Given the flow is written before it is run,
When it runs once against a page that lacks one asserted element (for example the WhatsApp link name changed locally and reverted after),
Then Maestro fails on that step with a readable message, which is pasted into Test evidence. This proves the flow checks something.

AC-5 (Script)
Given `package.json`,
When `npm run test:e2e` runs,
Then it calls Maestro on `e2e/maestro` with `BASE_URL` defaulting to `http://localhost:3000`, and `npm run test:e2e -- --include-tags smoke` runs only smoke flows.

AC-6 (CI job)
Given a push (or a pull request, see open question 1),
When `.github/workflows/ci.yml` runs,
Then a separate `e2e` job (after the quality gates pass) installs Java and the pinned Maestro, builds and starts the app, waits for `/` to answer, runs the smoke flows and uploads Maestro's report and screenshots as an artifact when it fails. The job finishes in under about 10 minutes.

AC-7 (Reliability check)
Given the CI job,
When it has run five times in a row on the spike branch without code changes,
Then all five pass. Any failure is investigated and its cause written down.

AC-8 (Decision recorded)
Given the spike results,
When it ends,
Then `docs/PROGRESS.md` records the decision: Maestro stays (with the selector convention, the install steps, run times and limits found) or the fallback chosen by the owner (open question 2) and why. The "Maestro CLI is not installed yet" line in PROGRESS is replaced.

## Affected modules

- `e2e/maestro/config.yaml`, `e2e/maestro/flows/home-smoke.yaml`, `e2e/maestro/subflows/.gitkeep`, `e2e/maestro/README.md` (new)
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

## Open questions

1. CI trigger: the e2e job adds a build, a server start and a browser run (probably 3 to 6 minutes). Run it on every push like the other checks, or only on pull requests and on `main`? If the repo is private, GitHub's free plan has 2,000 Actions minutes a month.
2. Fallback if Maestro web fails the spike: (a) Playwright Test (`@playwright/test`, a new dev dependency; the Playwright MCP is already used for screenshots, and it can also check phone widths), or (b) keep Maestro but run it only locally at the end of each milestone, with no e2e job in CI. I suggest (a). Which do you prefer, so the decision in AC-8 is quick?
3. Should the smoke flow also open `/status` and check "API: ok"? That needs a running API in CI. I suggest not now; it fits better once the API has a test environment.

## Test evidence

Pre-implementation plan:

| AC | Level | File | Planned check |
| --- | --- | --- | --- |
| AC-1 | Manual | `e2e/maestro/README.md` | `maestro --version` output on Windows and in the CI log |
| AC-2 | Review | `e2e/maestro/` | files present, `url: ${BASE_URL}`, tag `smoke` |
| AC-3 | E2E (Maestro) | `e2e/maestro/flows/home-smoke.yaml` | `home-smoke` passes locally against `npm run start` |
| AC-4 | E2E (Maestro) | `e2e/maestro/flows/home-smoke.yaml` | failing run output pasted (red), then passing run (green) |
| AC-5 | Command | `package.json` | `npm run test:e2e` and `npm run test:e2e -- --include-tags smoke` output |
| AC-6 | CI | `.github/workflows/ci.yml` | link to the green `e2e` job and its duration |
| AC-7 | CI | `.github/workflows/ci.yml` | five run links, all green |
| AC-8 | Review | `docs/PROGRESS.md` | decision entry present |
