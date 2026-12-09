# M5-10 Batch 5 mockups: notes

Spec: `docs/specs/M5-10-m5-mockups.spec.md`.

## Found while drafting (December 10th, 2026)

- The API side of M5 is built (API PR #71) and the web's `openapi.json` holds every M5 operation the screens need
  except `/me/payments` (API `M5-03-me-payments-and-receipts`, still a draft).
- API `M5-03` was marked "waits for M6 payments", but API `M6-03` (payments, receipt numbers) and `M6-04` (receipt
  PDF) were built on December 5th, 2026, so it is no longer blocked. Its draft already lists the row fields: receipt
  number, amount, method, paid date, reference, and the quote number or trip title.
- Every `/me/*` route answers `403` to staff (API M5-01, M5-02, M5-04, M5-07): staff on `/account` see Profile only.
- No dashboard endpoint: the customer dashboard is built from `getMe`, `listMyItineraries`, `listMyQuotes` and
  `listMyBookingRequests`.
- Staff roles differ by screen: booking requests are read by every staff role and changed by super admin, admin, sales
  and operations (API M5-05); account matches are for super admin, admin and sales on their own leads (API M5-06);
  reviews are moderated by super admin, admin and sales, read by operations (API M5-08).
- The `/account` layout today is the public site frame with no account navigation (spec M2-03); `m2-12` is the only
  account mockup.
- The milestone says the booking request uses "the same dialog as the M1 quote-request dialog"; that dialog was
  replaced by the M4-07 quick quote stepper, hence Q2.

## Questions and answers (December 10th, 2026)

Round order (asked before the spec): A customer screens first, then staff booking requests, then reviews; B all of M5
in one round. Recommended A. Owner: "yes, go with A and draft the spec".

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | My payments (`/account/payments`): mock it now? | A in round 1 on the API M5-03 fields, API M5-03 approved and built alongside; B with batch 6, next to the receipt PDF | A (first asked as B, while M5-03 looked blocked) | A |
| Q2 | Booking dialog (a signed-in customer taps "Request booking" on the Hunza trip page) | A one short step: dates, people, note; B the `m4-07` quick quote stepper | A | A |
| Q3 | Account navigation (Overview, My quotes, My trips, My bookings, My payments, My reviews, Profile) | A tabs under an account band, scrolling sideways on a phone; B a left side menu from 1024 px, tabs below; C only the header account menu | A | A |

Owner's replies: Q2 and Q3 "keep suggestion"; Q1 first answered with "the slice is not recorded in api?", which led to
the M5-03 finding above and the revised recommendation A, then "keep suggestion".

## Approval

Approved by the owner on December 10th, 2026 (in chat: "record the QnAs in notes. Approved").
