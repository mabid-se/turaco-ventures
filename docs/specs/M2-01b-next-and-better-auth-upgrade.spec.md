# M2-01b Next.js and Better Auth upgrade

Status: approved
Repo: web
Related spec: M2-00 (auth client, rewrites, proxy), M2-01 (auth pages). API: none (the API already runs `better-auth` 1.7.18).
Logged: November 21st, 2026 (owner, M2-01 notes Q9). Drafted and approved: November 21st, 2026 (owner). Q&A: `M2-01b-next-and-better-auth-upgrade-notes.md`.
Approved: November 21st, 2026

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
- AC-6 Given the upgraded app, when the Maestro smoke flows run locally and in the pull request's `e2e` job, then all pass (including `10_auth/au01_sign_in.yaml`).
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
