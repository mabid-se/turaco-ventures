# M6-04 Expense list and receipt viewer

Status: approved
Repo: web
Related spec: web M6-08 (mockup `m6-02` Expenses tab, receipt viewer, Manage categories), web M6-02 and M6-03. API: M6-02 (implemented) and M6-02b-expense-day-totals (not built yet).
Drafted: December 11th, 2026. Owner's answers the same day: Q1 A, Q2 A. Notes: `M6-04-expense-list-and-receipt-viewer-notes.md`.
Approved: December 11th, 2026 (owner, in chat: "approve run prompt b").

## Goal

The run page gets an Expenses tab: the run's expenses by day, with filters, each receipt photo full screen, Archive,
and a "Manage categories" dialog for the people who keep the books.

## Non-goals

- Edit and read views of one expense (web M6-04b, Q2 A). The Payments tab (web M6-05).
- Any API change other than API M6-02b. Any total worked out in the browser.

## Acceptance criteria

AC-1 The tab
Given the run page for super admin, admin, accounts or operations
When it shows
Then the tabs read Overview and Expenses; Expenses is opened by a tap or by `?tab=expenses`; sales sees no tab.

AC-2 Headline and day groups (Q1 A)
Given the run's expenses
When the tab opens
Then it reads "23 expenses · PKR 214,350 · newest first" and lists them by Pakistan day, newest first, each day
headed "Thursday, December 10th, 2026 · Today" with the API's "5 expenses · PKR 39,600" for that day.

AC-3 A row
Given an expense
When it shows
Then it reads time, category, method badge (Cash or Transaction), note, who added it and the amount on the right.

AC-4 Filters (M6-08 Q7 A)
Given the chips Category (one), Paid by (one) and Date (a range, with "Today" and "Whole trip")
When one is set
Then the list and day totals are asked again, the choice is kept in the URL, and "Clear filters" resets all three.

AC-5 Pages
Given more than 50 expenses
When the list ends
Then it reads "Showing 1 to 50 of 64" with next and previous page, as the other admin lists.

AC-6 Receipt viewer
Given a row with a receipt photo
When "View the receipt: Fuel, PKR 5,400" is tapped
Then the M6-03 viewer opens titled "Receipt: Fuel, PKR 5,400" with "December 10th, 2026, 7:50 AM · Cash · Usman
Tariq"; a row without a photo has no icon.

AC-7 Archive
Given super admin or accounts opens "Actions for Fuel, PKR 5,400" and taps Archive
When "Archive this expense?" ("Fuel · PKR 5,400 · December 10th, 2026") is confirmed with "Archive expense"
Then it reads "Archiving…" once; on success the toast "Expense archived" reads "Fuel · PKR 5,400. The trip totals
are updated." "Keep expense" closes it.

AC-8 Manage categories: list and add
Given super admin or accounts taps "Manage categories"
When the dialog opens
Then it lists every category by name, a turned-off one marked "Not in use"; "New category" (2 to 40 characters,
"For example: Porter") adds one with "Adding…"; Done closes it.

AC-9 Manage categories: rename, turn off, turn on
Given a category in the dialog
When "Rename Meals" ("New name for Meals", Save name), "Turn off Meals" or "Turn on Porter" is used
Then the change is saved and shows at once; a taken name reads the API's 409 under the field.

AC-10 Who sees what
Given the Expenses tab
When it shows for each role
Then actions and buttons follow the Authorization table; operations not on the run sees "You are not assigned to
this trip run" and "Operations see and add expenses only on the trip runs they work on. Ask an admin if this one is
yours."

## Affected modules

- `src/app/admin/trip-runs/[id]`: page (tab and filters from the URL); `_components`: TripRunTabs, TripRunExpenses
  (filters, days, archive), ManageCategories; ReceiptViewer reused as is.
- `src/hooks`: `use-expenses.ts` (tabs in the URL, list, archive), `use-expense-categories.ts`; MSW handlers.
- `src/lib/auth/index.ts`: areas `expenses` (read) and `expense-books` (archive, categories). `src/lib/expenses.ts`:
  the filter and URL rules, row and toast lines.
