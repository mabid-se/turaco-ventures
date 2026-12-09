# M4-08 Dashboard insights

Status: implemented
Repo: web
Related spec: API `M4-08-dashboard-insights` (built), API `M4-14-quote-decided-date-and-lead-filters` (trip and exact city filters; built first, Q1 C). Web `M2-04-admin-dashboard-v1`, `M2-05` leads inbox filters, `M4-06-public-quote-page` (built in the same go).
Drafted: December 9th, 2026, to be built in one go with M4-06 (owner). Notes: `M4-08-dashboard-insights-notes.md`.
Approved: December 9th, 2026 (owner, in chat: "approved run prompt b").
Decisions (owner, December 9th, 2026): Q1 C: the API adds trip and exact city filters to the leads list (`M4-14`), so every bar opens exactly its leads. Q2 B: the "Open quotations" card comes in this slice (AC-10).

## Goal

On `/admin`, the super admin and admins see how the team and each person did with leads in a chosen period; sales see the same for their own leads. Every number is the API's, and a click opens exactly the leads it counts.

## Non-goals

- No revenue, payments or profit (M6). The page never counts or sums anything itself.
- No change to the New leads and Newest leads cards, or to what operations and accounts see.
- No chart package: bars are drawn as in the mockup. No export or print.
- No city picker in the inbox: an exact city arrives only from a dashboard link (AC-11).

## Acceptance criteria

AC-1 Who sees it
Given the super admin, an admin or sales, when `/admin` loads, then an "Insights" section shows below the cards.
Given operations or accounts, then no section shows and no insights request is sent.

AC-2 Period
Given no period chosen, then "This month" is pressed and the API is asked without dates.
"Last 3 months" (September 1st to November 30th, 2026 on November 17th), "This year" and a Custom date range (first click the start, second the end) ask again; the period stays in the address, so reload and Back keep it.

AC-3 Team numbers
Given the answer, then five tiles show Leads handled, Confirmed ("Out of 48 handled"), Success rate ("25%", "-" when the API sends none), Quotations sent and Quotations accepted ("Out of 21 sent").
The line under the heading says "The whole team, from the leads received November 1st to 30th, 2026" (sales: "Your leads only, received ...").

AC-4 Highlights and people
Given the answer, then the highlights show Best month ("November 2026, 12 confirmed"), Top trip, Top source and, for admins, Most confirmed ("Bilal Ahmed, 5 leads"); an empty highlight is left out.
Admins also see the "People" table (picture or initials, Handled, Confirmed, Success rate, Quotations sent, Accepted, and a Team row) with "Leads count for the person they are assigned to now. The team total also counts leads not assigned to anyone."

AC-5 Charts
Given the answer, then "By trip", "By source" and "By city" show one bar per row, split solid (confirmed) and faded (the rest), with the name written on it, a legend and "Show as a table".
"Month by month" shows only when the period has more than one month. Hover or focus on a bar shows "September 2026: 41 leads, 10 confirmed (24%)".

AC-6 Click through to the leads
Given any person, month, trip, source or city bar (also "No trip chosen", "Other trips" and "Other cities"), or the Leads handled tile, when staff click it, then `/admin/leads` opens with the same received dates, that filter and invalid leads left out, so its total equals the number clicked.
The Confirmed tile opens the same with status Confirmed.

AC-7 Loading, empty and failure
Given the request is running, then grey tile and chart shapes show (busy). Given every number is 0, then "No leads in this period" ("Choose a longer period to see the numbers, or check back once leads come in.") shows instead.
Given it fails (500, network), then "We could not load the insights" ("We could not reach the server. Please try again in a minute.") shows with "Try again", which asks again.

AC-8 Bad custom range
Given a custom range the API refuses (longer than 24 months), then "A period can be up to 24 months. Choose a shorter one." shows under the date field and the numbers of the last good period stay.

AC-9 Trip chip in the inbox
Given `/admin/leads`, then a fifth include or exclude chip "Trip" lists every trip A to Z and "No trip chosen", like the Source chip, and filters the list through the API.
A link from AC-6 opens with it already set ("Trip: Naran, Kaghan & Babusar Top"; "Other trips" arrives as the top 10 excluded).

AC-10 Open quotations card
Given the super admin, an admin or sales, then a card "Open quotations" shows the API's count, "Sent and waiting for the customer" and "View quotations", which opens `/admin/quotations` with status Sent.
It loads, fails and retries with the New leads card (one request).

AC-11 Exact city from a link
Given a city link from AC-6, when the inbox opens, then a removable chip "City: Lahore" (or "Other cities") shows beside "Clear filters"; removing it or "Clear filters" drops the exact city.

## UI states

| Part | Shows |
| --- | --- |
| Source names | As the leads list: Website, WhatsApp, Call, Walk-in, Facebook, Instagram |
| Bar colours | Each trip, source and city its own chart colour in a fixed order (ocean, terracotta, navy, pine); grey for "No trip chosen", "Other trips" and "Other cities"; months ocean |
| Phones (below 640 px) | Period buttons wrap, the date field drops below them, month labels shorten to one letter, tables scroll sideways |
| Motion | DESIGN.md: bars grow from the bottom or the left, tiles fade up; none with reduced motion |

