# M7-08 Visitor log

Status: implemented
Approved: December 13th, 2026 (owner, in chat: "approved - run propmt b"; Q5 taken as the recommended B).
Implemented: December 13th, 2026 (branch `M7-08-VisitorLog`).
Repo: web
Related spec: API `M7-08-visitor-log` (implemented December 13th, 2026); web `M7-10-region-consent-banner` (same
release); web `M5-08` (list frame). Notes: `M7-08-visitor-log-notes.md`.
Drafted: December 12th, 2026. Owner's answers December 13th, 2026: Q1 API built, Q2 B, Q3 dropped, Q4 A.

## Goal

The website reports each visit once to the API, and `super_admin` and `admin` read the visits on `/admin/visitors`
to see where ad traffic comes from and to spot one address flooding the site.

## Non-goals

- The consent banner and the "may we report?" choice: `M7-10`. This slice only asks one check that M7-10 fills.
- Refused requests and IP blocks: `M7-09`, with its own `/privacy` lines.
- Charts, totals, CSV export, outside analytics tools, and per-page tracking after the first page.
- Finding the IP, location, user or bot flag: the API does all of it.

## Acceptance criteria

AC-1 Menu and access
Given super admin or admin, then "Visitors" sits under Admin and is current on `/admin/visitors`; other roles have no
menu item and get `/403` on the route.

AC-2 List
Given `/admin/visitors`, then it shows "Visitors", "Newest first. Locations are approximate." and from 1024 px a table:
Started (date and time), Visitor ("Guest", or name and email), Location ("Islamabad, Pakistan"), IP, First page,
Came from (campaign, else the referring site, else "Direct"). Below 1024 px, rows as cards.

AC-3 Filters and pages
Given the list, then From and To dates, Visitor (All, Guests, Registered), Country, City, Campaign, IP and "Name or
email" filter it; "Show bots" adds bot visits with a "Bot" badge. Filters and page stay in the URL.

AC-4 Location credit
Given the list, then below it "IP Geolocation by DB-IP" links to `https://db-ip.com` (its licence asks for it).

AC-5 Empty, no match, error
Given no visits: "No visits yet" / "Visits show here once people open the website." No match: "No visits match" with
"Clear filters". Failure: "We could not load the visits" with "Try again".

AC-6 A new visit is reported once
Given a browser with no visit cookie, or whose last page opened more than 30 minutes ago, when any page except
`/admin` and `/status` opens, then one report is sent and a new random visit id and the time go in a cookie with no end
date.

AC-7 The same visit is not reported again
Given a visit cookie touched in the last 30 minutes, when any tab opens a page (also by in-site links), then nothing is
sent and the cookie's time is updated. Closing the browser drops the cookie.

AC-8 What the report holds
Given a report, then it holds the visit id, the first page without its query string (`/q/abc123` as `/q/[token]`), the
referring site's address only (`https://www.facebook.com`; none when it is this site), and `utm_source`, `utm_medium`, `utm_campaign` if present.
Never an IP, location, user id, name or email.

AC-9 Never slows or breaks a page
Given the API is slow, down or answers an error, when a page opens, then the page behaves exactly as without the log:
the report goes after the page has loaded, nothing shows, nothing reaches the console or Sentry, and it is not retried.

AC-10 Privacy page
Given `/privacy`, then it has the visitor-log text of `docs/reference/privacy-policy-drafts.md` section 2 (without the
refused-requests lines, M7-09), and "Last updated" is the release date.

## UI states

| Part | Shows |
| --- | --- |
| Location | city, province, country; "Unknown" when the API has none; a note in the intro says it is approximate |
| Visitor filter | All (default), Guests, Registered |
| Dates, text filters | From and To with the shared date picker; Country (code or name), City, Campaign and IP match whole values, "Name or email" part of one |
| Motion | DESIGN.md: rows fade in; none with reduced motion |

## Affected modules

- New `src/app/admin/visitors/page.tsx` with route-local `_components` (list, filters), on the M5-08 list frame.
- `src/lib/auth/index.ts`: `visitors` area (super admin, admin) and the menu item; its icon in `AdminNav`.
- New visit reporter in the root layout (a small client component and a hook in `src/hooks`).
- `src/app/(public)/privacy/_components/PrivacySections.tsx` (AC-10).
- MSW handlers; Maestro flow under `.maestro/11_admin` for the list.
- Mockup: none (Q4 A); the visual check compares with `m5-08-admin-reviews.html`.

## API contract

From the API's committed `openapi.json` (`npm run generate:type`); API spec `M7-08-visitor-log`.

