# M6-01 Trip runs list and create

Status: approved
Repo: web
Related spec: web M6-08 (mockups `m6-01`, `m6-02` header). API: M6-01 (trip runs, built), M4-03 (quotations), M3-07 (departures).
Drafted: December 10th, 2026. Owner's answers the same day: Q1 A to Q4 A ("keep the suggestions").
Approved: December 10th, 2026 (owner, in chat: "approved") Notes: `M6-01-trip-runs-list-and-create-notes.md`.

## Goal

Staff can see every trip run at `/admin/trip-runs`, and operations or the super admin can start one (from an accepted quotation, a departure or from scratch), then edit it, change its status and archive it from its page.

## Non-goals

- The Overview, Expenses and Payments tabs and "Add expense" (web M6-02, M6-04, M6-05, M6-03). The run page here has only the header and the Details card.
- The "Reports" menu item (web M6-06). Staff on a run (API M6-01b). Changing the source after create (the API refuses it).
- Any API change.

## Acceptance criteria

AC-1 Menu
Given a staff member
When the admin menu or command palette shows
Then "Trip runs" sits under Operations for every staff role; a customer on `/admin/trip-runs` gets `/403`.

AC-2 List
Given trip runs exist
When `/admin/trip-runs` opens
Then rows show title, customer or group, dates ("December 6th to 11th, 2026"), people, status badge and where it started (quotation number, "Departure, December 24th, 2026" or "From scratch"), latest start first; cards below 1024 px; each row opens the run.

AC-3 Search and filters
Given the list
When someone searches (title or customer), picks Status chips with Include or Exclude, a start-date range or a page
Then the list asks the API with them, keeps them in the URL, and "Clear filters" resets them.

AC-4 Start a run
Given operations or the super admin on `/admin/trip-runs/new`
When they pick how the trip starts (an accepted quotation, a departure, from scratch)
Then a quotation fills title, dates, customer and people, and a departure (trip first, then its date, Q2 A) fills title, dates and people, as the API would (API M6-01 AC-2 to AC-4, Q1 A); every field stays editable.

AC-5 Create
Given valid details (limits as API M6-01: title 3 to 120, customer 2 to 120, people 1 to 500, notes up to 1,000, end not before start)
When they press "Create trip run"
Then one `createTripRun` request is sent; the button shows "Creating…" and stays off; on 201 the run's page opens with the toast "Trip run created".

AC-6 Create refused
Given the API answers 400 or 409
When the answer arrives
Then 400 field errors show under their fields; the 409 messages (quotation not accepted, already has a run, departure cancelled) show under the picker, without a link (Q3 A).

AC-7 Run page header
Given `/admin/trip-runs/<id>`
When it opens
Then it shows the title, status badge, dates, customer and people, and the Details card (customer and "Has an account", dates, people, started from with a link, trip, notes, created by and date).

AC-8 Edit
Given a writer on the run page
When they save the "Edit trip run" dialog with changed fields
Then one `updateTripRun` request sends only the changed fields; the page updates with the toast "Trip run updated"; 400 errors show on the fields.

AC-9 Change status
Given a writer and a run that is planned or ongoing
When they open "Change status"
Then only the allowed next steps show (planned: Mark as ongoing, Cancel trip run; ongoing: Mark as completed, Cancel trip run); completed and cancelled show "Completed and cancelled are final"; completing and cancelling ask to confirm first.

AC-10 Archive
Given a writer
When they confirm "Archive this trip run?"
Then `archiveTripRun` is sent; on 204 the list opens with the toast "Trip run archived".

AC-11 Read only
Given admin, sales or accounts
When they open the list or a run
Then they see a "Read only" badge and no New trip run, Edit, Change status or Archive; `/admin/trip-runs/new` shows `/403`.

AC-12 Dashboard card (Q4 A)
Given any staff role on `/admin`
When the dashboard loads
Then an "Upcoming trip runs" card shows the API's `upcomingTripRuns` and "View trip runs" (Planned, from today); operations and accounts see it instead of "Nothing to show here yet"; no "Next" line (the API gives no next run).

## Affected modules

