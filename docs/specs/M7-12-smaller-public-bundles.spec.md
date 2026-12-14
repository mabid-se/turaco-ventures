# M7-12 Smaller public bundles

Status: implemented
Approved: December 14th, 2026 (owner, in chat: "approved all"; Q1 A).
Implemented: December 14th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: web `M7-02-performance-pass` (the build check and its limit), `M7-03-error-tracking-and-analytics`
(Sentry). No API spec.
Drafted: December 13th, 2026 (logged the same day, when the owner raised the M7-02 limit from 1,000 to 1,250 KB).

## Goal

Public pages load about 200 KB less JavaScript: no zod before a form opens, and Sentry after the page shows. The
M7-02 build check then holds the new, lower size.

## Non-goals

- Admin, account and sign-in pages: they stay measured, not limited (M7-02 Non-goals).
- Removing zod from forms: a form that opens on press (quote, booking, review) still validates as today.
- Next.js, React, TanStack Query, sonner or Better Auth sizes; photos (done in M7-02).
- Any change to what Sentry reports or leaves out (M7-03), or a new package.

## Acceptance criteria

AC-1 No zod on first load
Given a production build, when a public page loads (for example `/privacy`, `/hotels`, a trip), then zod is not in
its first-load JavaScript; it loads only with a form. `/request-quote` and `/contact` keep it: the page is the form.

AC-2 API errors read the same
Given the API answers an error, then the screen shows the same message, field errors and status as before (existing
`src/lib/api/errors.test.ts` stays green, plus a body that is not the API's shape).

AC-3 Settings checked the same
Given a missing or wrong variable, then the server build still stops as today (existing `src/env.test.ts` stays green),
and the browser still gets the same public values.

AC-4 Sentry loads after the page shows
Given a public page, then the Sentry code is not in its first-load JavaScript; it loads once the page has loaded and
the browser is idle.

AC-5 Early errors are not lost
Given an error in the browser before Sentry has loaded, when Sentry loads, then that error is reported once, with the
same scrubbing (M7-03 AC-6) (Q1 A).

AC-6 Reports still work
Given Sentry has loaded, then error boundaries, the query client and `global-error` report as in M7-03 (existing
tests stay green), and without `NEXT_PUBLIC_SENTRY_DSN` nothing loads or sends.

AC-7 Lower limit
Given the build, then `BUDGET_KB` in `scripts/check-bundles.ts` is the largest public page rounded up to the next
50 KB, and `npm run build` with the check passes. The before and after sizes go in the notes.

## Affected modules

- `src/lib/api/errors.ts`, `src/lib/auth/index.ts` (form rules move where only forms load them), `src/env.js` (the
  browser reads its public values without zod).
- `src/instrumentation-client.ts` and `src/lib/error-reporting.ts` (late loading, early-error queue).
- `scripts/check-bundles.ts` (AC-7); `docs/specs/M7-02-performance-pass-notes.md` (sizes table).
- A guard test that the browser-side modules of AC-1 import no zod.

## API contract

Not applicable: no API call changes; error bodies are read as in M0-03.

## Data and transaction behavior

Not applicable: nothing is fetched, stored or cached differently.

## Authorization behavior

Not applicable: no route, role or menu change.

## Error behavior

| Case | Result |
| --- | --- |
| API error body not in the API's shape | handled as today (reported to Sentry, generic message) |
| Sentry fails to load (ad blocker, offline) | the page works; queued errors are dropped quietly |
| Error before Sentry loads | kept and sent once it loads (AC-5) |

## Observability behavior

Same events and scrubbing as M7-03. The early-error queue holds at most 10 errors and only in memory.

## Decisions (owner, December 14th, 2026)

- Q1 A: up to 10 errors from before Sentry loads are kept in memory and sent once it loads (AC-5).

## Assumptions

- Build of December 14th, 2026: zod is a 106 KB chunk on every public page (from the files in Affected modules, plus
  the sign-in failure reader that `src/lib/auth/index.ts` re-exports); Sentry is in the first load of every page.
  `/request-quote` (1,229 KB) stays the largest, as its form needs zod (changed the same day: AC-1 named it first).
- How Sentry's Next.js SDK loads late is read in its current docs (Context7) at build time; no new package.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-4 | Unit | `src/app/browser-bundle.test.ts` | first-load modules import no zod, env or Sentry |
| AC-2 | Unit | `src/lib/api/errors.test.ts` | same messages, fields, status; odd body |
| AC-3 | Unit | `src/env.test.ts` | same public values and defaults as `src/env.js` |
| AC-4, AC-5 | Unit | `src/lib/error-reporting.test.ts` | loads after idle; early errors sent once, at most 10 |
| AC-6 | Unit | existing M7-03 tests | stay green; no DSN, nothing loads |
| AC-7 | Unit, build | `scripts/check-bundles.test.ts`, `npm run build` | new limit; every public page passes |

Red (December 14th, 2026): `browser-bundle.test.ts` listed 7 heavy imports (then 2 more, `booking-request.ts` and
`review.ts`); `error-reporting.test.ts` 18 failed (no early-error queue, no `startBrowserReporting`); `env.test.ts` 2
(no public settings); `check-bundles.test.ts` 2 (limit 1,250). The new error-shape cases passed under zod already:
they prove the zod-free reader matches it.

Green (December 14th, 2026): full run 394 test files, 2,822 tests passed; `npm run lint`, `npm run typecheck`,
`npm run format:check`, `npm run build` and `npm run check:bundles` clean. First load (KB, before compression):

| Page | Before | After |
| --- | --- | --- |
| `/privacy` | 1,060 | 844 |
| `/hotels` | 1,101 | 884 |
| `/request-quote` (largest; the form needs zod) | 1,229 | 1,118 |

## Implementation notes

- zod left `src/lib/api/errors.ts` and `src/lib/auth/failures.ts` (small shape checks instead); the auth form rules
  moved to `src/lib/auth/rules.ts`, the booking and review form rules to `booking-request-form.ts` and `review-form.ts`.
- Browser code reads public settings from `src/lib/constants.ts`; `src/env.js` still checks them at build.
- `startBrowserReporting` loads the SDK after load and idle; the server connects the same reporter in `instrumentation.ts`.
- The test setup empties the early-error queue after each test, so one test's error never reaches the next.
- To check on the Vercel preview: a page error still reaches Sentry (through the tunnel), a few seconds after load.
