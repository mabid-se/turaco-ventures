# M6-08 Batch 6 mockups: notes

Spec: `docs/specs/M6-08-m6-mockups.spec.md`.

## Found while drafting (December 10th, 2026)

- The API side of M6 is built: API M6-01 (trip runs), M6-02 (expenses and categories), M6-03 (payments and receipt
  numbers), M6-04 (receipt PDF and WhatsApp text), M6-05 (trip summary), M6-06 (reports and CSV), and M5-03. The
  API's `openapi.json` holds every operation the screens need.
- The milestone lists Overview and Summary tabs, but both read `getTripRunSummary` (hence Q1).
- The admin mockups carry planned "Expenses" and "Payments" menu items; the API has no cross-run expense or payment
  list, and the route map (section 9) has no such routes (hence Q2).
- API M6-02 lets super admin and accounts add, rename and deactivate expense categories; no web slice built it (Q3).
- Expenses may be added to a run of any status (API M6-02 Q3 A); payments too (API M6-03). No "closed run" state.
- `editableUntil` is the end of the day after the run's end date, Pakistan time; the API's message reads
  "Expenses can be edited until 24 hours after the trip ends". Editing after it is `403`, not `409`.
- Operations' summary has every payment figure and both profits as `null` (API M6-05, decision 29).
- Operations' "assigned runs" are the runs it created until API M6-01b.

## Docs that disagree with the API (asked as Q6 to Q8)

- Section 4 (roles) gives sales no trip runs or payments; API M6-01 lets sales read every run, API M6-03 lets sales
  read payments of runs made from quotations of its own leads, and API M6-05 answers sales `403` on the summary.
- The staff list filters rule (owner, November 26th, 2026) names trip runs, payments and expenses. The trip runs list
  has status with Include and Exclude; expenses take a single `categoryId` and `paymentMethod`; payments have none.
- Milestone slice `M6-05-payments-ledger-and-record-payment` says "schedule", but the features say "there is no plan
  of future due dates" (M0-16).

## Questions and answers (December 10th, 2026)

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Overview and Summary tabs both show the trip summary | A four tabs; B three, Overview holds the summary | B | B |
| Q2 | Planned "Expenses" and "Payments" menu items | A drop both (Trip runs, Reports); B "pick a run first" pages | A | A |
| Q3 | Expense categories have no web screen | A "Manage categories" dialog in round 2, web M6-04; B later | A | A |
| Q4 | Receipt PDF mockup | A none, as M4-09 Q2 A; B an A4 mockup | A | A |
| Q5 | Install prompt for the staff app | A banner on the add-expense mockup; B browser prompt only | A | A |
| Q6 | Section 4 gives sales no trip runs; the API lets sales read them and own-lead payments | A follow the API, update section 4; B hide trip runs from sales | A | A |
| Q7 | Filter rule asks multi-value filters on expenses and payments; the API has single ones and none | A mock the API, note the exception; B an API slice first | A | A |
| Q8 | Slice M6-05 says "schedule" | A "payments list, running balance, PDF receipt"; B keep | A | A |

Owner, December 10th, 2026: "keep suggestions but make sure be aligned with the docs. if something is not accurately
recorded in docs, do ask me". Then on Q6 to Q8: "6 a, 7 a, 8 a".

Recorded in the docs: the route line in the milestone and `requirements-full.md` (tabs, Q1); the M6-02, M6-04,
M6-07 and M6-08 slice lines (Q1, Q3, Q4, Q5); the batch 6 row in `mockup-brief.md` and `requirements-full.md` (Q4); the Sales row in section 4 of `roles-and-routes.md` and `requirements-full.md` (Q6); the staff list filters rule in `cross-cutting.md` and `requirements-full.md` (Q7); the M6-05 slice line (Q8).
