# M7-08 Visitor log

Status: draft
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
| 400 on the list (To before From, bad IP) | "Check the filters: <the API's message>" above the list |
| 401 on the list | `/login?next=` with the page's URL |
| 403 on the list | `/403` |
| Report fails, 429 or offline | nothing (AC-9) |

## Observability behavior

No new logging. Report failures are not sent to Sentry; IPs, names and emails never reach logs or the console.

## Decisions (owner, December 13th, 2026)

- Q1: the API `M7-08` is built; this spec uses its contract as it is.
- Q2 B: every page reports except `/admin` and `/status`, so staff at work are not counted (AC-6).
- Q3: no on/off setting; M7-10 is finished the same day and both ship in one release.
- Q4 A: no mockup; the page reuses the M5-08 list frame.

## Open questions

Q5 The web's part of API M2-12 is not built, so today every visit would show Render's own address and no city.
A: add it to this slice (`proxy.ts` sets the two headers; `WEB_PROXY_SECRET` in Vercel). B: its own small slice,
`M7-11-client-ip-header`, in the same release. Recommended: B (keeps this spec on the visitor log).

## Assumptions

- Real IPs need the web's part of API `M2-12-client-ip-behind-proxies` (`proxy.ts` sends `x-turaco-client-ip` and
  `x-turaco-proxy-secret`); not built yet, see Open questions. The API marks bots from the browser's own user agent.
- Dates and times through `formatDate`; the IP filter is added for spotting floods (milestone purpose).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/lib/auth/index.test.ts`, `AdminShell/index.test.tsx` | menu item and area per role |
| AC-2, AC-3, AC-5 | Component (MSW) | `admin/visitors/_components/VisitorsList.test.tsx` | rows, cards, filters in URL, bots, states |
| AC-1, AC-4 | Page | `admin/visitors/page.test.tsx` | sales 403; DB-IP link |
| AC-6, AC-7 | Unit | `src/hooks/use-visit-report.test.ts` | new, idle 30 min, same visit, other tab |
| AC-8 | Unit | `use-visit-report.test.ts` | body fields; query and token stripped; referrer origin |
| AC-9 | Component (MSW) | `VisitReporter.test.tsx` | 500, 429, offline: no change, no console error |
| AC-10 | Component | `PrivacySections.test.tsx` | visitor text and date |
| AC-2, AC-3 | Maestro | `.maestro/11_admin/` visitors flow | filter by campaign (needs the test API) |
