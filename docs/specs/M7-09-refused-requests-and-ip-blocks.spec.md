# M7-09 Refused requests and IP blocks

Status: implemented
Approved: December 13th, 2026 (owner, in chat: "approved"; drafted the same day, Q1 A, Q2 A, Q3 A).
Implemented: December 13th, 2026 (branch `M7-09-RefusedRequests-IPBlocks`).
Repo: web
Related spec: API `M7-09-refused-requests-and-ip-blocks` (implemented December 13th, 2026); web `M7-08` (list frame),
`M7-11-client-ip-header` (real addresses). Same release as M7-08, M7-10 and M7-11.

## Goal

`super_admin` and `admin` see the requests the API refused and the blocked addresses on one admin page, and block an
address by hand or unblock it.

## Non-goals

- Changing the automatic rule (20 refusals in 10 minutes, 1 hour), throttle limits or Turnstile: the API owns them.
- Blocking ranges, countries or accounts; an allow list; charts, totals or CSV export.
- Telling an admin which address is their own: the web does not know it (AC-6 warns instead).

## Acceptance criteria

AC-1 Menu and access
Given super admin or admin, then "Blocked addresses" sits under Admin and is current on `/admin/ip-blocks`; other roles
have no menu item and get `/403` on the route.

AC-2 Two tabs
Given `/admin/ip-blocks`, then it shows "Blocked addresses", "Requests our server refused, and the addresses it
blocks." and two tabs, "Blocked" (default) and "Refused requests". The tab, filters and page stay in the URL.

AC-3 Blocked tab
Given the Blocked tab, then from 1024 px a table shows IP, Status (Active, Ended), Kind (Automatic, Manual), Reason,
Started, Ends ("Until unblocked" when open), By (name, or "Automatic"), Stopped (count); below 1024 px, cards.
An ended block also shows "Ended" with the date and who ended it. Filters: Status, Kind, IP.

AC-4 Refused requests tab
Given the Refused requests tab, then rows show Time, IP, Location ("Islamabad, Pakistan", or "Unknown"), Request
(`POST /api/v1/public/quote-requests`) and Reason (as UI states). Filters: From, To, IP, Reason. Below the list, the
"IP Geolocation by DB-IP" link to `https://db-ip.com`, as on `/admin/visitors`.

AC-5 Block from a row
Given a refused request with a known IP, when the admin picks "Block this IP", then the block dialog (AC-6) opens with
the IP filled in. A row with an unknown IP has no such action.

AC-6 Block an address
Given "Block an address" (or AC-5), then a dialog asks IP, Reason (3 to 200 characters) and Ends (Q2 A), and warns:
"One mobile address can be shared by many real customers, and if it is your own address you lose access too." On
success: toast "203.0.113.50 is blocked", the dialog closes and the Blocked tab shows it first.

AC-7 Unblock
Given an active block, when the admin picks "Unblock" and confirms "Unblock 203.0.113.50?", then the toast says
"203.0.113.50 is unblocked" and the row shows Ended. Ended blocks have no Unblock.

AC-8 Empty, no match, error
Given no rows: "No blocked addresses" or "No refused requests", each with one line of help. No match: "Nothing
matches" with "Clear filters". Failure: "We could not load this list" with "Try again".

AC-9 Privacy page
Given `/privacy`, then it gains the refused-requests lines of `docs/reference/privacy-policy-drafts.md` section 2
(what we collect, protect the site, who sees blocked addresses, kept permanently), and "Last updated" is the release
date.

## UI states

| Part              | Shows                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Refusal reason    | `rate_limit` "Too many requests", `auth_rate_limit` "Too many sign-in attempts", `turnstile` "Failed spam check" |
| Status badge      | Active (warning tone), Ended (muted)                                                      |
| Dates and times   | `formatDate` with time, Pakistan time; From and To with the shared date picker            |
| Sending           | Block and Unblock buttons disabled with a spinner while the request runs                  |
| Motion            | DESIGN.md: rows fade in, dialog scales in; none with reduced motion                      |

## Affected modules

- New `src/app/admin/ip-blocks/page.tsx` with route-local `_components` (tabs, two lists, filters, block dialog), on
  the M5-08 list frame used by `/admin/visitors`.
- `src/lib/auth/index.ts`: `ip-blocks` area (super admin, admin), the menu item and its `AdminNav` icon.
- `src/lib/constants.ts`: the page link. `src/app/(public)/privacy/_components/PrivacySections.tsx` (AC-9).
- MSW handlers; Maestro flow `.maestro/11_admin/ad21_ip_blocks.yaml`.
- Mockup: none (Q3 A); the visual check compares with `m5-08-admin-reviews.html`.

## API contract

From the API's committed `openapi.json` (already in the generated client); API spec `M7-09`.

