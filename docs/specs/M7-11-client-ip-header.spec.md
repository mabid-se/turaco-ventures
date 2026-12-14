# M7-11 Client IP header

Status: implemented
Approved: December 14th, 2026 (owner, in chat: "approved all"; Q1 taken as the recommended A after the owner
asked what it is for, Q2 A).
Implemented: December 14th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: API `M2-12-client-ip-behind-proxies` (implemented November 22nd, 2026); web `M7-08-visitor-log` and
`M7-09-refused-requests-and-ip-blocks` (same release, they need the real address).
Drafted: December 13th, 2026 (logged the same day as M7-08 Q5 B).

## Goal

Every browser request the website passes to the API carries the visitor's real address, so sign-ins, visits, rate
limits and IP blocks see the visitor and not Render's internal address.

## Non-goals

- No API change: the header contract is fixed by API `M2-12`.
- No change to the maintenance page or the `/admin` and `/account` cookie check in `proxy.ts`.
- Calls the website server makes itself (for example the signed-in user check, Q2 A) keep today's behavior.
- No new package, no list of Vercel addresses.

## Acceptance criteria

AC-1 The visitor's address is sent
Given `WEB_PROXY_SECRET` is set, when a request for `/api/auth/*` or `/api/v1/*` passes `proxy.ts`, then it goes on
with `x-turaco-client-ip` (the visitor's address from Vercel) and `x-turaco-proxy-secret` (the secret).

AC-2 A visitor cannot choose the address
Given a request that already carries `x-turaco-client-ip` or `x-turaco-proxy-secret`, when it passes `proxy.ts`, then
both values are replaced by the website's own (AC-1), or removed when AC-3 or AC-4 applies.

AC-3 No known address
Given Vercel gives no visitor address (local development), when an API request passes, then neither header is sent,
and the API uses its own fallback (API M2-12 AC-2).

AC-4 Missing secret
Given `WEB_PROXY_SECRET` is missing or shorter than 32 characters, then a Vercel Production build stops with a clear
message (Q1 A); local, test and preview runs start, and neither header is sent.

AC-5 The secret stays on the server
Given any page or API answer, then the secret is in no browser bundle, response header, log line or error report.

AC-6 Pages are unchanged
Given a page request (not `/api/*`), then `proxy.ts` behaves exactly as before (maintenance, sign-in check, cache).

AC-7 Live check (API M2-12 Rollout step 3)
Given the release is live, when the owner signs in on the website, then the newest session in the database holds the
owner's public address, and `/admin/visitors` shows the owner's city.

## Affected modules

- `src/proxy.ts` and `src/proxy.test.ts`.
- `src/env.js` (server variable `WEB_PROXY_SECRET`, never `NEXT_PUBLIC_`) and `src/env.test.ts`.
- `.env.example`, `docs/reference/deployment.md` (the variable, same value as in Render).

## API contract

No endpoint change; `openapi.json` is untouched. Header contract from API `M2-12`:

| Header | Value | When |
| --- | --- | --- |
| `x-turaco-client-ip` | one visitor address (`x-real-ip`, else the first `x-forwarded-for` entry) | AC-1 |
| `x-turaco-proxy-secret` | `WEB_PROXY_SECRET`, same value as in Render | AC-1 |

## Data and transaction behavior

Not applicable: nothing is stored or cached in the web; only request headers change.

## Authorization behavior

Not applicable: no route or role changes. The secret only decides which address the API believes.

## Error behavior

No new messages. A missing address or secret never fails a request (AC-3, AC-4); the API falls back as before.

## Observability behavior

Never logged: the secret or any visitor address. Error reports keep the M7-03 scrubbing.

## Decisions (owner, December 14th, 2026)

- Q1 A (recommended, owner asked what it is for): a Vercel Production build without the secret stops, so a lost
  variable cannot silently put every visitor back on one shared address (AC-4).
- Q2 A: the website server's own API calls stay as today; a slice is logged if the live check shows a shared limit.

## Assumptions

- `proxy.ts` request headers reach the next.config rewrite to the API (Next.js docs: "Set request headers for ...
  rewrite destinations"); a unit test and the live check (AC-7) confirm it.
- Vercel sets `x-real-ip` and `x-forwarded-for` itself and replaces any value the visitor sends.
- `WEB_PROXY_SECRET` is already set in Vercel and Render (API M2-12 live check, November 22nd, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/proxy.test.ts` | auth and v1 requests carry both headers |
| AC-2 | Unit | `src/proxy.test.ts` | visitor-sent headers are replaced or removed |
| AC-3 | Unit | `src/proxy.test.ts` | no address: neither header |
| AC-4 | Unit | `src/env.test.ts` | production build stops; local starts without |
| AC-5 | Unit | `src/proxy.test.ts`, `src/env.test.ts` | secret not in the response; server-only variable |
| AC-6 | Unit | `src/proxy.test.ts` | existing page tests stay green |
| AC-7 | Manual | live site | session address and visitor city |

Red (December 14th, 2026): `src/env.test.ts` 4 failed (`proxySecretProblem` missing, no server variable);
`src/proxy.test.ts` 5 failed (no headers sent; the visitor's own `1.2.3.4` passed on). AC-5 and AC-6 passed already:
they guard what must not change.

Green (December 14th, 2026): full run 392 test files, 2,808 tests passed; `npm run lint`, `npm run typecheck`,
`npm run format:check` and `npm run build` clean. AC-7 waits for the release.

## Implementation notes

- `proxy.ts` handles `/api/auth` and `/api/v1` before the sign-in check; maintenance still comes first (M7-04).
- The 32-character minimum lives once, in `src/env.js`, next to the Production build check.
- `WEB_PROXY_SECRET` is documented in `.env.example` and `deployment.md` ("Visitor address for the API").