- Reused: `EmptyState`, `ErrorState`, `ConfirmDialog`, `FormAlert`, `ClearFilters`, `DateRangeChip`, `ListPages`;
  DESIGN.md receipt viewer, Motion. Maestro `ad16`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listTripRunExpenses` | `id`; `page`, `pageSize` 50, `categoryId`, `paymentMethod`, `from`, `to` | `{ data, meta, days }`, `days` from API M6-02b; 403; 404 |
| `getTripRunSummary` (M6-02) | `id` | `expenseCount`, `spent` for the headline |
| `archiveExpense` | `id` | 204; 403; 404 "Expense not found" |
| `listExpenseCategories` | none (every category) | `{ data }`: id, name, isActive |
| `createExpenseCategory` | `name` | 201; 400; 409 "An expense category with this name already exists" |
| `updateExpenseCategory` | `id`; `name` or `isActive` | 200; 400; 404; 409 as above |

## Data and transaction behavior

- List key `['admin', 'trip-runs', <id>, 'expenses', <filters and page>]`; the M6-03 save already refreshes it.
- URL: `?tab=expenses&category=&method=&from=&to=&page=`; a filter change goes back to page 1.
- Archive refreshes the run's expense lists and summary. A category change refreshes every
  `['admin', 'expense-categories']` list and the expense lists. Each write button is locked while it runs.
- The headline is the whole run (summary), unchanged by filters; the Category filter lists every category.

## Authorization behavior

| Role | Tab | Row actions | Manage categories |
| --- | --- | --- | --- |
| Super admin, accounts | yes | Archive | yes |
| Admin | yes, read only | none | no |
| Operations | yes; its runs only (AC-10) | none until web M6-04b | no |
| Sales | no (Payments in web M6-05) | none | no |

The API decides; a 403 on a write shows its message (Error behavior).

## Error behavior

| Case | Shows |
| --- | --- |
| Loading | five skeleton rows, "Loading the expenses" |
| None yet | "No expenses yet", "Add each expense on the trip, with a photo of the receipt. They show here by day." and "Add expense" for those who add (M6-03 AC-1) |
| No match | "No expenses match", "Try another category, method or date, or clear the filters." |
| List failed, offline or 5xx | "We could not load the expenses", "We could not reach the server. Please try again in a minute." with "Try again" |
| Archive 404 | "Expense not found" in the dialog; the list is asked again |
| Archive or category failed | "We could not reach the server. Please try again in a minute." in the dialog |
| 403 on a write | the API's message in the dialog |
| 401 | `/login?next=` with the page, as M2-03 |

## Observability behavior

No new logging; no amounts, notes or photo addresses in logs or the console; no console errors.

## Dependencies

- API `M6-02b-expense-day-totals` built and merged, then `npm run generate:type`. Until then only AC-2 waits.

## Decisions (owner, December 11th, 2026)

- Q1 A: each day's count and amount come from the API (`days`, filters applied); the page adds nothing up (AC-2).
- Q2 A: edit and read views move to web `M6-04b-expense-edit-and-read-view`; here operations has no row menu.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-10 | Component (MSW) | `[id]/_components/TripRunView.test.tsx` | tab per role, `?tab=expenses` opens it |
| AC-1, AC-4 | Page | `[id]/page.test.tsx` | `?tab=expenses&method=cash` opens filtered |
| AC-2 to AC-7, AC-10, errors | Component (MSW) | `[id]/_components/TripRunExpenses/index.test.tsx` | days, row, filters, pages, viewer, archive, states |
| AC-8, AC-9 | Component (MSW) | `[id]/_components/ManageCategories/index.test.tsx` | list, add, rename, turn off and on, 409, failed |
| AC-4, AC-7 | Unit | `src/lib/expenses.test.ts`, `src/lib/auth/index.test.ts` | URL rules, toast line; `expenses`, `expense-books` |
| AC-1, AC-7 | Maestro | `ad16_expense_list.yaml` | Expenses tab, archive; written, not run (needs the test API) |

Red (December 11th, 2026): 16 tests failed on missing behavior (the lib rules, the two areas, the Expenses tab); the
two component files failed on their missing modules.

Green (December 11th, 2026): the full run passed, 340 test files and 2332 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.

## Implementation notes

- AC-2's day count and amount are not built: `days` waits for API M6-02b. The day headings and rows are built.
- Category and Paid by use a one-pick chip in the Expenses folder: the shared `FilterChip` picks several values with
  Include and Exclude, and the API takes one of each (M6-08 Q7 A).
- A date preset keeps the panel open, as on the trip runs list; the category hooks sit in their own file to keep
  `use-expenses.ts` under the hooks' 150-line limit.