- New routes `src/app/admin/trip-runs` (list), `new`, `[id]`, each with its `_components`; noindex.
- `src/lib/auth/index.ts`: areas `trip-runs` and `trip-run-editing`, the "Trip runs" menu item; `src/lib/constants.ts`: the page link.
- `src/hooks`: list, detail, create, update and archive hooks; MSW handlers. `src/app/admin/page.tsx` and `_components`: the AC-12 card.
- Reused shared pieces: `SearchBox`, `FilterChip`, `ListPages`, `DataTable`, `StatusBadge`, `ConfirmDialog`, form fields. Motion as DESIGN.md "Motion"; a Maestro flow in `.maestro/11_admin`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listTripRuns` | `q`, `status[]`, `statusMode`, `from`, `to`, `page`, `pageSize` | 200 `TripRunListDto`; 400, 401, 403 |
| `createTripRun` | details, plus `quotationId` or `departureId` (never both) | 201 `TripRunDto`; 400, 404, 409 |
| `getTripRun` | `id` | 200 `TripRunDto`; 404 "Trip run not found" |
| `updateTripRun` | changed fields or `status` | 200 `TripRunDto`; 400, 404, 409 |
| `archiveTripRun` | `id` | 204; 404 |
| `listQuotations` | `status=accepted`, `q` | the quotation picker (number, lead name, total) |
| `getQuotation` | `id` | the fill: trip line, travel start date, lead name and people |
| `listAdminTrips`, `getAdminTrip` | `status=published`, `q`; `id` | the trip picker; its length, Day 0 and scheduled departures |

## Data and transaction behavior

- The URL keeps `q`, `status`, `statusMode`, `from`, `to` and `page`; 20 rows a page, as the other admin lists.
- Query keys `['admin', 'trip-runs', 'list', <query>]` and `['admin', 'trip-runs', <id>]`. Create, edit, status and archive refetch the list, the run and the dashboard (its `upcomingTripRuns`).
- Every write sends once: its button is off and busy while it runs. No optimistic changes.

## Authorization behavior

| Role | List and run page | New, Edit, Change status, Archive |
| --- | --- | --- |
| Super admin, operations | yes | yes |
| Admin, sales, accounts | yes, "Read only" | hidden; `/new` is `/403` |
| Customer | `/403` | no |

Hiding a button is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| List loading, none yet, no match, failed | skeleton rows; "No trip runs yet" with New trip run (writers); "No trip runs match"; "We could not load the trip runs" with "Try again" |
| Run 404, failed | "Trip run not found" with "All trip runs"; "We could not load this trip run" with "Try again" |
| 409 on status or archive | the API's message in the dialog ("A trip run that is completed cannot become ongoing", "This trip run was just changed; reload and try again") |
| Network failure on a write | "We could not reach the server. Please try again in a minute." in the form or dialog |
| 401 | `/login?next=` with the page, as M2-03 |

## Observability behavior

No new logging. No customer names or notes in logs or the console; no console errors.

## Assumptions

- "Mark as ongoing" needs no confirm (it is not final); completing and cancelling do, as the mockup.
- The quotation picker lists accepted quotations; one that already has a run is refused by the API (AC-6).

## Decisions (owner, December 10th, 2026)

- Q1 A: the web fills the form from the quotation or departure and its trip, with the API's rules: a quotation's first trip line (else the quotation number as title), the end date from the trip's length with Day 0 (as the trip pages).
- Q2 A: departures are picked in two steps, the published trip, then one of its scheduled dates; this differs from the one picker in the approved `m6-01`.
- Q3 A: no "Open it" link on the 409; the API gives no run id.
- Q4 A: the dashboard's "Upcoming trip runs" card is built here (AC-12); no M6 slice owned it.

## Implementation notes

- The web fills the New form (Q1 A) once per pick; a quotation without a trip line leaves People to type (operations cannot read the lead).
- The content list gained an opt-in start-date range (`from`, `to`) and a shared `DateRangeChip`; other lists are unchanged.
- `AdminArea` now comes from the area table, to keep `src/lib/auth/index.ts` under 200 lines.
- The dashboard card replaces `NoLeadAccess` for operations and accounts, who now ask only `GET /admin/dashboard`.
- The Maestro flow is `ad14_trip_runs.yaml` (create, mark as ongoing, archive); written, not run (needs the test API).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/lib/auth/index.test.ts`, `AdminShell/index.test.tsx` | menu item and areas per role |
| AC-2, AC-3 | Component (MSW) | `admin/trip-runs/_components/TripRunsList.test.tsx` | rows, cards, chips, range, URL; empty, no match, error |
| AC-4 | Unit | `src/lib/trip-runs.test.ts` | fill rules, Day 0 end date, body, changed fields |
| AC-4 to AC-6 | Component (MSW) | `admin/trip-runs/new/_components/NewTripRun.test.tsx` | three starts; quotation and departure fill; once; 400; 409 |
| AC-7 to AC-11 | Component (MSW) | `admin/trip-runs/[id]/_components/TripRunView.test.tsx` | header, details; edit; steps; archive; read only |
| AC-11 | Page | `trip-runs/page.test.tsx`, `[id]/page.test.tsx`, `new/page.test.tsx` | roles; `/new` 403 |
| AC-12 | Page (MSW) | `src/app/admin/page.test.tsx` | count and link per role; no empty card |
| AC-5, AC-9, AC-10 | Maestro | `ad14_trip_runs.yaml` | create from scratch, mark as ongoing, archive |

Red (December 11th, 2026): each new test file failed on its missing module (`TripRunsList`, `TripRunView`, `NewTripRun`, the three pages, `DateRangeChip`); the auth, content-list and dashboard tests failed on the missing menu item, range and card.

Green (December 11th, 2026): the full run passed, 332 test files and 2197 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
