# M6-08 Batch 6 mockups (M6 trip operations and finance)

Status: implemented
Repo: web
Related spec: web M5-10-m5-mockups (round pattern), M4-09 (shared rules, AC-12). API: M6-01 to M6-06 and M5-03, all built.
Drafted: December 10th, 2026. Owner's answers the same day: Q1 B, Q2 A to Q5 A ("keep suggestions"), Q6 A to Q8 A. Notes: `M6-08-m6-mockups-notes.md`.
Approved: December 10th, 2026 (owner, in chat: "approved, go ahead")
Tests: n/a (mockup). `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts` still scan `docs/design/mockups`.

## Goal

Give the owner a reviewable HTML mockup for every M6 screen (trip runs, expenses, payments, reports), so the web M6 slices are built from approved screens. Three rounds; each is approved before the next starts.

## Non-goals

- No design system change: a missing token goes through skill `design-system`. No file in `src/`.
- No fields or actions beyond the API's M6 contract (table below).
- No receipt PDF mockup (Q4 A): the API draws it (API M6-04).
- No staff assigned to a run (API M6-01b is not built); no moving an expense to another run; no offline saving.

## Acceptance criteria

AC-1 (Round 1: trip runs list) Given `m6-01-trip-runs.html` (`/admin/trip-runs`), when opened, then it shows the `m4-04` list frame with search (title or customer), Status chips with Include and Exclude, a start-date range, and rows of title, customer, dates, people, status and the linked quotation or departure.

AC-2 (Round 1: new trip run) Given `?view=new` (`/admin/trip-runs/new`), when opened, then it asks how to start (from scratch, an accepted quotation, a departure); picking one fills title, dates, customer and people, which stay editable; the API's 409 messages show on the picker.

AC-3 (Round 1: run page) Given `m6-02-trip-run.html` (`/admin/trip-runs/[id]`), when opened, then a header shows title, status badge, dates, customer, people and links (quotation, trip), with Edit, "Change status" (only the allowed next steps) and Archive behind a confirm; tabs are Overview, Expenses and Payments (Q1 B).

AC-4 (Round 1: overview) Given the Overview tab, when opened, then cards show received, spent and profit or loss (marked as a loss when negative), and below them expected, balance due, expected profit and spent by category (highest first), all from the sample.

AC-5 (Round 2: add expense on a phone) Given `m6-03-add-expense.html` (`/admin/trip-runs/[id]/expenses/new`) at 375 px, when opened, then amount is first and focused; quick-add chips (Toll, Fuel, Breakfast) fill category and note; category, Cash or Transaction, date and time (now), note and receipt photo (camera or gallery) sit above one large Save in thumb reach.

AC-6 (Round 2: expense states and install) Given the add-expense screen, when it is used, then it shows field errors, photo upload progress, a failed upload with "Try again", saving, and a saved toast with "Add another"; an "Install Turaco on your phone" banner can be dismissed (Q5 A).

AC-7 (Round 2: expenses tab) Given the Expenses tab, when opened, then expenses are grouped by day with the sample's daily subtotal, with one category, one method and a date range as filters (Q7 A); a row shows time, category, amount (right-aligned), method, note, a receipt icon and who added it.

AC-8 (Round 2: receipt viewer, edit and categories) Given an expense, when its receipt icon is used, then the photo opens full screen (close with Escape); Edit opens the AC-5 form filled in; operations sees "You can edit this until December 12th, 2026, 11:59 PM", then a read view; Archive is behind a confirm.

AC-9 (Round 2: manage categories, Q3 A) Given "Manage categories" on the Expenses tab, when it opens, then a dialog lists the categories with add, rename and deactivate (never delete), the 409 "An expense category with this name already exists", and a deactivated one marked as such.

AC-10 (Round 3: payments tab) Given the Payments tab, when opened, then totals show expected (or "No quotation"), received and balance due ("Fully paid" at or below 0); each payment shows receipt number, paid date, method, reference, received by and amount (right-aligned), newest first.

AC-11 (Round 3: record payment and reports) Given "Record payment", when saved, then the receipt number shows with "Download receipt" and "WhatsApp text" (English and Urdu tabs as `m4-03`); edit keeps the number; Archive needs a confirm. `m6-04-reports.html` (`/admin/reports`) has a date range, a row per run, a total line, spent by category and "Download CSV".

AC-12 (Shared rules) Given any new or changed screen at 375, 768 and 1280 px in light and dark, when viewed, then it follows M4-09 AC-12. Admin screens are PC first with a stacked layout below; the add-expense screen is phone first, one thumb.

## Affected modules

- `docs/design/mockups/`: new `m6-01` to `m6-04`; the admin menu in every admin mockup (Q2 A: "Trip runs" and "Reports"; the planned "Expenses" and "Payments" items go); `index.html`, `README.md`, and `mockup.js` only for a new toggle.
- `docs/design/DESIGN.md`: component rows (summary card, quick-add chip, receipt viewer) once approved.
- `docs/PROGRESS.md`: one line per round.

## API contract

Not applicable: static mockups. The screens show only these API operations and fields:

| Screen | API operations | Fields shown |
| --- | --- | --- |
| Trip runs | `listTripRuns` (status, statusMode, q, from, to), `createTripRun`, `getTripRun`, `updateTripRun`, `archiveTripRun` | title, dates, status, `customerName`, `peopleCount`, notes, `trip`, `departure`, `quotation`, `createdBy` |
| Overview | `getTripRunSummary` | the API M6-05 fields |
| Expenses | `listTripRunExpenses` (categoryId, paymentMethod, from, to), `createExpense`, `updateExpense`, `archiveExpense`, `presignExpenseReceipt`, expense category operations | `amount`, `category`, `paymentMethod`, `spentAt`, `note`, `receiptUrl`, `addedBy`, `editableUntil` |
| Payments | `listTripRunPayments`, `createPayment`, `updatePayment`, `archivePayment`, `getPaymentReceipt`, `getPaymentWhatsappText` | `receiptNumber`, `amount`, `method`, `paidAt`, `reference`, `note`, `receivedBy`, `totals` |
| Reports | `getTripRunsReport`, `exportTripRunsReportCsv` | the API M6-06 fields |

