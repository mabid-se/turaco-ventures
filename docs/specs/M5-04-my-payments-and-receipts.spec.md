# M5-04 My payments and receipts

Status: approved
Repo: web
Related spec: API `M5-03-me-payments-and-receipts` (built, merged in API PR #85), API `M6-03`, `M6-04` (built). Web `M5-01` (account frame), `M5-10` (mockups, Q1 A).
Drafted: December 10th, 2026. Notes: `M5-04-my-payments-and-receipts-notes.md`.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

A signed-in customer sees the payments Turaco Ventures recorded for their trips and downloads each receipt PDF, on a phone too.

## Non-goals

- No online payment, no recording or editing payments (staff do it, M6).
- No balance or "amount due" and no totals added on the page; the quotation and the receipt PDF show what is paid.

## Dependencies

API `M5-03` built and its `openapi.json` synced (`npm run generate:type`) before Prompt B. Done: merged in API PR #85 and synced on December 10th, 2026; `listMyPayments` and `getMyPaymentReceipt` are in the generated client.

## Acceptance criteria

AC-1 List
Given `/account/payments`, when it loads, then it shows "4 payments, newest first" and, from 1024 px, a table: Receipt, Paid on, For, Method, Reference, Amount (right-aligned), Receipt PDF.
Below 1024 px each payment is a card: receipt number, date, amount, "For QT-2026-0019", method and reference, "Download receipt RC-2026-0047".

AC-2 What it paid for
Given a payment with a quotation, then "For" shows the quotation number as a link to `/account/quotes/[id]`; without one it shows the trip title ("Skardu & Shangrila").

AC-3 Method and reference
Given the API methods, then they read Cash, Bank transfer, Mobile wallet, Cheque, Other. No reference shows "None" in the table and nothing in the card.

AC-4 Download receipt
Given a row, when the customer presses its download button, then the PDF downloads as `RC-2026-0047.pdf` while that button shows "Downloading…" and is off; other rows stay usable.

AC-5 Phone
Given a phone browser (375 px), when the customer downloads a receipt, then it opens or saves as the browser does (milestone check "receipts open and download correctly on mobile").

AC-6 Pages
Given more than 20 payments, then pages show "Showing 21 to 24 of 24" and the page stays in the URL.

AC-7 Help line
Given the list, then under it: "Paid by bank transfer and it is not here yet? We record payments within a working day." with "Ask on WhatsApp".

AC-8 Empty, loading, error
Given no payments, then "No payments yet": "When we record a payment for your trip, its receipt shows up here." with "See my quotes".
Loading shows skeleton rows; a failure shows "We could not load your payments" with "Try again".

AC-9 Download failed
Given the receipt call fails (404, 500, network), then the toast "We could not download the receipt" / "Please try again in a minute." shows.

## UI states

| Part | Shows |
| --- | --- |
| Amount | `formatPKR`, "PKR 31,500" |
| Paid on | `formatDate` in Pakistan time, "December 9th, 2026" |
| Motion | DESIGN.md: rows fade in; none with reduced motion |

## Affected modules

- New `src/app/(public)/account/payments/page.tsx` with route-local `_components` (table, cards, download button).
- `src/hooks`: my payments, receipt download; MSW handlers. `src/lib/constants.ts`: My payments tab and the M5-01 quick link live.
- Maestro `.maestro/12_account/ac02_payments.yaml` (download on a phone width).
- Mockup (approved December 10th, 2026): `m5-05-my-payments.html`.

## API contract

| Operation (API M5-03) | Request | Answers used |
| --- | --- | --- |
| `listMyPayments` | `page`, `pageSize` 20 | `id`, `receiptNumber`, `amount`, `method`, `paidAt`, `reference`, `quotationId`, `quotationNumber`, `tripTitle`; `meta` |
| `getMyPaymentReceipt` | `id` | PDF file; 404 `Payment not found` |

## Data and transaction behavior

- Read only. Page in the URL. One download per press per row.
- Amounts come from the API; nothing is summed.

## Authorization behavior

Customers only, own payments (API M5-03 AC-1, AC-8). Staff are sent to Profile (M5-01 AC-3). Signed out: `/login?next=`. Noindex.

## Error behavior

| Case | Shows |
| --- | --- |
| List fails or network down | AC-8 error with "Try again" |
| Receipt fails | AC-9 toast |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. No receipt numbers, amounts or references in logs or the console; no console errors.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-3, AC-6 to AC-8 | Component (MSW) | `account/payments/_components/MyPayments.test.tsx` | table, cards, for, methods, pages, help line; empty, loading, error |
| AC-4, AC-9 | Component (MSW) | `account/payments/_components/ReceiptButton.test.tsx` | one request, file name, busy row only, failed toast |
| AC-5 | Maestro | `ac02_payments.yaml` | 375 px, download a receipt (needs the test API) |
