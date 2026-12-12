# M7-05 Maestro critical flows

Status: approved
Approved: December 12th, 2026 (owner, in chat: "Approved"). Notes: `M7-05-maestro-critical-flows-notes.md`.
Repo: web
Related spec: API `M7-10-e2e-test-seed` (not drafted yet; built first); web `M0-06` (Maestro), `M2-16` (CI smoke run)
Drafted: December 12th, 2026, together with `M7-04-error-pages`. Owner's answers the same day: Q1 A, Q2 A.

## Goal

The five journeys the business depends on are each covered by one Maestro flow against a real API, and they run
in CI every night, so a change that breaks them is caught before launch and after it.

## Non-goals

- New screens or behavior: the flows check what is already built.
- Phone-size runs: CI runs at 1280 x 800; phones are checked with Playwright screenshots (M7-06).
- Load or security testing; flows for every admin page (the other `full` flows stay as they are).

## Where we are

| Journey | Flow today | Gap |
|---|---|---|
| Quote request | `rq01` (smoke) | Without an API it accepts the failure toast; nothing proves a lead is made |
| Sign in per role | `au01` (customer); super admin inside `ad` flows | admin, sales, operations, accounts have none |
| Create quotation | `ad09` (full) | none |
| Add expense | `ad15` (full) | none |
| Record payment | `ad18` (full) | none |

## Acceptance criteria

- AC-1 Given the test API, when a visitor sends the quick quote with a unique name, then "Thank you, we have your
  request" shows, and a super admin who signs in finds that name in the Leads inbox.
- AC-2 Given a test account for each staff role, when each signs in, then they land on `/admin` and the sidebar shows
  their items only (sales sees Leads but not Reports; accounts sees Reports but not Leads; operations sees
  Trip runs but not Leads; admin sees Reports but not Staff; super admin sees Staff). Then they sign out.
- AC-3 Given the customer account, when they sign in, then they land on the home page with the account menu,
  never `/admin`, and sign out (`au01` as it is).
- AC-4 Given `ad09`, `ad15`, `ad18`, then they pass unchanged against the test API (create quotation, add expense,
  record payment).
- AC-5 Given AC-1 to AC-4, then each of these flows carries the tag `critical`, and `npm run test:e2e:critical`
  runs only them.
- AC-6 Given any critical flow runs twice on the same database, then it passes both times: it makes unique names
  and archives what it creates, as `ad18` does.
- AC-7 Given the critical workflow, when it runs (every night, or by "Run workflow" in GitHub), then it starts
  the API on an empty throwaway database filled by the API test seed, builds the web and runs AC-5's flows.
  A failure emails the owner and keeps the Maestro report as a CI download. Pull requests keep the smoke run only.
- AC-8 Given `.maestro/README.md` and `.maestro/env/env.example`, then they list the new role accounts and how to run
  the critical flows locally and in CI.

## Affected modules

- `.maestro/08_request_quote/` (new `rq02` full flow), `.maestro/10_auth/` (new role sign-in flows),
  `ad09`, `ad15`, `ad18`, `au01` (tag only), `.maestro/utils/` (a shared sign-in step), `.maestro/env/env.example`.
- `package.json`: script `test:e2e:critical`. `.github/workflows/e2e-critical.yml` (new, AC-7).
- `.maestro/README.md`, `docs/reference/deployment.md` (CI secrets, if any).

## API contract

No endpoint is added or changed; the flows use the screens' existing calls.
API `M7-10-e2e-test-seed` comes first: one account per role plus a customer, and the starter content.
It runs only on a database whose name ends in `_test` and refuses any other.

## Data and transaction behavior

| Where the flows run | Database | What stays behind |
|---|---|---|
| CI (nightly, on demand) | a temporary Postgres inside the GitHub runner | nothing: deleted after the run |
| The owner's laptop | the Neon dev database `turaco_dev` (the local API's `.env`) | archived test rows, test leads |
| Never | Production | - |

- Each flow archives what it makes (AC-6); none depends on another flow's data.

## Authorization behavior

- AC-2 checks the menu each role sees; the API stays the real gatekeeper (its M7-03 role matrix covers every route).
- Locally the owner adds the four test staff on the dev database once (Q2 A) and puts them in `.maestro/env/env`.
- CI passwords live in GitHub secrets, never in a flow or the repo.

## Error behavior

- A flow fails on the first missing text, with the screenshot in the report. Only the start-up guard retries.
- If the API does not start in CI, the job stops with its log before any flow runs.

## Observability behavior

Not applicable: no reporting changes. Sentry is off in CI (no DSN, M7-03 AC-1).

## Decisions (owner, December 12th, 2026)

- Q1 A: a separate workflow starts Postgres and the API repo and runs the critical flows nightly and on demand,
  not on every pull request (that would add about 10 minutes to each). Needs a GitHub token that reads the API repo.
- Q2 A: in CI the API test seed makes the role accounts; on the laptop the owner adds them by hand.

## Test evidence

Tests: the Maestro flows are the tests. Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1 | E2E | `.maestro/08_request_quote/rq02_quote_request_sent.yaml` | quote sent; lead in inbox |
| AC-2 | E2E | `.maestro/10_auth/au04_staff_roles.yaml` | each role signs in, sees its menu |
| AC-3 | E2E | `.maestro/10_auth/au01_sign_in.yaml` | customer signs in and out |
| AC-4 | E2E | `ad09`, `ad15`, `ad18` | pass against the test API |
| AC-5 | Script | `npm run test:e2e:critical` | runs only the `critical` flows |
| AC-6 | E2E | the critical run, twice | second run passes |
| AC-7 | CI | `e2e-critical.yml`, run by hand | green, report kept on failure |
| AC-8 | Review | README and env example | lists accounts and commands |

Progress (December 12th, 2026; the flows are the tests, so red and green are Maestro runs):

- Built: `rq02`, `au04`, the shared staff sign-in and sign-out steps, the `critical` tag on six flows,
  `npm run test:e2e:critical`, README and env example (AC-5, AC-8 done).
- `rq02` ran locally up to the send: every step passed; the local API answered 400 at its Turnstile check
  (web test site key, API secret not the matching test secret). No lead was saved. The sign-in half is not run yet.
- Waiting: the owner's role accounts and `ADMIN_*` in `.maestro/env/env` (AC-1 to AC-4, AC-6), and API
  `M7-10-e2e-test-seed` before `e2e-critical.yml` (AC-7). The CI run needs Cloudflare's always-pass test secret
  in the API, as the smoke run uses the always-pass site key.