## Data and transaction behavior

Not applicable: sample data is hard-coded; forms never submit (`data-mock-form`). Every total, subtotal and profit comes from the sample as the API would send it.

## Authorization behavior

Mockups have no sign-in; the "Mockup only" role switch shows each view. The API decides access in the end. "Its runs" are the runs operations created, until API M6-01b.

| Area | Super admin, Accounts | Admin | Operations | Sales |
| --- | --- | --- | --- | --- |
| Trip runs | Super admin writes; Accounts reads | read | read, write | read |
| Overview | all figures | all figures | its runs; payment figures and profits hidden | hidden (403) |
| Expenses, categories | read, write, archive | read | its runs; edits own rows in the window (AC-8) | hidden (403) |
| Payments | read, write | read | hidden (403) | runs from its own leads, read |
| Reports | read, CSV | read, CSV | `/403` | `/403` |

## Error behavior

Lists have loading, empty, error and "Try again" versions. Forms have field errors (400, for example a future date), saving, saved and failed toasts, and "We could not reach the server. Please try again in a minute." Not-found versions use the API's "Trip run not found" and "Payment not found". 409: a second run for one quotation or departure, and "A trip run that is completed cannot become ongoing". 403 for operations: "You are not assigned to this trip run", "Expenses can be edited until 24 hours after the trip ends". Reports: "The range can be at most 366 days" on the range.

## Observability behavior

Not applicable: mockups send and log nothing. Every screen opens with no console errors.

## Rounds

| Round | Screens | Unblocks |
| --- | --- | --- |
| 1 | AC-1 to AC-4: trip runs list, new run, run page, overview | web M6-01, M6-02 |
| 2 | AC-5 to AC-9: add expense, install banner, expenses tab, receipt viewer, categories | web M6-03, M6-04, M6-07 |
| 3 | AC-10, AC-11: payments, record payment, reports | web M6-05, M6-06 |

Round 1 drafted on December 10th, 2026 and approved by the owner the same day ("round 1 approved, go ahead"): `m6-01-trip-runs.html` (list and `?view=new`), `m6-02-trip-run.html` (header, Edit, Change status, Archive, Overview), and the Q2 A admin menu in every admin mockup and the command palette. Convention tests green; scripted browser check at 375, 768 and 1280 px in light and dark clean in every state, dialog and menu.

Round 2 drafted on December 10th, 2026 and approved by the owner the same day ("round approved go ahead"): `m6-03-add-expense.html` (add, `?mode=edit`, `?mode=read`, install banner) and the Expenses tab, receipt viewer and Manage categories on `m6-02-trip-run.html`. Same checks, all clean.

Round 3 drafted on December 10th, 2026 and approved by the owner the same day ("round 3 approved"): the Payments tab with Record payment, Edit, Archive, receipt download and WhatsApp text on `m6-02-trip-run.html`, and `m6-04-reports.html`; every admin Reports link now opens `m6-04`. Same checks, all clean. M6-08 is complete: every screen is approved, and the summary card, quick-add chip and receipt viewer rows are in `DESIGN.md`.

## Assumptions

- One spec for three rounds; each screen gets its own sign-off in `README.md`. Implemented when all are approved.
- Quick-add chips are a fixed web list (no API); "Breakfast" picks Meals and fills the note.
- Sample "today" is Thursday, December 10th, 2026; the ongoing sample run "Hunza and Skardu family trip" ends December 11th, 2026.

## Decisions (owner, December 10th, 2026)

- Q1 B: three tabs; Overview holds the cards and the trip summary (one `getTripRunSummary` call).
- Q2 A: the admin menu has "Trip runs" and "Reports"; no top-level Expenses or Payments page (the API lists them per run).
- Q3 A: "Manage categories" dialog on the Expenses tab, built in web M6-04.
- Q4 A: no receipt PDF mockup, as M4-09 Q2 A.
- Q5 A: an install banner on the add-expense mockup; web M6-07 builds it.
- Q6 A: sales reads trip runs and, on a run, sees the header and Payments (runs from its own leads only); roles section 4 updated.
- Q7 A: expense filters as the API offers (one category, one method, dates); payments unfiltered; the filters rule notes the exception.
- Q8 A: milestone slice M6-05 reads "payments list, running balance, PDF receipt".

## Open questions

None.

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 and 1280 px in light and dark (`.playwright-mcp/m6-08/`, gitignored), a scripted browser check and the checklist in `docs/reference/mockup-brief.md` 10.5.

| AC | Check |
| --- | --- |
| AC-1 to AC-4 | Chips and rows; three ways to start and the 409; status steps; overview cards, a loss, the category list (round 1) |
| AC-5 to AC-9 | Thumb reach at 375 px; chips; upload and save states; banner; day groups; viewer; edit window; categories (round 2) |
| AC-10, AC-11 | Totals and Fully paid; dialog and receipt actions; report range error and CSV (round 3) |
| Roles | Each role on each screen matches the Authorization table |
| AC-12 | `scrollWidth == innerWidth` at each width and theme; tap targets; labels; no console errors; grep 0 `style`, 0 `<style>`, 0 hex |

Repo checks after each round: the two convention tests, `npm run format:check`, `npm run lint`, `npm run typecheck`.
