# M6 - Trip operations and finance

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M5 |
| Counterpart | `turaco-api` milestone M6 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/cross-cutting.md`, `docs/reference/mockup-brief.md` (batch 6) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M6-01-trip-runs-list-and-create`
- `M6-02-trip-run-overview`: summary cards and the trip summary (M6-08 Q1 B)
- `M6-03-add-expense-screen`: mobile-first, one-handed, receipt photo
- `M6-04-expense-list-and-receipt-viewer`: also the "Manage categories" dialog (M6-08 Q3 A). Waits for API `M6-02b-expense-day-totals` (M6-04 Q1 A)
- `M6-04b-expense-edit-and-read-view` (owner, December 11th, 2026; M6-04 Q2 A): the add form filled in to edit, the read view, operations' edit window and 403 messages, and Edit in the expense row menu. Spec drafted December 11th, 2026, Q1 A to Q3 A, approved the same day
- `M6-05-payments-ledger-and-record-payment`: payments list, running balance, PDF receipt (M6-08 Q8 A). Spec drafted December 11th, 2026, Q1 A and Q2 B, approved the same day; built the same day
- `M6-06-reports-and-csv-export`: `/admin/reports`, the range report and CSV (API M6-06). Spec drafted December 11th, 2026, Q1 A, approved the same day; built the same day
- `M6-07-pwa-install`: with the install banner on the add-expense screen (M6-08 Q5 A). Spec drafted December 11th, 2026, Q1 A to Q4 A, Q5 B, Q6 A and Q7 A, approved the same day; built the same day
- `M6-09-trip-run-staff` (recorded December 12th, 2026, owner; after API `M6-01b-trip-run-staff`): on the run page, the super admin (any run) and operations (runs they are on) pick the operations people on the run, and inactive people show as inactive (API `PUT /admin/trip-runs/:id/staff`, `GET /admin/trip-runs/staff-options`); the runs list shows them and gets a Staff filter ("Me"). Spec drafted December 12th, 2026, Q1 A, Q2 B, Q3 A and Q4 A, approved the same day; mockups `m6-01` and `m6-02` updated first (Q1 A). API M6-01b merged (pull request #90); built December 12th, 2026; admin, sales and accounts need API `M6-01c-staff-options-for-every-staff-role` for the Staff chip's names (Q2 B)
- `M6-08-m6-mockups` (recorded December 10th, 2026, owner): the batch 6 HTML mockups in `docs/design/mockups` (`docs/reference/mockup-brief.md` batch 6), built first, as `M4-09` and `M5-10` were. Proposed rounds: trip runs list, create and overview; add expense on a phone (one-handed, receipt photo) and the expense list with the receipt viewer; payments with record payment, reports and CSV export (no receipt PDF mockup: Q4 A). Tests: n/a (mockup); skill `html-mockup`. Spec drafted December 10th, 2026; owner's answers the same day: Q1 B, Q2 A to Q8 A. Rounds 1 to 3 (`m6-01` to `m6-04`) approved the same day; complete.

---

**Goal:** Track what each running trip costs and earns.

**Features covered**

_Trip runs (a trip actually happening)_
- Create a trip run from a quotation, a departure, or from scratch
- Fields: title, dates, destination(s), customer/group name, number of people, status (planned, ongoing, completed, cancelled)
- Overview tab: summary cards (total received, total spent, profit/loss)

_Expense tracking (mobile-first, installable PWA)_
- "Add expense" screen optimized for one hand on a phone: amount, category, payment method (cash or transaction), date/time (defaults to now), note, optional receipt photo (camera or gallery)
- Categories: accommodation, fuel, meals, toll, parking, entry tickets, activities, vehicle rent, tips, miscellaneous (custom categories allowed)
- Expense list per trip with filters and daily subtotals; edit and delete rules by role (admins read only)
- Quick-add chips for common entries (for example "Toll", "Fuel", "Breakfast")
- Receipt photo viewer

_Customer payments ledger (offline payments recorded by staff)_
- Record payment: amount, date, method (cash, bank transfer, mobile wallet, cheque, other), reference, note
- Advance and installments shown as the list of payments with a running balance against the expected amount (the quotation total) and the balance due; there is no plan of future due dates
- **PDF receipt** generated when a payment is recorded; download and share via WhatsApp text

_Reports_
- Trip summary: income, expenses by category, profit/loss
- Simple date-range report across trips (for accounts; the super admin and admins read it too)
- Export to CSV

**Routes**
`/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]` (tabs: overview, expenses, payments; the overview holds the trip summary, M6-08 Q1 B), `/admin/trip-runs/[id]/expenses/new`, `/admin/reports`

**Acceptance criteria**
- Adding an expense on a mid-range phone takes under 20 seconds
- Profit/loss on the summary equals payments received minus expenses recorded
- A recorded payment immediately produces a downloadable receipt
- The PWA can be installed and opens full-screen
