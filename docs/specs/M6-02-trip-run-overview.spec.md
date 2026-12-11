# M6-02 Trip run overview

Status: approved
Repo: web
Related spec: web M6-08 (mockup `m6-02` Overview), web M6-01 (run page). API: M6-05 (trip summary, implemented).
Drafted: December 11th, 2026. Owner's answers the same day: Q1 A to Q4 A ("keep the suggestions"). Notes: `M6-02-trip-run-overview-notes.md`.
Approved: December 11th, 2026 (owner, in chat: "approved").

## Goal

On a trip run's page, staff who may read its money see the Overview: received, spent and profit or loss, the figures against the quotation, and spending by category, all as the API sends them.

## Non-goals

- The Expenses and Payments tabs, "Add expense" and the receipt viewer (web M6-03 to M6-05).
- Reports across runs (web M6-06). Any API change. Any sum or difference worked out in the browser.

## Acceptance criteria

AC-1 Tab row (Q1)
Given the run page of M6-01
When a role that may read the summary opens it
Then a "Trip run" tab row shows with Overview selected, and the Details card sits beside it from 1024 px (below it on phones).

AC-2 Summary cards
Given the summary loaded for the super admin, an admin or accounts
When the Overview shows
Then three cards show Received with "2 payments", Spent with "23 expenses", and Profit with "Received minus spent"; zero counts read "No payments yet" and "No expenses yet".

AC-3 Loss
Given `profit` is below 0
When the Profit card shows
Then it is titled "Loss" and reads "- PKR 94,350" in the loss color; 0 and above read "Profit" in the success color (DESIGN.md summary card).

AC-4 Against the quotation
Given the run has a quotation
When "Against the quotation" shows
Then it lists "Expected (QT-2026-0031 total)", "Balance due" and "Expected profit" with "Expected minus spent"; a balance at or below 0 reads "Fully paid" with a check.

AC-5 No quotation (Q4)
Given `expected` is null for a reader with payment access
When "Against the quotation" shows
Then it reads "This run has no quotation, so there is no expected total, balance due or expected profit." and no figures.

AC-6 Spent by category
Given `spentByCategory` has rows
When "Spent by category" shows ("Highest first")
Then each row shows the name, "6 expenses", the amount and a bar for its share of all spending, in the API's order; an inactive category carries "Not in use".

AC-7 No expenses
Given `expenseCount` is 0
When "Spent by category" shows
Then it reads "No expenses recorded yet" and "Expenses added on the trip show here by category."

AC-8 Operations (API M6-05 AC-7)
Given operations on a run it is assigned to
When the Overview shows
Then only Spent and Spent by category show, with "Money received, the balance and profit are for accounts and admins."; no Received, Profit or quotation figures.

AC-9 Operations not assigned (Q3)
Given operations on a run it is not assigned to
When the summary answers 403
Then the Overview reads "You are not assigned to this trip run"; the header and Details still show.

AC-10 Sales (Q2)
Given sales opens a run
When the page shows
Then there is no tab row and no summary request; the header and Details show as in M6-01 (roles-and-routes.md: no trip summary for sales).

## Affected modules

- `src/app/admin/trip-runs/[id]/_components`: `TripRunView` (tab row and two-column layout) and a new Overview component.
- `src/hooks/use-trip-runs.ts`: the summary hook; its MSW handler. `src/lib/auth/index.ts`: area `trip-run-summary`.
- Reused: `MoneyText`, `EmptyState`, `ErrorState`, `Badge`, `Skeleton`; the summary card row in DESIGN.md. Motion as DESIGN.md "Motion".
- `.maestro/11_admin/ad14_trip_runs.yaml`: a new run's Overview shows "No expenses yet".

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getTripRunSummary` | `id` | 200 `TripRunSummaryDto`; 403; 404 "Trip run not found" |
| `getTripRun` (M6-01, already loaded) | `id` | `quotation.number` for the Expected label |

## Data and transaction behavior

- Query key `['admin', 'trip-runs', <id>, 'summary']`. M6-01's edit and status changes refetch it; an archive does not (it would answer 404).
- Expense and payment writes (web M6-03 to M6-05) must refetch it; not in this slice.
- Read only: no writes. Every figure, count and the category order come from the API.

## Authorization behavior

| Role | Overview |
| --- | --- |
| Super admin, admin, accounts | every figure |
| Operations | assigned runs, spending only (AC-8); others 403 (AC-9) |
| Sales | no tab row, no request (AC-10) |
| Customer | `/403` for the page, as M6-01 |

Hiding figures is not security: the API sends payment figures as null for operations.

## Error behavior

| Case | Shows |
| --- | --- |
| Summary loading | three skeleton cards and a skeleton list; header and Details already shown |
| Summary failed or offline | "We could not load the figures" with "Try again"; the rest of the page stays |
| Summary 404 (archived meanwhile) | the page's "Trip run not found", as M6-01 |
| 401 | `/login?next=` with the page, as M2-03 |

## Observability behavior

No new logging. No customer names or amounts in logs or the console; no console errors.

## Assumptions

- The summary loads on its own, beside the run; a failure there never hides the header or Details.
- Bar length is the category's share of `spent`, as the mockup draws it, rounded to 5% steps with Tailwind fraction widths (no inline width); a share under 5% shows the mockup's smallest sliver.

## Decisions (owner, December 11th, 2026)

- Q1 A: the tab row shows now with Overview alone; web M6-04 and M6-05 add Expenses, Payments and `?tab=`.
- Q2 A: sales sees the header and Details only until web M6-05; the mockup's dashed sales box is not built.
- Q3 A: operations on a run it is not assigned to sees the API's 403 message in the Overview (AC-9).
- Q4 A: one no-quotation text for scratch and departure runs (AC-5); it replaces the mockup's "This run started from scratch" wording.

## Implementation notes

- The run page asks for the summary only for roles with the new `trip-run-summary` area (sidebar icon: Compass, as Trip runs).
- The Overview is `TripRunOverview/index.tsx`, with the category list in `SpentByCategory.tsx` to stay under 200 lines.
- The Details rows stack term over value from 1024 px, as the mockup's side card, so they fit the 20rem column.
- The tab row is a one-tab `tablist`; keyboard moves between tabs come with the second tab (web M6-04).
- The Maestro flow `ad14_trip_runs.yaml` checks the new run's Overview; written, not run (needs the test API).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-9, AC-10 | Component (MSW) | `[id]/_components/TripRunView.test.tsx` | tab row per role; sales sends no summary request; 403 message; 404; Try again; refetch after an edit |
| AC-2 to AC-7 | Component | `[id]/_components/TripRunOverview/index.test.tsx` | cards, counts, loss, quotation, fully paid, no quotation, categories, empty |
| AC-8, AC-9 | Component | `[id]/_components/TripRunOverview/index.test.tsx` | operations spending only; 403 message |
| AC-6 | Unit | `src/lib/trip-runs.test.ts` | share to bar step; sliver under 5% |
| AC-10 | Unit | `src/lib/auth/index.test.ts` | `trip-run-summary` for all but sales |
| Errors | Component | `[id]/_components/TripRunOverview/index.test.tsx` | loading, failed with Try again |
| AC-1, AC-2, AC-5, AC-7 | Maestro | `ad14_trip_runs.yaml` | new run's Overview: no payments, no quotation, no expenses |

Red (December 11th, 2026): the Overview test file failed on its missing module; 11 tests failed (the area, `spendBarStep`, and in `TripRunView` no tab, no 403 message, no 404, no figures).

Green (December 11th, 2026): the full run passed, 333 test files and 2222 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