| Operation | Request | Answers used |
| --- | --- | --- |
| `reportVisit` (`POST /public/visits`, through the site's own `/api/v1` rewrite, so the session cookie goes along) | `visitId`, `path`, `referrer`, `utmSource`, `utmMedium`, `utmCampaign` (AC-8) | 204; 400, 429 ignored (AC-9) |
| `listVisits` (`GET /admin/visits`) | `from`, `to` (Pakistan days), `visitor`, `country`, `city`, `campaign`, `ip`, `q`, `includeBots`, `page`, `pageSize` 20 | `data` rows (`startedAt`, `ip`, `location`, `path`, `referrer`, `utm*`, `isBot`, `user`); `meta` |

## Data and transaction behavior

- The reporter sends at most one request per new visit, without waiting for an answer; nothing is saved in the web.
- The list is read only; filters and page live in the URL, so a link shares the same view.

## Authorization behavior

| Role | `/admin/visitors` |
| --- | --- |
| Super admin, admin | read |
| Sales, operations, accounts, customer | `/403`, no menu item |

Noindex. The API checks every request; hiding the item is not security. The report is open to guests (public endpoint).

## Error behavior

| Case | Shows |
| --- | --- |
| List fails or network down | AC-5 error state |
| 400 on the list (To before From, bad IP) | "Check the filters" with the API's message |
| 401 on the list | `/login?next=` with the page's URL |
| 403 | `/403` from the page's server check |
| Report fails, 429 or offline | nothing (AC-9) |

## Observability behavior

No new logging. Report failures are not sent to Sentry; IPs, names and emails never reach logs or the console.

## Decisions (owner, December 13th, 2026)

- Q1: the API `M7-08` is built; this spec uses its contract as it is.
- Q2 B: every page reports except `/admin` and `/status`, so staff at work are not counted (AC-6).
- Q3: no on/off setting; M7-10 is finished the same day and both ship in one release.
- Q4 A: no mockup; the page reuses the M5-08 list frame.
- Q5 B: the web's part of API M2-12 (the client-IP header in `proxy.ts`) is its own slice, `M7-11-client-ip-header`,
  in the same release; until it ships, visits show Render's own address and no city.

## Assumptions

- Real IPs need web `M7-11-client-ip-header` (Q5). The API marks bots from the browser's own user agent. The IP
  filter is added for spotting floods (milestone purpose).

## Implementation notes

- The reporter sits in the root layout. A visit that starts later in the same tab (after 30 minutes idle) sends no
  referring site, because `document.referrer` still names the site that opened the tab.
- The list keeps its own filter state (`src/lib/visits.ts`); "Show bots" alone is not a filter, and Clear keeps it.
- `src/lib/auth/index.ts` passed 200 lines; the sign-in failure mapping moved to `src/lib/auth/failures.ts`, re-exported.
- Not run: the Maestro flow `ad20_visitors.yaml` (needs the test API) and `npm run build`.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/lib/auth/index.test.ts` | visitors area for super admin and admin; menu item under Admin |
| AC-1 | Page | `admin/visitors/page.test.tsx` | admin sees the list; sales, operations, accounts get 403 |
| AC-2, AC-4 | Component (MSW) | `admin/visitors/_components/VisitorsList.test.tsx` | title, intro, columns, rows, cards, DB-IP link |
| AC-3 | Unit, component | `src/lib/visits.test.ts`, `VisitorsList.test.tsx` | URL read and write; kind, five text filters, bots, pages |
| AC-5, errors | Component (MSW) | `VisitorsList.test.tsx` | no visits, no match and clear, Try again, 400 message |
| AC-6 to AC-8 | Unit | `src/lib/visits.test.ts`, `src/hooks/use-visit-report.test.ts` | new, same, other tab, idle, no /admin; body |
| AC-9 | Unit (MSW) | `use-visit-report.test.ts`, `VisitReporter.test.tsx` | 500, 429, offline: silent, no retry |
| AC-10 | Component | `src/app/(public)/privacy/page.test.tsx` | visitor text in five sections, new date |
| AC-2, AC-3 | Maestro | `.maestro/11_admin/ad20_visitors.yaml` | list, credit, Guests (needs the test API) |

Red (December 13th, 2026): five new files failed on their missing modules; `auth/index.test.ts` failed 3 (no
`visitors` area or menu item) and the privacy test 3 (no visitor text, old date, four keep items).

Green (December 13th, 2026): full run 386 test files, 2,742 tests passed; `npm run lint`, `npm run typecheck` and
`npm run format:check` clean.
