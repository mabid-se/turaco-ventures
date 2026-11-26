# M2-05 Website leads inbox

Status: draft
Repo: web
Related spec: M2-03 (guard, `canSee`, menu), M2-04 (dashboard, `src/lib/leads.ts`), M2-08 AC-7 (round 3 mockup `m2-09`). API: M2-04 (leads endpoints), M2-08 (assignee required), M2-10 (lead scope per person), all built.
Drafted: November 26th, 2026

## Goal

Staff with lead access get `/admin/leads`: every lead they may see, newest first, with search, filters and pages. The dashboard and the menu link to it.

## Non-goals

- The lead detail page `/admin/leads/[id]` (status, assignee, notes): its own spec, `M2-05b-lead-detail` (Q2).
- Adding a lead by hand (M4-01), a board view (M4), column sorting (the API has no sort) and export.
- Any API change in this spec. The API decides which leads each person sees.

## Acceptance criteria

AC-1 Menu and access
Given a super admin, admin or sales person
When the admin shell renders
Then the menu and Ctrl K palette show "Leads"; operations and accounts get no item, and `/admin/leads` sends them to `/403`.

AC-2 The list
Given the API answers with leads
When the page renders
Then the title shows the total ("134 leads"); desktop shows a table and phones a card list, with the columns in UI states.

AC-3 Open statuses first
Given someone opens `/admin/leads` with no status in the URL
When the list loads
Then it asks only for New, In discussion, Quoted and Postponed, and the status filter shows those four ticked.

AC-4 Search and filters
Given the filters in UI states
When someone types a name, email or phone, or changes a filter
Then the list asks the API again with those values and goes back to page 1; "Clear filters" works as Q4 decides.

AC-5 Assigned filter by role
Given a super admin or admin
When the filters render
Then "Assigned to" offers Anyone, Me, Unassigned (and staff names as Q3 decides); sales see neither this filter nor the column.

AC-6 Pages
Given more than 20 matching leads
When the list renders
Then it shows "Showing 21 to 40 of 134" and numbered pages; the current rows stay, marked busy, while the next page loads.

AC-7 URL state
Given a filtered list on page 2
When someone reloads, shares the link or presses Back
Then the same search, filters and page show again; unknown values in the URL are ignored.

AC-8 Rows open the lead
Given a row or card
When someone clicks it or presses Enter on it
Then `/admin/leads/<id>` opens (Q2). Phone numbers in rows are plain text, not call or WhatsApp links.

AC-9 Dashboard links
Given the `m2-07` dashboard (M2-04 AC-9)
When it renders
Then the count card opens the inbox filtered to New, each newest-lead row opens its lead, and "View all leads" opens the inbox.

AC-10 States
Given the list is loading, empty, has no match or fails
When the page renders
Then it shows the matching state from Error behavior.

## UI states

| Column (table) | Shows |
| --- | --- |
| Received | Date and time, Pakistan time ("November 15th, 2026, 9:42 PM") |
| Name | Name, phone below |
| Request | The M2-04 request line ("Trip · Naran, Kaghan & Babusar Top Tour") |
| Travel | Start date ("December 4th, 2026") or "Not set" |
| People | "2 adults, 1 child" |
| Source, Status | Source label; the M2-04 status badge |
| Assigned to | Name or the "Unassigned" badge (super admin and admin only) |

Filters: search ("Name, email or phone"), status (any of the nine), assigned to (AC-5), source, request type. "More filters": city, destination, received from and to, travel from and to (the M1 `DateField`).

## Affected modules

