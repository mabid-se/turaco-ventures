# M6-05 Payments ledger and record payment

Status: draft
Repo: web
Related spec: web M6-08 (mockup `m6-02` Payments tab, Q6 A, Q8 A), web M6-01 and M6-02 (run page, Overview). API: M6-03 and M6-04 (implemented).
Drafted: December 11th, 2026. Owner's answers the same day: Q1 A, Q2 B. Notes: `M6-05-payments-ledger-and-record-payment-notes.md`.

## Goal

The trip run page gets a Payments tab: the money the customer paid, the balance against the quotation, and each
payment's PDF receipt and WhatsApp text. Super admin and accounts record, correct and archive payments.

## Non-goals

- Online payment, refunds, a plan of future due dates, filters on payments (M6-08 Q7 A), any API change.
- The customer's payments page (web M5-04), reports (web M6-06); any total or number worked out in the browser.

## Acceptance criteria

AC-1 The tab
Given the run page
When it opens
Then super admin, admin and accounts see Payments after Expenses; sales sees only Payments, open at once; operations
has no Payments tab. `?tab=payments` opens it.

AC-2 Totals
Given the Payments tab
When the list has loaded
Then three cards show Expected ("The QT-2026-0031 total"), Received ("2 payments") and Balance due ("Expected minus
received"); at 0 it reads "Fully paid", "Nothing left to pay"; below 0 "Fully paid", "PKR 5,000 above the expected
total" (Q2 B). Without a quotation: Expected "No quotation", "This run started from scratch"; Balance due "None",
"There is no expected total".

AC-3 List
Given payments on the run
When the tab shows
Then "3 payments · newest first" heads a table (Receipt, Paid on, Method, Reference, Received by, Amount), as cards
below 1024 px; no reference reads "None"; the footer reads "Each receipt number is given once and never changes, even
when the payment is edited or archived." Fifty a page, the page in the URL.

AC-4 Who may act
Given a row's menu "Actions for RC-2026-0052"
When it opens
Then every role with the tab sees "Download receipt" and "WhatsApp text"; super admin and accounts also see Edit,
Archive and the "Record payment" button.

AC-5 Record payment form
Given "Record payment"
When the dialog opens
Then it reads "Hunza and Skardu family trip · Farhan Malik" and "Balance due now: PKR 186,000. The receipt number is
given when you save." (no balance part without a quotation); fields Amount (PKR 1 to 10,000,000), Method, Paid on and Time (now, never in the future),
Reference (up to 100) and Note (up to 500, "For staff only; never on the receipt or the WhatsApp text.").

AC-6 Recorded
Given a valid payment
When "Record payment" is tapped
Then it reads "Saving…" once; then "Payment recorded", "RC-2026-0058", "PKR 186,000 · Cash · December 10th, 2026."
then "Balance due now: PKR 86,000." or "The run is now fully paid." (none without a quotation; Q1 A), with
"Download receipt", "WhatsApp text" and "Done". List, totals and Overview refresh.

AC-7 Edit
Given Edit on RC-2026-0052
When the dialog opens
Then it reads "Edit payment RC-2026-0052" and "The receipt number never changes.", the AC-5 fields filled in; "Save
changes" saves once, closes, and shows the toast "Payment updated" with "RC-2026-0052 · PKR 100,000. The totals are
updated."; a cleared reference or note is saved as empty.

AC-8 Archive
Given Archive on RC-2026-0052
When "Archive payment" is confirmed in "Archive payment RC-2026-0052?" ("PKR 100,000 · December 6th, 2026")
Then the row leaves the list, the totals refresh and the toast reads "Payment archived", "RC-2026-0052 · PKR 100,000.
The totals are updated."; "Keep payment" closes without a change.

AC-9 Receipt PDF
Given "Download receipt" on RC-2026-0052
When it is tapped
Then the API's PDF saves as `RC-2026-0052.pdf` with the toast "Downloading RC-2026-0052.pdf", "The receipt shows the
trip, the amount, paid so far and the balance due."; a failure shows "We could not download the receipt".

AC-10 WhatsApp text
Given "WhatsApp text" on RC-2026-0052
When the dialog opens
Then it reads "Receipt RC-2026-0052 for Farhan Malik. Opens WhatsApp, where you pick the chat." with the M4-05
English and Urdu tabs, editable text, "Copy text" and "Open in WhatsApp" (no number); failure as M4-05.

## Affected modules

- `src/app/admin/trip-runs/[id]/_components`: `TripRunTabs` and `TripRunView` (AC-1); new `TripRunPayments/` (totals,
  list, row menu, record, edit, archive and WhatsApp dialogs); the M4-05 WhatsApp text panel is shared with them.
- New `src/hooks/use-payments.ts`, MSW handlers and `src/lib/payments.ts`; `src/lib/expenses.ts` (the tab),
  `src/lib/auth/index.ts` (`payments`, `payment-books`). DESIGN.md Motion. Maestro `11_admin/ad18_payments.yaml`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listTripRunPayments` | `id`; `page`, `pageSize` 50 | `{ data, meta, totals }` (`expected`, `received`, `balanceDue`); 403; 404 |
| `createPayment` | `id`; amount, method, paidAt, reference, note | 201 `PaymentDto` (`receiptNumber`); 400; 403; 404 |
| `updatePayment` | `id`; same fields, reference and note cleared with `null` | 200 `PaymentDto`; 400; 403; 404 |
| `archivePayment` | `id` | 204; 403; 404 |
| `getPaymentReceipt` | `id` | 200 PDF; 404 |
| `getPaymentWhatsappText` | `id`, `lang` `en` or `ur` | `{ lang, text }`; 404 |

## Data and transaction behavior

- Key `['admin', 'trip-runs', <id>, 'payments', { page }]`. Record, edit and archive refresh it and the run's summary.
- Balance lines (AC-2, AC-5, AC-6) and counts come from the list's `totals` and `meta`, refreshed after a save; the run's
  title, customer and quotation number from `getTripRun`, already loaded by the page.
- Paid on is Pakistan time; untouched, it keeps the saved instant (as M6-04b). Saves run once, never optimistically.

## Authorization behavior

| Role | Payments tab | Record, edit, archive |
| --- | --- | --- |
| Super admin, accounts | every run | yes |
| Admin | every run | no |
| Sales | runs from its own leads; other runs "Trip run not found" (API 404) | no |
| Operations | no tab | no |

Hiding a button is not security: the API refuses with 403.

## Error behavior

| Case | Shows |
| --- | --- |
| Loading | skeleton cards and rows |
| No payments | "No payments yet", "Record each payment from the customer. Each gets a receipt number, a PDF receipt and a WhatsApp text." with "Record payment" for writers |
| Load failed, offline or 5xx | "We could not load the payments" with "Try again" |
| Save offline or 5xx | "We could not reach the server. Please try again in a minute." in the dialog; the form keeps the values |
| Save, edit or archive 400, 403, 404 | the API's message: under its field (400), else at the top of the dialog |
| 401 | `/login?next=` with the page, as M2-03 |

## Observability behavior

No new logging; no amounts, references, notes or customer names in logs or the console; no console errors.

## Decisions (owner, December 11th, 2026)

- Q1 A: after "Payment recorded" the balance due now, or "The run is now fully paid"; no line without a quotation.
- Q2 B: an overpaid run keeps "Fully paid" and its line names the extra amount; the PDF is unchanged (API M6-04).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component (MSW) | `[id]/_components/TripRunView.test.tsx` | Payments tab per role; sales opens on it; `?tab=payments` |
| AC-2 to AC-4, errors | Component (MSW) | `TripRunPayments/index.test.tsx` | totals, rows, pages, empty, failed; menu per role |
| AC-5, AC-6 | Component (MSW) | `TripRunPayments/RecordPayment.test.tsx` | lines, field rules, saving once, recorded, 400, offline |
| AC-7, AC-8 | Component (MSW) | `TripRunPayments/EditPayment.test.tsx`, `ArchivePayment.test.tsx` | filled form, toast, cleared fields; confirm, keep, 404 |
| AC-9, AC-10 | Component (MSW) | `TripRunPayments/PaymentMenu.test.tsx` | PDF name and toasts; text, Urdu, copy, link, failed |
| AC-5 to AC-7 | Unit | `src/lib/payments.test.ts`, `src/lib/auth/index.test.ts` | form values, body, method words, lines; roles |
| AC-6 | Maestro | `ad18_payments.yaml` | record a payment, "Payment recorded"; written, not run (needs the test API) |
