# Maestro E2E Tests

Maestro end-to-end flows for the Turaco Ventures web app (spec `docs/specs/M0-06-maestro-spike.spec.md`).
Web support is beta: Chromium only (downloaded by Maestro on the first run), the `en-US` locale, and a preset
viewport unless `--screen-size 1280x800` is passed (headless only; CI passes it so the desktop navigation shows). Phone widths are checked with Playwright screenshots, not here.

## Setup

1. Install Java 17 or newer, for example `winget install EclipseAdoptium.Temurin.21.JDK`.
2. Install the Maestro CLI 2.12.0 (pinned): download `maestro.zip` from
   <https://github.com/mobile-dev-inc/maestro/releases/tag/cli-2.12.0>, extract it to `C:\maestro`, add
   `C:\maestro\bin` to `PATH` and open a new terminal. `maestro --version` prints `2.12.0`.
   On Linux and in CI: `MAESTRO_VERSION=2.12.0 curl -fsSL "https://get.maestro.mobile.dev" | bash`.
3. Create `.maestro/env/env` from the example:

   ```powershell
   Copy-Item .maestro/env/env.example .maestro/env/env
   ```

   The `env` file is gitignored. Test credentials go there later (M2), never in a flow.

4. Start the app: `npm run build` and `npm run start` (or `npm run dev`).

## Run

```powershell
npm run test:e2e
```

Or one folder or flow:

```powershell
$envArgs = Get-Content .maestro/env/env | Where-Object { $_ -and $_ -notmatch '^#' } | ForEach-Object { "-e", $_ }
maestro test .maestro/01_home @envArgs
maestro test .maestro/01_home/hm01_home_smoke.yaml @envArgs
```

## Environment Variables

- `APP_URL` - Application URL.
- `CUSTOMER_EMAIL`, `CUSTOMER_PASSWORD` - a seeded, verified customer on the test API, for `10_auth` (spec M2-01). `au03_profile.yaml` (spec M2-07) needs a password of 8 characters or more; it saves a city and puts Lahore back, and changes the password to the same one.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` - a seeded super admin on the test API with at least one New lead, for `11_admin` (spec M2-05).
- `STAFF_SALES_NAME` - a seeded sales person who is not the super admin, for `11_admin/ad02_staff.yaml` (spec M2-06); the flow changes their role and puts it back.
- `STAFF_SALES_PHONE` - that sales person's main phone as typed (`0333 4445566`), for `11_admin/ad02_staff.yaml` (spec M2-15); the flow finds them by it.
- `STAFF_OPERATIONS_NAME` - a seeded, active operations person, for `11_admin/ad14_trip_runs.yaml` (spec M6-09); the flow puts them on the run it makes, then archives the run.
- `ROLE_ADMIN_EMAIL`, `ROLE_ADMIN_PASSWORD`, `ROLE_SALES_*`, `ROLE_OPERATIONS_*`, `ROLE_ACCOUNTS_*` - one test account per staff role, for `10_auth/au04_staff_roles.yaml` (spec M7-05 AC-2). Add them once on the dev database (Staff, Invite); in CI the API test seed makes them.

## Critical flows (spec M7-05)

The five journeys the business depends on carry the tag `critical`: quote sent and found in Leads (`rq02`), sign in as
the customer (`au01`) and as every staff role (`au04`), create quotation (`ad09`), add expense (`ad15`), record payment
(`ad18`). They need a running API and the accounts above, and they make data, so run them only on the dev or test
database, never Production. Each archives what it makes, so a second run passes too.

```powershell
npm run test:e2e:critical
```

The local API must accept the website's Turnstile token: with the always-pass test site key in the web `.env`, the API
needs Cloudflare's always-pass test secret, or the quote send answers 400.

In GitHub they run every night and by "Run workflow", against a throwaway database (not on pull requests, which keep
the smoke flows). That workflow comes after the API test seed (API `M7-10-e2e-test-seed`).

## Conventions

- One numbered folder per feature (`01_home`, later `02_request_quote`), one journey per file with a prefix and number
  (`hm01_home_smoke.yaml`). Add new folders to `config.yaml`.
- Shared steps (for example a login) go in `utils/` and are used with `- runFlow: ../utils/<name>.yaml`.
- Tags: `smoke` runs in CI on pull requests (not on `main`, spec M2-16); `pending` marks stubs and is excluded.
- Start every flow with the start-up guard: `launchApp` (clearState) and the first `extendedWaitUntil` inside `retry` (maxRetries 2), as in `hm01_home_smoke.yaml`. With clearState, Maestro web swaps the browser window and the first check can hit the old one; only the start is retried, so a real failure still fails the flow. Wait with `extendedWaitUntil` or `assertVisible`, never a
  fixed sleep. Prefer visible text and accessible names; use `data-testid` only when neither works.
- On web, `text:` (and a bare string) matches only an element's own text, not text in child elements and not `aria-label`. Match an `aria-label` with `id:` (Maestro reads the id, then aria-label, name, title, for, data-testid). Selectors are regular expressions: escape `+ . ( ) ?` (`'WhatsApp, \+92'`).