| Operation                                          | Request                                                 | Answers used                                     |
| -------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------ |
| `listIpBlocks` (`GET /admin/ip-blocks`)            | `status`, `kind`, `ip`, `page`, `pageSize` 20           | `data` (`IpBlockDto`), `meta`; 400               |
| `listRefusedRequests` (`GET /admin/refused-requests`) | `from`, `to` (Pakistan days), `ip`, `reason`, `page`, `pageSize` 20 | `data` (`RefusedRequestDto`), `meta`; 400 |
| `createIpBlock` (`POST /admin/ip-blocks`)          | `ip`, `reason`, `endsAt?`                               | 201 block; 400; 409                              |
| `endIpBlock` (`DELETE /admin/ip-blocks/{id}`)      | `id`                                                    | 204; 404; 409                                    |

## Data and transaction behavior

- Both lists are read from the API; block and unblock refresh the Blocked list, nothing is saved in the web.
- The form checks the IP shape and reason length before sending; the API's answer is final.
- One request per click: the buttons stay disabled until the answer comes (no double block).

## Authorization behavior

| Role                                  | `/admin/ip-blocks`        |
| ------------------------------------- | ------------------------- |
| Super admin, admin                    | read, block, unblock      |
| Sales, operations, accounts, customer | `/403`, no menu item      |

Noindex (admin layout). The API checks every request; hiding the item is not security.

## Error behavior

| Case                                        | Shows                                                       |
| ------------------------------------------- | ----------------------------------------------------------- |
| A list fails or network down                | AC-8 error state                                            |
| 400 on a list (To before From, bad IP)      | "Check the filters" with the API's message                  |
| 400 on block                                | the API's message under the field it names                  |
| 409 on block (private or already blocked)   | the API's message under IP; the dialog stays open           |
| 404 or 409 on unblock                       | error toast with the API's message; the list refreshes      |
| 401                                         | `/login?next=` with the page's URL                          |
| 403 on the page / on an action              | `/403` from the server check / error toast                  |

## Observability behavior

No new logging or analytics. IPs and reasons never reach the console or Sentry beyond the API's own error reports.

## Decisions (owner, December 13th, 2026)

- Q1 A: one page `/admin/ip-blocks`, menu "Blocked addresses", two tabs (AC-1, AC-2).
- Q2 A: Ends is a choice of 1, 7 or 30 days, or "Until unblocked" (the default), counted from the moment of blocking.
- Q3 A: no mockup; the page reuses the `/admin/visitors` frame and the existing dialog style.

## Assumptions

Until web `M7-11-client-ip-header` ships, refusals carry Render's internal address, which the API never blocks.

## Implementation notes

- The URL holds only the open tab's filters; opening a tab, or blocking, starts that tab with no filters.
- Both tabs share one route-local results part (`ListResults`) for the empty, no-match, error and page states.
- The DB-IP credit sits under the Refused requests tab only; the Blocked tab shows no locations.
- Not run: the Maestro flow `ad21_ip_blocks.yaml` (needs the test API) and `npm run build`.

## Test evidence

| AC          | Level           | File                                                | Test                                          |
| ----------- | --------------- | --------------------------------------------------- | --------------------------------------------- |
| AC-2, AC-6  | Unit            | `src/lib/ip-blocks.test.ts`                         | URL read and write; requests; 1, 7, 30 days    |
| AC-1        | Unit, page      | `src/lib/auth/index.test.ts`, `admin/ip-blocks/page.test.tsx` | area and menu item; other roles get 403 |
| AC-2        | Component (MSW) | `admin/ip-blocks/_components/IpBlocksView.test.tsx` | title, tabs, tab and filters in the URL       |
| AC-3        | Component (MSW) | `BlockedList.test.tsx`                              | columns, cards, ended details, filters        |
| AC-4        | Component (MSW) | `RefusedList.test.tsx`                              | columns, reason labels, filters, DB-IP link   |
| AC-5, AC-6  | Component (MSW) | `BlockDialog.test.tsx`, `RefusedList.test.tsx`      | prefilled IP, warning, validation, 201, 409   |
| AC-7        | Component (MSW) | `BlockedList.test.tsx`                              | confirm, toast, Ended; 404 and 409 toasts     |
| AC-8        | Component (MSW) | `BlockedList.test.tsx`, `RefusedList.test.tsx`      | empty, no match and clear, Try again          |
| AC-9        | Component       | `src/app/(public)/privacy/page.test.tsx`            | refused-requests lines, new date              |
| AC-3, AC-6  | Maestro         | `.maestro/11_admin/ad21_ip_blocks.yaml`             | open page, block, unblock (needs the test API) |

Red (December 13th, 2026): six new files failed on their missing modules (`ip-blocks`, `page`, `IpBlocksView`,
`BlockedList`, `RefusedList`, `BlockDialog`); `auth/index.test.ts` failed 3 (no `ip-blocks` area or menu item) and the
privacy test 3 (no refused-requests lines, old "Who sees" and "How long" text).

Green (December 13th, 2026): 6 new files, 53 tests (`ip-blocks` 10, page 6, view 6, Blocked 12, Refused 10, dialog
9). Full run 392 test files, 2,797 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