- New route `src/app/admin/leads` (page and its `_components`: filters, table, card list).
- `src/hooks` (one leads list hook); `src/lib/leads.ts` (source labels, people line, open statuses).
- `src/lib/auth` (the "Leads" menu item); `src/app/admin/_components` (dashboard links, AC-9).
- MSW handlers; one Maestro flow in a new `.maestro/11_admin` folder.
- Mockup `docs/design/mockups/m2-09-leads-inbox.html` (reference only, Q1).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listLeads` `GET /api/v1/admin/leads` | `page`, `pageSize=20`, `status[]`, `assignee` (`me`, `none`, id), `source`, `requestType`, `q`, `city`, `destination`, `createdFrom`/`createdTo`, `travelFrom`/`travelTo` | 200 `LeadListResponseDto` (`data`, `meta.total`); 400, 401, 403 |
| Staff names for AC-5 | as Q3 decides | Not in the client today: `listStaff` is super admin only, `GET /admin/staff/options` is planned for API M4-01 |

## Data and transaction behavior

- One browser query per search, filter and page combination, key `['admin', 'leads', 'list', <filters>]`, through the `/api/v1` rewrite.
- The URL holds the search, filters and page (AC-7); the page reads them and asks the API.
- Search asks the API after typing stops (about half a second) or on Enter, never on each key.
- Read only: no writes. The total and the page count come from `meta`, never counted on the web.
- Refresh as M2-04 Q2 A: on page open with stale data, on tab focus, and on "Try again".

## Authorization behavior

| Role | Menu item and page | Assigned filter and column |
| --- | --- | --- |
| Super admin, admin | yes | yes |
| Sales | yes, only their own leads (API M2-10) | no |
| Operations, accounts | no, `/403` | no |

Hiding the filter is not security: the API scopes every answer.

## Error behavior

| Case | What the person sees |
| --- | --- |
| Loading | Row or card skeletons; the list marked busy |
| No leads at all | "No leads yet. Quote requests from the website appear here." |
| No match | "No leads match these filters" with "Clear filters" |
| Network, 5xx, 400, 403 | "We could not load the leads", "Check your connection and try again." and "Try again" |
| 401 | Sent to `/login?next=` with this page and its filters |

## Observability behavior

No new logging. No lead names, phones, emails or search text in logs or the console; no console errors.

## Assumptions

- Status, source and request type labels come from `src/lib/leads.ts`; round 3 may change tones there in one place.
- Dates: received with `formatDateTime`, travel start with `formatCalendarDate`, filter days sent as Pakistan days.

## Decisions (owner, November 26th, 2026)

- Q1 A: M2-08 round 3 (`m2-09`, `m2-10`) is approved first. Its review (November 26th, 2026) adds the lead number, sorting, page size, new column names and searchable filters; this spec is updated after round 3 and API `M2-13` (`docs/PROGRESS.md`).

## Open questions
- Q2 Split. List and detail together need about 18 criteria. (A) Two specs, M2-05 and M2-05b, on one branch and one pull request, so rows link from day one. (B) One big spec. (C) Two pull requests; rows are not links until M2-05b. Recommend A.
- Q3 Staff names. Bilal (admin) wants Sara's leads, but no endpoint gives him the staff list, and M2-05b's assignee picker needs the same list. (A) A small API slice first: `GET /admin/staff/options` for super admin and admin, moved forward from M4-01. (B) Anyone, Me and Unassigned only until M4-01. Recommend A.
- Q4 Clear filters. Bilal clears his filters. (A) Back to the four open statuses, with an "All statuses" choice in the status filter. (B) Every status, all 134 leads. Recommend A.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Unit, page | "Leads" for three roles only; operations redirected to `/403` |
| AC-2 | Component (MSW) | total in title; table columns; card list |
| AC-3 | Hook (MSW) | no status in URL asks for the four open statuses |
| AC-4 | Component (MSW) | search after a pause and on Enter; each filter sent; page back to 1; Clear filters |
| AC-5 | Component | assigned filter and column for admins; none for sales |
| AC-6 | Component (MSW) | "Showing 21 to 40 of 134"; page 2 request; busy while loading |
| AC-7 | Page | filters read from the URL; unknown values dropped |
| AC-8 | Component | row click and Enter open the lead; phone is plain text |
| AC-9 | Component | count card, rows and "View all leads" are links |
| AC-10 | Component (MSW) | skeletons; empty; no match; 500 and network error with "Try again"; 401 to `/login` |
| AC-1, AC-4 | Maestro | super admin opens Leads, filters New, opens a lead |
