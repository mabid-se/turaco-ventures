# M2-01c Signed-in redirects

Status: implemented
Repo: web
Related spec: M2-01 (auth pages, Non-goals), M2-00 (`getCurrentUser()`), M2-08 Q6 (landing page). API: none.
Logged: November 21st, 2026 (owner). Drafted: November 22nd, 2026. Q&A: `M2-01c-signed-in-redirects-notes.md`.
Approved: November 22nd, 2026
Implemented: November 22nd, 2026 (merged in pull request #45; CI green; owner browser check November 23rd, 2026 covers AC-1 to AC-3; AC-5 to AC-7 are not tested in the browser yet).

## Goal

A person who is already signed in and opens a sign-in page is sent on to their own landing page, instead of seeing a form they do not need. The check asks the API, so a stale cookie never causes a redirect loop.

## Non-goals

- `/reset-password` keeps working for everyone (Q2).
- No change to the proxy, which still checks only the cookie for `/admin` and `/account` (M2-00).
- No admin guards, role checks or 403 page (M2-03); `/admin` itself is built in M2-03 and M2-04.
- No API change and no `openapi.json` sync.

## Acceptance criteria

AC-1 Redirect
Given a signed-in person (the API's `GET /me` answers 200)
When they open `/login`, `/register`, `/forgot-password` or `/verify-email`
Then they land on the landing page (AC-2) before any form shows.

AC-2 Landing page
Given the redirect in AC-1
When the page has a `next` that is a safe path on this site and not one of the auth pages
Then they go to `next`; otherwise staff go to `/admin` and customers to `/` (M2-08 Q6).

AC-3 Stale or missing cookie
Given a browser with no session cookie, or a cookie the API no longer accepts (`GET /me` answers 401)
When the person opens any of the pages in AC-1
Then the page shows as today, with no redirect.

AC-4 API down
Given a session cookie and the API is down or answers 5xx
When the person opens any of the pages in AC-1
Then the page shows as today (Q3); the form's own "We could not reach the server" message covers a sign-in try.

AC-5 Accept invite while signed in
Given a person signed in as Ali (`ali@example.com`)
When they open `/accept-invite?token=...`
Then the form is replaced by "You are signed in as Ali (ali@example.com). Sign out to accept this invite." with "Sign out" and "Continue as Ali" (to their landing page, AC-2) (Q1).

AC-6 Sign out for the invite
Given the card in AC-5
When the person presses "Sign out"
Then they are signed out and the same invite page shows its normal flow (email, role, expiry and the form, or the expired card).

AC-7 No way back to the form
Given a person who has just signed in on `/login`
When they press the browser's Back button
Then they do not see the sign-in form again: the sign-in page is replaced in the history.

## Affected modules

- The five pages in `src/app/(auth)`: `login`, `register`, `forgot-password`, `verify-email`, `accept-invite` (`page.tsx`).
- `src/lib/auth`: a server-only helper for the signed-in check; `landingPath` ignores auth pages as `next` (AC-2).
- `accept-invite/_components`: the signed-in card (AC-5); `use-sign-in` (AC-7).
- Mockup: none. The card in AC-5 reuses `ResultCard` and the auth frame.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getMe` (server, through `getCurrentUser()`) | `GET /me` with the session cookie | 200 user with role and name; 401 signed out; other failure as AC-4 |
| `signOut` (Better Auth client) | none | 200 (AC-6) |

## Data and transaction behavior

- The check runs on the server for each request; nothing is stored and no new query key is added.
- `/me` is called only when a session cookie is present, so signed-out visitors cause no API call (M2-00).
- After sign-out in AC-6 the `['me']` query is cleared, as the header's Sign out does.

## Authorization behavior

- The pages stay public and noindex. The redirect is a convenience, not security: the API still guards every endpoint.
- The landing page uses the role from `/me`; any role other than `customer` counts as staff.

## Error behavior

| Case | What the person sees |
| --- | --- |
| `/me` answers 401 | The page as today (AC-3) |
| `/me` fails or the API is down | The page as today, no error page (AC-4) |
| Sign out fails on the invite card | Toast "We could not sign you out. Please try again." (the M2-01 text) |

## Observability behavior

A failed `/me` is logged once with its status only, as M2-00 does; no email, name, cookie or token is logged. No analytics yet (M7).

## Decisions (owner, November 22nd, 2026)

- Q1 B: `/accept-invite` while signed in shows the sign-out card (AC-5, AC-6); the invite stays usable.
- Q2 A: `/reset-password` stays open while signed in; a reset signs out all sessions.
- Q3 A: if the API is down or slow, the auth pages show as normal (AC-4), never the error page.

## Open questions

None.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Page (MSW) | each `page.test.tsx` | redirects a signed-in person |
| AC-2 | Unit | `src/lib/auth/index.test.ts` | safe `next`; auth page as `next` ignored; staff and customer landing |
| AC-3 | Page (MSW) | `login/page.test.tsx` | no cookie or 401 shows the form |
| AC-4 | Page (MSW) | `login/page.test.tsx` | 500 or network failure shows the form |
| AC-5 | Component | `AcceptInvite.test.tsx` | signed-in card with name, email, Sign out and Continue |
| AC-6 | Component | `AcceptInvite.test.tsx` | Sign out shows the invite flow; failure toast |
| AC-7 | Component | `LoginForm.test.tsx` (planned as a new hook test; the form test already covers the hook) | replaces the sign-in page with next |

Red (November 22nd, 2026, `npm test -- "src/app/(auth)" src/lib/auth`): 14 new or changed tests failed on missing behaviour: no redirect (`expected null to be '/admin'`), no signed-in card, `landingPath` kept `/login?next=...`, `push` instead of `replace`. The no-cookie, 401 and 500 tests passed at once (today's behaviour) and stay as guards for AC-3 and AC-4.

Green (November 22nd, 2026): 152 files, 820 tests; lint, typecheck, format check and build clean (the five auth pages are dynamic).

## Implementation notes

- A server-only helper in `src/lib/auth/signed-in.ts` asks `getCurrentUser()` and treats any failure as signed out (AC-4); the four pages call it, `/accept-invite` passes the name, email and landing page to its card.
- Page tests replace `next/headers` with `src/test/server-request.ts` (the request cookie) and read the real `redirect()` target; the API stays mocked by MSW only.
- `useSignOut` now answers whether it worked, so the invite card shows the invite at once; the header ignores the answer.
- `/forgot-password` page checks moved from `reset-password/page.test.tsx` to its own `page.test.tsx`.
- Owner browser check against the local API (November 23rd, 2026): the four pages redirect, `/login?next=/trips` lands on `/trips`, and signed out `/login` shows the form; all pass. Not tested in the browser yet (the owner will test them later): the `/accept-invite` sign-out card and "Continue as" (AC-5), "Sign out" then the invite form (AC-6), and Back after sign-in (AC-7). Only the unit and component tests cover them so far.
