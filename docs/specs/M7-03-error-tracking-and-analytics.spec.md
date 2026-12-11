# M7-03 Error tracking and analytics

Status: approved
Approved: December 12th, 2026
Repo: web
Related spec: API `M7-04-monitoring-and-error-tracking` (not drafted yet; only AC-5 for public pages waits for it)

## Goal

When a page breaks or the API fails, the owner gets an error report in Sentry, with no personal data in it.
Reports carry the API's `x-request-id`, so a web error can be matched to the API's own log.

## Non-goals

- No new or redesigned error pages: 403, 404, 500 and maintenance are `M7-04-error-pages`.
- No session replay, performance tracing or user feedback widget.
- No visit counting: that is the self-hosted visitor log (`M7-08`) and its consent banner (`M7-10`).
- No outside analytics tool and no analytics events (Q2 B).
- No API change. No alerts set up in code: Sentry's own email alert on a new issue is enough.

## Acceptance criteria

- AC-1 Given no Sentry address (DSN) is set (local, tests, CI), when an error happens, then nothing is sent
  and the page behaves exactly as today.
- AC-2 Given a DSN is set, when a page throws while rendering (in the browser or on the server), then one report
  is sent, tagged with the environment (`production` or `preview`) and the release (the git commit).
- AC-3 Given a DSN is set, when an API call answers 500 or higher, or with a body that is not the API's error shape,
  then one report is sent with the status, the method and the path pattern (`/api/v1/admin/trips/{id}`).
- AC-4 Given an API call answers 400, 401, 403, 404, 409 or 429, or never reaches the server (offline),
  then nothing is reported: the screen already handles these.
- AC-5 Given the API response has an `x-request-id` header, when it becomes an error, then the error keeps the id
  and the report shows it as the tag `request_id`. Without the header, the report is sent without it.
- AC-6 Given any report, then it holds no query string, no cookies, headers, request or form body, and no user id,
  name, email or phone. A share link `/q/abc123` appears as `/q/[token]`.
- AC-7 Given an ad blocker blocks sentry.io, when an error happens, then the report still arrives, sent through
  the site's own address (a tunnel route).
- AC-8 Given a Production build with the Sentry build token, then stack traces in Sentry show the original source
  files, and the site does not serve those source maps.
- AC-9 Given the `/privacy` page, then "Who sees your details" says: "When a page on this website fails, we send a
  technical error report to Sentry, our error-tracking service. It holds the page and the error, never your name,
  phone number or email." (Q3 A)

## Affected modules

- New: browser and server error-reporting setup (`src/instrumentation*.ts`) and the rules for what is sent
  and scrubbed (one file in `src/lib`).
- `next.config.ts`: Sentry build wrapper (source maps, tunnel route). `src/env.js` and `.env.example`: the DSN.
- `src/lib/api/errors.ts`, `request.ts`: the error keeps the request id.
- `src/trpc/query-client.ts`: query and mutation errors go through AC-3 and AC-4 (the place M0-03 left for this).
- `src/app/error.tsx` and the route `error.tsx` files (destinations, trips, `/q`): report the error they show.
- `src/app/(public)/privacy/_components/PrivacySections.tsx` (AC-9).
- `docs/reference/deployment.md`: Sentry project setup, Vercel variables, "do not store IP addresses" setting.
- `package.json`: `@sentry/nextjs` (new dependency, approved: Q1 A).

## API contract

Not applicable: no endpoint is added or changed. The slice reads the `x-request-id` response header of existing calls.

| Call kind | Header readable today | Why |
|---|---|---|
| Logged-in calls (`/admin`, `/account`) | Yes | same origin through the `/api/v1` rewrite |
| Server calls (public pages, `/me`) | Yes | server reads every header |
| Public browser calls (quote form) | After API M7-04 | cross-origin; needs `exposedHeaders: ["x-request-id"]` |

## Data and transaction behavior

- No query keys, cache or forms change. Reporting never retries a request, blocks a page or shows a toast.
- One error is reported once, even when a failed query also reaches an error boundary.

## Authorization behavior

Not applicable: reporting works the same for guests and every role, and shows nothing on screen.

## Error behavior

- Messages, toasts and error pages stay as they are. If Sentry is down or blocked, the page is not affected.
- What is reported is AC-2 to AC-4; nothing else.

## Observability behavior

- Error reports as AC-2 to AC-6. No `console.error` added; no personal data in any report or log.
- No analytics events. `quote_request_sent` (left here by M1-06 Q4) is dropped (Q2 B).

## Assumptions

- One Sentry organization for both repos (the API adds its own project in its M7-04); the free plan is enough.
- The owner creates the Sentry project (free plan) and adds the DSN and build token in Vercel: steps in
  `M7-03-error-tracking-and-analytics-sentry-setup.md`.
- Previews report too, tagged `preview`, so a bug is caught before it reaches Production.

## Decisions (owner, December 12th, 2026)

- Q1 A: `@sentry/nextjs` is approved; errors go to Sentry.
- Q2 B: no outside analytics; `quote_request_sent` is dropped. Quote requests are counted as website leads,
  visits by the visitor log (M7-08), and the privacy promise "no outside trackers" stays.
- Q3 A: the privacy sentence in AC-9 (reworded by the agent, same meaning).

## Test evidence

Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1 | Unit | `src/lib/error-reporting.test.ts` | sends nothing without a DSN |
| AC-2 | Component | `src/app/error.test.tsx` | reports the error it shows, once |
| AC-3 | Unit | `src/lib/error-reporting.test.ts` | reports 5xx and unknown bodies with method and path pattern |
| AC-4 | Unit | `src/lib/error-reporting.test.ts` | skips 4xx and network errors |
| AC-3, AC-4 | Hook | `src/trpc/query-client.test.ts` | a failed query and mutation go through the rules |
| AC-5 | Unit | `src/lib/api/request.test.ts` | keeps `x-request-id`; works without it |
| AC-6 | Unit | `src/lib/error-reporting.test.ts` | strips query, cookies, body, user; masks `/q/` token |
| AC-7, AC-8 | Manual | Preview deploy | report arrives with an ad blocker on; readable stack; `.map` files answer 404 |
| AC-9 | Component | `src/app/(public)/privacy/page.test.tsx` | shows the Sentry sentence |

Red (December 12th, 2026): 8 files, 19 failed: no events sent, `ApiError` without `requestId`/`route`/`fromApi`,
`scrubUrl` a stub, privacy line missing. AC-1 and AC-4 passed already (they check nothing is sent).

Green: the same 8 files, 98 passed. Full run 365 files, 2568 passed. Lint, typecheck, format check and
`npm run build` clean; the build leaves no `.map` file in `.next/static`. AC-7 and AC-8 wait for the preview check.

## Implementation notes

- Sentry 11 collects cookies, headers, bodies and user details by default; `dataCollection` turns each off.
- The tunnel is `tunnel: true` in the browser plus `serveTunnelIntegration()` on the server (`tunnelRoute` is deprecated).
- The path pattern comes from openapi-fetch's `schemaPath`; Sentry's session counting is off (no analytics, Q2 B).
- Vitest loads Sentry's browser build (alias in `vitest.config.mts`); tests read real envelopes through MSW.
