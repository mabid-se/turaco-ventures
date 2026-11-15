# M0-15 Public form environment (Turnstile site key)

Status: implemented (verified November 15th, 2026; merged in pull request #21)
Repo: web
Related spec: API M1-04-quote-request-and-contact (implemented November 6th, 2026; guide `turaco-api/docs/reference/public-form-setup.md`)

Tests: n/a (environment configuration and docs). Evidence is command output (see Test evidence).

## Goal

Line the web app's environment up with the API's public form setup, so the quote and contact form slices (M1-02, M1-05, M1-06) can render Cloudflare Turnstile without further configuration work: the web declares and validates the public site key, documents which value goes where locally, in Vercel Production and in Vercel Preview, and how it pairs with the API's `TURNSTILE_SECRET_KEY` on Render.

## Non-goals

- No Turnstile widget, script loading, honeypot field, `submissionKey` handling or form code (M1-06 and M1-02 build them against the generated client).
- No API client sync (`npm run generate:type`); the forms' slices do that.
- No change to the local `.env` file. It holds real values; the agent never reads or writes it. The owner adds the new key by hand (see Rollout).
- No change to the API repo; its `.env.example` and `render.yaml` already declare `TURNSTILE_SECRET_KEY`.
- No CI change; the e2e job gets the test key in M1-06 (see Decisions).

## Acceptance criteria

- AC-1 Given `.env.example`, when a developer copies it to `.env`, then it contains `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set to Cloudflare's always-pass test site key `1x00000000000000000000AA`, with a comment that names the matching API secret, the real-key rule for production and the redeploy rule; every other variable keeps its current value.
- AC-2 Given `src/env.js`, when the app boots, then `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is validated in `client` as an optional non-empty string and listed in `runtimeEnv`; an empty value counts as unset (`emptyStringAsUndefined`).
- AC-3 Given the variable is not set (CI, a fresh clone, the Maestro build), when `npm run build` runs, then the build succeeds, because no code reads the key until M1-06 (M1-06 decides the missing-key behavior of the widget).
- AC-4 Given the web repo, when `src/`, `.env.example` and the CI workflow are searched for a declaration of `TURNSTILE_SECRET_KEY` or any `NEXT_PUBLIC_*SECRET*` variable, then none exists; the secret's name appears only in comments and docs, as an API (Render) variable.
- AC-5 Given `docs/reference/deployment.md`, when it is read, then its Vercel table lists `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (Production only: the real site key; no Preview value, see Decisions) and a Turnstile section explains: one widget, its hostnames, the site key goes to Vercel and the secret to Render, the local pairing table (empty secret skips the check, test secret plus test site key exercises it, the always-fail pair tests errors), redeploy after a change, and the `CORS_ORIGINS` link.
- AC-6 Given the environment lists in `docs/requirements-full.md` (section 5), `docs/reference/project-structure.md` and `docs/SETUP-M0.md` (4.11), when they are compared with `.env.example`, then they name the same variables.
- AC-7 Given the changes, when `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and `npm run build` run, then all pass.

## Affected modules

- `.env.example`
- `src/env.js`
- `docs/reference/deployment.md`
- `docs/requirements-full.md` (section 5, environment variables line)
- `docs/reference/project-structure.md` (environment variables line)
- `docs/SETUP-M0.md` (4.11, `.env.example` block)
- `docs/PROGRESS.md`

## API contract

Not applicable: no endpoint is called in this slice. For the form slices: `POST /api/v1/public/quote-requests` (body adds `turnstileToken` and a browser-generated UUID `submissionKey`) and `POST /api/v1/public/contact` (body adds `turnstileToken`), both with the hidden `website` honeypot sent as an empty string; `400` for a failed token or filled honeypot, `409` for an open duplicate quote request, `429` after five requests per hour per IP and route (API M1-04).

## Data and transaction behavior

Not applicable: no data changes. `NEXT_PUBLIC_*` values are inlined at build time, so a changed key needs a Vercel redeploy.

## Authorization behavior

Not applicable: no routes or roles change. The site key is public by design; the API's secret is the real check.

## Error behavior

- A key present but empty is treated as unset; a wrong type fails env validation at boot with t3-env's message.
- Mismatched pairs (documented in deployment.md): a test site key against the real production secret makes every form `400`; a real site key on a hostname missing from the widget fails in the widget. Both appear in the troubleshooting table.

## Observability behavior

Not applicable: nothing new is logged. The site key may appear in page source; the secret and tokens never reach the web repo or its logs.

## Rollout (owner, by hand)

1. Local `.env`: add `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` (the agent does not open `.env`).
2. Cloudflare: create the widget (Add widget manually, Managed mode) with `turacoventures.vercel.app` (and the custom domain later); copy both keys.
3. Render (`turaco-api`): set `TURNSTILE_SECRET_KEY` to the real secret before go-live #1.
4. Vercel: set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` for Production only, with the real site key (done by the owner, November 6th, 2026). No redeploy is needed until a form reads the key.

## Decisions (owner, November 6th, 2026)

- The spec ID stays `M0-15` (foundation configuration, like M0-08), although M0 is otherwise closed.
- CI: the Maestro `e2e` job gets `NEXT_PUBLIC_TURNSTILE_SITE_KEY: 1x00000000000000000000AA` in M1-06, together with the first form flow; M0-15 leaves CI unchanged.
- Vercel: the real site key, copied from the Cloudflare widget, is set for Production only. Preview has no key, so forms on preview deployments do not submit (preview origins are also not in the API's `CORS_ORIGINS`, and a preview submission would create a real lead); forms are tested against a local API. Revisit when a staging API exists.
- Guarding against a test or missing site key on the live site (fail the Vercel Production build, a smoke submission after go-live, alerting on Turnstile failures) moves to M1-06 and M7, when the forms read the key. M0-15 adds no guard.
- Note (owner, November 12th, 2026; spec M1-02 Decision 3): the contact form of M1-02 is the first form flow, so the `e2e` job's test site key comes with M1-02 instead of M1-06. M1-02 also sets the form's behavior without a key: outside a production build it sends the dummy token `XXXX.DUMMY.TOKEN.XXXX`; a production build without the key (a Vercel preview) shows the form as unavailable with the WhatsApp link, which keeps the preview rule above. The build check and the go-live guards stay in M1-06 and M7.

## Test evidence

Tests: n/a (environment configuration and docs; test-first exempt per AGENTS.md workflow item 3). Checked November 15th, 2026, on `main` at `9693e5b`:

| AC   | Check | Result |
| ---- | ----- | ------ |
| AC-1 | review `.env.example` | Pass: `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` with a comment naming `TURNSTILE_SECRET_KEY` (API only), the real key for Vercel Production and the pairing table in `deployment.md`; the other variables are unchanged. |
| AC-2 | review `src/env.js`; `npm run typecheck` | Pass: `z.string().min(1).optional()` in `client`, listed in `runtimeEnv`, `emptyStringAsUndefined: true`; typecheck clean. |
| AC-3 | `npm run build` with the variable unset | Pass: `NEXT_PUBLIC_TURNSTILE_SITE_KEY= npm run build` succeeds, and CI's `npm run build` runs without the key. Since M1-02 and M1-06 the forms read the key; only a Vercel Production build stops without the real key (M1-06 AC-11, `turnstileKeyProblem`), as the Decisions planned. |
| AC-4 | `git grep -n -E "^\s*(TURNSTILE_SECRET_KEY\|NEXT_PUBLIC_[A-Z_]*SECRET[A-Z_]*)\s*[:=]" -- src .env.example .github` returns nothing | Pass: no match (exit 1). |
| AC-5 | docs review of `docs/reference/deployment.md` | Pass: the Vercel table lists the key; the "Cloudflare Turnstile (public forms)" section covers the widget and hostnames, site key to Vercel and secret to Render, the local pairing table with the always-fail pair, redeploy, Production only (no Preview key) and `CORS_ORIGINS`. |
| AC-6 | docs review against `.env.example` | Pass: `docs/SETUP-M0.md` 4.11 lists the same six variables; `docs/requirements-full.md` section 5 and `docs/reference/project-structure.md` name the three `NEXT_PUBLIC_*` variables, sum up the rest as "Better Auth client settings" and point to `.env.example` for the full list. |
| AC-7 | `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, `npm run build` | Pass: all clean; 128 test files, 687 tests. |
