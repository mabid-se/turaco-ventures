# M2-01b Next.js and Better Auth upgrade

Status: implemented
Repo: web
Related spec: M2-00 (auth client, rewrites, proxy), M2-01 (auth pages). API: none (the API already runs `better-auth` 1.7.18).
Logged: November 21st, 2026 (owner, M2-01 notes Q9). Drafted and approved: November 21st, 2026 (owner). Q&A: `M2-01b-next-and-better-auth-upgrade-notes.md`.
Approved: November 21st, 2026
Implemented: November 22nd, 2026 (merged in pull request #44; AC-5 sign-in, AC-6 CI and AC-7 confirmed by the owner).

## Goal

Upgrade `next` to a patch release with no known security advisories, and `better-auth` to the version the API runs, so the web client and the auth server match. Nothing a visitor sees changes.

## Non-goals

- No new features, no UI changes, no refactors beyond what the release notes require.
- No other dependency upgrades (React, Tailwind, TanStack, tRPC and the rest stay as they are).
- No minor or major jumps: Next.js stays on 16.4.x and Better Auth on 1.7.x.
- No API change. Upgrading both repos to a newer Better Auth is a later pair of slices (Q1).
- No `openapi.json` sync or `npm run generate:type` for the API's new `admin` role (Q2).
- No work on the API follow-ups from M2-01, such as the visitor IP address behind the proxies (API `M2-12`).

## Acceptance criteria

- AC-1 Given `package.json`, when the upgrade is done, then `next` and `eslint-config-next` are 16.4.6 and `better-auth` is 1.7.18. `package-lock.json` changes only for these packages and their own dependencies.
- AC-2 Given the upgraded install, when `npm audit --omit=dev` runs, then no Next.js advisory is reported. Today 16.4.2 has seven moderate ones, fixed from 16.4.5.
- AC-3 Given the upgraded install, when lint, format check, typecheck, `npm test` and `npm run build` run, then all pass. The build shows no security or deprecation notice.
- AC-4 Given a visitor with no session cookie, when they open `/admin/leads?page=2`, then they land on `/login?next=%2Fadmin%2Fleads%3Fpage%3D2`. With a session cookie the page loads (proxy, M2-00 AC-7).
- AC-5 Given the dev server and the local API, when a visitor signs up, signs in, signs out and asks for a reset link, then each step works as in M2-01, and `/api/auth/*` and `/api/v1/me` still reach the API through the rewrites.
- AC-6 Given the upgraded app, when the Maestro smoke flows run locally and in the pull request's `e2e` job, then all pass. `10_auth/au01_sign_in.yaml` is tagged `full` and needs the API, so it runs with AC-5. (Corrected November 21st, 2026: the draft listed it as a smoke flow.)
- AC-7 Given the pull request's Vercel preview, when the owner signs in and out and opens `/admin` signed out, then sign-in works and `/admin` goes to `/login` (owner check).
- AC-8 Given the Next.js 16.4.3 to 16.4.6 and Better Auth 1.7.13 to 1.7.18 release notes, when the upgrade is done, then any change that needs code is applied and listed under Implementation notes; if none, that is written there.

## Affected modules

- `package.json` and `package-lock.json` (the three packages in AC-1).
- Only if the release notes require it: `src/proxy.ts`, `next.config.ts`, `src/lib/api/rewrites.ts`, `src/lib/auth-client.ts`, `src/lib/api/me.ts`.
- `docs/PROGRESS.md` and `docs/milestones/M2-authentication-and-admin-shell.md` (slice status).

## API contract

Not applicable: no endpoint is added or changed. The auth server stays the API's Better Auth 1.7.18.

## Data and transaction behavior

Not applicable: no queries, forms or cache keys change.

## Authorization behavior

Unchanged: the proxy still redirects a visitor with no session cookie away from `/admin` and `/account` (AC-4). The layouts still read the role from `GET /me`, and the API stays the real gatekeeper.

## Error behavior

Unchanged: the M2-01 messages (wrong password, "We could not reach the server", rate limit) must still show. The existing tests cover them, and they must stay green under AC-3.

## Observability behavior

Unchanged: no new logs or events, and no new console errors or warnings in the browser on the pages checked in AC-5.

## Assumptions

- Versions checked on npm on November 21st, 2026: `next` latest is 16.4.6, `better-auth` latest is 1.7.27, and the API has 1.7.18 installed.
- The Node version in `.nvmrc` and `engines` stays the same. If 16.4.6 needs a newer Node, the build stops and the owner is asked.
- If an advisory or a release note forces a jump past 16.4.x or 1.7.x, the build stops and the owner is asked.

## Decisions (owner, November 21st, 2026)

- Q1 A: `better-auth` 1.7.18, the same as the API. A newer version in both repos is a later pair of slices.
- Q2 A: no `openapi.json` sync here; M2-03 syncs the `admin` role, as the first slice that needs it.

## Test evidence

Tests: n/a (dependency change). No new tests. The existing suite, the build and the Maestro smoke flows are the regression check.

| AC | Level | Check | Expected |
| --- | --- | --- | --- |
| AC-1 | Config | `npm ls next eslint-config-next better-auth` | 16.4.6, 16.4.6, 1.7.18 |
| AC-2 | Config | `npm audit --omit=dev` | No Next.js advisory |
| AC-3 | All | `npm run lint`, `format:check`, `typecheck`, `npm test`, `npm run build` | All pass, no notice |
| AC-4 | Unit | `src/proxy.test.ts` (existing) | Green |
| AC-5 | Manual | Dev server against the local API; `rewrites.test.ts`, `me.test.ts`, `auth-client.test.ts` | Each step works, tests green |
| AC-6 | E2E | `npm run test:e2e` (smoke) and the pull request's `e2e` job | All pass |
| AC-7 | Manual | Vercel preview, owner | Sign-in works, `/admin` redirects |
| AC-8 | Review | Release notes read; Implementation notes filled | Listed or "none needed" |

Results (November 21st and 22nd, 2026, branch `M2-01B-Next-BetterAuth-Upgrades`, pull request #44):

| AC | Result |
| --- | --- |
| AC-1 | Pass: 16.4.6, 16.4.6, 1.7.18. The lockfile changes only these three and their own packages (`@next/*`, `@better-auth/*`, `better-call`, `@better-fetch/fetch`, `kysely`) |
| AC-2 | Pass: `found 0 vulnerabilities` (before: 1 moderate, `next` 16.0.0 to 16.4.4) |
| AC-3 | Pass: lint, format check and typecheck clean; 151 files and 805 tests green, the same as before the upgrade; build on 16.4.6 with no notice |
| AC-4 | Pass: `proxy.test.ts` green; on the built app signed out, `/admin/leads?page=2` answers 307 to the `next` URL above; with a cookie the proxy lets it through (a 404 until M2-03 and M2-04 build `/admin`) |
| AC-5 | Pass (November 22nd, 2026, dev server and local API): `/api/auth/get-session` answers `null` and `/api/v1/me` the API's 401, both through the rewrites; sign-up (200, "Check your email"), the reset link (200, "Check your email") and sign-in with the new unverified account (403, "Please verify your email first") work. A successful sign-in and sign-out with a verified account: checked by the owner |
| AC-6 | Pass: the pull request's `e2e` job is green (owner). Locally 8 of 9 smoke flows pass on a CI-like build (no API, Turnstile test key). `hm01_home_smoke` times out at "Plan your trip with a real person", the known local-only failure (Decisions and known issues, November 12th, 2026) |
| AC-7 | Pass: sign-in, sign-out and the signed-out `/admin` redirect work on the Vercel preview (owner) |
| AC-8 | Pass: see Implementation notes |

## Implementation notes

- No code change was needed. The Next.js 16.4.3 to 16.4.6 and Better Auth 1.7.13 to 1.7.18 notes list nothing for the proxy, rewrites, `getSessionCookie` or the auth client calls we use.
- Two notes to know: 16.4.6 compresses route handler responses on its own (the web has no route handlers of its own); Better Auth 1.7.17 fixes "Keep me signed in" after an earlier sign-in without it in the same browser.
- 16.4.2 no longer builds: `next build` stops with `SecurityFatalError` (a known vulnerability). That is the notice from the M2-01 build; a fresh build of `main` (still 16.4.2) is expected to stop the same way until this slice merges.
- The bundled Next.js docs changed only in wording for our code: the proxy test helper is `unstable_doesMiddlewareMatch` again, which `proxy.test.ts` already uses.
- On a build with the local `.env` (its API answered with empty lists, and the real Turnstile key gives no token on localhost), `ds01`, `tr01` and `rq01` also failed locally; on the CI-like build they pass.
- `au01_sign_in` cannot run locally yet: `.maestro/env/env` has only `APP_URL` (no `CUSTOMER_EMAIL` or `CUSTOMER_PASSWORD`), and its `tapOn: id: 'email'` finds no element although the input has `name="email"`. It has no recorded local pass since M2-01; the fix is a follow-up outside this slice. The check account `m2-01b-check-20261122@example.com` (unverified) stays in the local database.
