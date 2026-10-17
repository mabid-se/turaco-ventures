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
- `M6-02-trip-run-overview`: summary cards
- `M6-03-add-expense-screen`: mobile-first, one-handed, receipt photo
- `M6-04-expense-list-and-receipt-viewer`
- `M6-05-payments-ledger-and-record-payment`: schedule, balance, PDF receipt
- `M6-06-reports-and-csv-export`
- `M6-07-pwa-install`

---

**Goal:** Track what each running trip costs and earns.

**Features covered**

*Trip runs (a trip actually happening)*
- Create a trip run from a quotation, a departure, or from scratch
- Fields: title, dates, destination(s), customer/group name, number of people, status (planned, ongoing, completed, cancelled)
- Overview tab: summary cards (total received, total spent, profit/loss)

*Expense tracking (mobile-first, installable PWA)*
- "Add expense" screen optimized for one hand on a phone: amount, category, payment method (cash or transaction), date/time (defaults to now), note, optional receipt photo (camera or gallery)
- Categories: accommodation, fuel, meals, toll, parking, entry tickets, activities, vehicle rent, tips, miscellaneous (custom categories allowed)
- Expense list per trip with filters and daily subtotals; edit and delete rules by role
- Quick-add chips for common entries (for example "Toll", "Fuel", "Breakfast")
- Receipt photo viewer

*Customer payments ledger (offline payments recorded by staff)*
- Record payment: amount, date, method (cash, bank transfer, mobile wallet, cheque, other), reference, note
- Advance and installments shown as a schedule with remaining balance
- **PDF receipt** generated when a payment is recorded; download and share via WhatsApp text

*Reports*
- Trip summary: income, expenses by category, profit/loss
- Simple date-range report across trips (for accounts)
- Export to CSV

**Routes**
`/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]` (tabs: overview, expenses, payments, summary), `/admin/trip-runs/[id]/expenses/new`, `/admin/reports`

**Acceptance criteria**
- Adding an expense on a mid-range phone takes under 20 seconds
- Profit/loss on the summary equals payments received minus expenses recorded
- A recorded payment immediately produces a downloadable receipt
- The PWA can be installed and opens full-screen