## Affected modules

- `src/app/admin/page.tsx` and `src/app/admin/_components`: the Insights section (period picker, tiles, highlights, People table, charts) and the Open quotations card.
- `src/app/admin/leads/_components` and `src/lib/lead-inbox.ts`: the Trip chip, the exact city chip, links from the dashboard.
- `src/app/_components/shared/form`: a date range field (the shadcn Calendar in range mode, as `DateField`).
- `src/hooks`: the insights query; MSW handlers and fixtures in `src/test/handlers`.
- Maestro: new `.maestro/11_admin/ad11_dashboard_insights.yaml`; `ad01_leads_inbox.yaml` gains a Trip chip step.
- Mockup (approved December 6th, 2026): `m4-06-dashboard-insights.html` (the card: `m2-07` "Later" tile).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getAdminDashboardInsights` | query `from`, `to` (`YYYY-MM-DD`, both or neither) | 200 `period`, `team`, `people[]`, `byMonth[]`, `bySource[]`, `byTrip[]`, `byCity[]`, `highlights`; 400; 401; 403 |
| `getAdminDashboard` | none (as M2-04) | `openQuotations` |
| `listLeads` | adds `trip[]`, `tripMode`, `cityIs[]`, `cityIsMode` (API M4-14) | as M2-05 |
| `listAdminTrips` | as the quotation builder's trip picker | trip names for the Trip chip |

## Data and transaction behavior

- One insights query per period, keyed by `from` and `to`; changing the period never mixes old and new numbers.
- The heading's dates come from the answer's `period`, not from the buttons.
- Every link uses the list's address filters: `createdFrom`, `createdTo`, `status=invalid&statusMode=exclude`, plus `assignee`, `source`, `trip` or `cityIs` (an "Other" row: its top 10 excluded, with `none` when "No trip chosen" is among them).

## Authorization behavior

| Role | Insights | Open quotations card |
| --- | --- | --- |
| Super admin, admin | team, every person, "Most confirmed" | every open quotation |
| Sales | their own leads only (the API scopes them) | their leads' quotations |
| Operations, accounts | none, no request (the API answers 403) | none (unchanged card) |

Hiding a section is not security: the API scopes every answer.

## Error behavior

| Case | Shows |
| --- | --- |
| 500 or network | AC-7 |
| 400 | AC-8 |
| 403 (role changed meanwhile) | "Your role cannot see lead insights." in the section |
| Trip names fail to load | The Trip chip says "Could not load trips" with "Try again"; the list still works |
| 401 | `/login?next=/admin`, as M2-05 |

## Observability behavior

No new logging. No names or numbers in logs or the console; no console errors.

## Assumptions

- Bars are sized without the `style` prop and without a new package (notes).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-10 | Page (MSW) | `admin/page.test.tsx` | section and card for super admin, admin, sales; none and no request for operations, accounts |
| AC-2 | Component (MSW) | `Insights.test.tsx` | default this month; presets and custom range ask again; period in the address |
| AC-2 | Unit | `insights.test.ts` | preset dates from the Pakistan day |
| AC-3, AC-4 | Component (MSW) | `Insights.test.tsx` | tiles, period line, "-" rate; highlights; People and Team row for admins only |
| AC-5 | Component (MSW) | `Insights.test.tsx`; unit `insights.test.ts` | bars and their names, Show as a table; Month by month only past one month; row names and colours |
| AC-6 | Unit | `insights.test.ts` | links per person, month, trip, source, city, Other rows, Confirmed |
| AC-7, AC-8 | Component (MSW) | `Insights.test.tsx` | loading busy; empty; error and Try again; 400 message, last numbers stay; 403 |
| AC-9, AC-11 | Component (MSW) | `LeadsInbox.test.tsx` | Trip chip include, exclude, none; set from the address; city chip shows and clears |
| AC-10 | Component (MSW) | `DashboardLeads.test.tsx` | count, line, link to Sent; loading and error with the leads card |
| AC-6, AC-9 | Maestro | `ad11_dashboard_insights.yaml`, `ad01_leads_inbox.yaml` | change period, open a bar's leads; Trip chip (needs the test API) |

Red (December 9th, 2026): each new test file failed first, on the missing helpers, components, hook and chips (the inbox state had no `trip` or `cityIs`, the card and section were not drawn).

Green (December 9th, 2026, full local run with both slices): 290 test files, 1,875 tests; lint, typecheck and format check clean. Maestro not run (needs the test API).

Implementation notes:
- Bars are SVG `rect`s sized by attributes (no `style`, no package); solid is confirmed, faded the rest, scaled to the chart's largest row.
- A period over 24 months is refused before asking (the API's rule, in `isPeriodTooLong`); an API 400 still shows the last good numbers.
- The Quotations sent and accepted tiles are not links (AC-6 names only Leads handled and Confirmed; the quotations list cannot show the same count).
- "No city given" names the leads with no city. "No trip chosen" comes first in the Trip chip, as "Unassigned" does in Assigned to.
- Bug fixed on the way: an impossible date in the leads address (`createdFrom=2026-13-01`) crashed the inbox; it is now dropped (`isCalendarDate`).
