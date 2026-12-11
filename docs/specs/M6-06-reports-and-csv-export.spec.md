# M6-06 Reports and CSV export

Status: approved
Repo: web
Related spec: web M6-08 (mockup `m6-04-reports.html`, Q2 A), web M6-02 (Overview's spent by category). API: M6-06
(implemented).
Drafted: December 11th, 2026. Owner's answer the same day: Q1 A. Notes: `M6-06-reports-and-csv-export-notes.md`.
Approved: December 11th, 2026 (owner, in chat: "a, approved").

## Goal

A new `/admin/reports` page shows every trip run that starts in a chosen date range, with its money, the range's
totals and spending by category. Super admin, admin and accounts read it and download it as a CSV file for Excel.

## Non-goals

- Charts, a PDF of the report, reports by customer, vendor or staff, any API change.
- Any figure worked out in the browser: every amount and total comes from the API (Q1 A is the one count).

## Acceptance criteria

AC-1 Menu and access
Given a signed-in staff member
When the admin menu shows
Then super admin, admin and accounts see "Reports" after "Trip runs" (Operations); sales and operations do not, and
opening `/admin/reports` sends them to `/403`.

AC-2 Range
Given the page opens without dates
When it loads
Then the range reads "December 1st to 31st, 2026" (this month), and the URL holds `?from=2026-12-01&to=2026-12-31`.
The picker offers "This month", "Last month" and "This year"; the report asks again only once both days are set.

AC-3 Cards
Given the report has loaded
When the cards show
Then "Trip runs" 4 ("Starting in December 2026"), "Received" PKR 710,000 ("Every payment on these runs"), "Spent"
PKR 530,750 ("Every expense on these runs") and "Profit" PKR 179,250 ("Received minus spent"); a loss reads "- PKR".

AC-4 Against the quotations
Given runs with a quotation in the range
When the report shows
Then "Against the quotations", "Only the 2 runs with a quotation" lists Expected, Balance due and Expected profit
from the totals. The count is the rows with an Expected amount (Q1 A); with none, the part is hidden.

AC-5 Trip runs table
Given the rows
When they show
Then "Oldest start first · every status" heads a table (Trip run, Status, Expected, Received, Balance due, Spent,
Profit, Expected profit), as cards below 1024 px. The title links to the run; under it "Farhan Malik · December 6th to
11th, 2026"; no quotation reads "None".

AC-6 Total line and footnote
Given the table
When it ends
Then a last line "Total, 4 trip runs" shows the API totals, and below: "A run's figures count all its payments and
expenses, whatever their date. Archived runs, payments and expenses never count."

AC-7 Spent by category
Given spending in the range
When the report shows
Then "Spent by category", "These 4 runs · highest first" lists each category with its count ("5 expenses"), amount
and bar, and "Not in use" on a retired category, as the Overview (web M6-02).

AC-8 Empty range
Given no run starts in the range
When the report loads
Then the cards read 0, the quotation and category parts are hidden, and "No trip runs start in this range", "Pick
other dates. The CSV of this range has the header and a Total line of zeros." shows; the CSV stays available.

AC-9 Range too long
Given a range of more than 366 days (for example January 1st, 2025 to December 31st, 2026)
When the API answers 400
Then "The range can be at most 366 days" shows under the range, the panel "Pick a shorter range", "A report covers up
to 366 days, for example one year." replaces the report, and "Download CSV" is hidden.

AC-10 CSV
Given the report for December 2026
When "Download CSV" is tapped
Then the API's file saves as `trip-runs-2026-12-01-to-2026-12-31.csv` with the toast "Downloading
trip-runs-2026-12-01-to-2026-12-31.csv", "One line per run and a Total line; it opens in Excel."; a failure shows
"We could not download the CSV".

## Affected modules

- New route `src/app/admin/reports` (page, `_components`); `src/lib/auth` (`reports` area and menu item).
- New `src/hooks/use-reports.ts` and MSW handlers; `src/lib/reports.ts` (range presets and URL).
- Reused: `DateRangeChip`, `SummaryCard` and `SpentByCategory` (moved to `src/app/admin/_components` for both pages),
  `StatusBadge`, `MoneyText`. Motion as DESIGN.md "Motion". Maestro `ad19_reports.yaml`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getTripRunsReport` | `from`, `to` (`YYYY-MM-DD`) | `{ from, to, data, totals, spentByCategory }`; 400; 401; 403 |
| `exportTripRunsReportCsv` | same | 200 `text/csv`; 400; 401; 403 |

## Data and transaction behavior

- Key `['admin', 'reports', 'trip-runs', { from, to }]`; read only, nothing is written or invalidated.
- The range lives in the URL, so a link opens the same report; changing it replaces the history entry.
- Every amount, total and category figure is shown as the API sends it; only the AC-4 count is made here (Q1 A).
- The CSV downloads once per tap; the button is busy while it downloads.

## Authorization behavior

| Role | Menu item and page | CSV |
| --- | --- | --- |
| Super admin, admin, accounts | yes | yes |
| Sales, operations | no; `/403` | no (API 403) |

The API is the real gatekeeper; the menu only hides the item.

## Error behavior

| Case | Shows |
| --- | --- |
| Loading | skeleton cards and table, "Loading the report" |
| No runs | AC-8 |
| Range too long (400) | AC-9, with the API's message; a missing or bad day in the URL opens this month |
| Load failed, offline or 5xx | "We could not load the report", "We could not reach the server. Please try again in a minute." with "Try again" |
| CSV failed | AC-10 toast |
| 401 | `/login?next=` with the page, as M2-03; 403 as AC-1 |

## Observability behavior

No new logging; no names or amounts in logs or the console; no console errors.

## Assumptions

- The default range is this month, as the mockup; "This year" is January 1st to December 31st (365 or 366 days).
- The card hint names the month for a whole month ("Starting in December 2026"), else the range ("Starting December
  1st to 15th, 2026").

## Decisions (owner, December 11th, 2026)

- Q1 A: the page counts the runs with a quotation for display only; with none, "Against the quotations" is hidden.

## Implementation notes

- The menu item links `/admin/reports` directly: a link constant would push `src/lib/auth/index.ts` past 200 lines.
- The range picker is the shared `DateRangeChip` ("Dates: December 1st to 31st, 2026"), not the mockup's input-style
  field. No browser check yet (needs the API).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/lib/auth/index.test.ts` | `reports` roles; menu item per role |
| AC-1 | Component | `src/app/admin/reports/page.test.tsx` | sales and operations go to `/403` |
| AC-2 | Unit | `src/lib/reports.test.ts` | this month, last month, this year; range from the URL |
| AC-2 to AC-9 | Component (MSW) | `reports/_components/TripRunsReport.test.tsx` | cards, quotation part, rows, total, categories, empty, 400, failed, retry |
| AC-10 | Component (MSW) | `reports/_components/DownloadCsv.test.tsx` | file name and toast; failure toast |
| AC-2, AC-10 | Maestro | `ad19_reports.yaml` | open Reports, pick last month, download CSV; written, not run (needs the test API) |

Red (December 11th, 2026): 4 new test files failed on missing modules (`./reports`, `./page`, `./TripRunsReport`,
`./DownloadCsv`); 3 auth tests failed on missing behavior (no `reports` area, no Reports menu item). Green: 354 test
files, 2459 tests passed (the AdminShell menu test now lists Reports for accounts); lint, typecheck and format clean.
