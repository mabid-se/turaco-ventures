# M5-10 Batch 5 mockups (M5 customer account and booking requests)

Status: implemented
Repo: web
Related spec: web M4-09-m4-mockups (round pattern), M2-12 profile (`m2-12`). API: M5-01, M5-02 and M5-04 to M5-08, all built (PR #71); M5-03 (`/me/payments`) to be approved and built alongside (Q1 A).
Drafted: December 10th, 2026. Round order A (owner, December 10th, 2026): customer screens, then staff booking requests, then reviews. Owner's answers the same day: Q1 A, Q2 A, Q3 A. Notes: `M5-10-m5-mockups-notes.md`.
Approved: December 10th, 2026 (owner, in chat: "record the QnAs in notes. Approved")
Tests: n/a (mockup). `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts` still scan `docs/design/mockups`.

## Goal

Give the owner a reviewable HTML mockup for every M5 screen (the customer's account, booking requests and reviews), so the web M5 slices are built from approved screens. Three rounds; each is approved before the next starts.

## Non-goals

- No design system change: a missing token goes through skill `design-system`. No file in `src/`.
- No fields or actions beyond the API's M5 contract (table below).
- Review photos and public staff replies (M5 open questions: later).

## Acceptance criteria

AC-1 (Round 1: account frame) Given any `/account` mockup, when opened, then it sits in the public site frame with account tabs under an account band, scrolling sideways on a phone (Q3 A; Overview, My quotes, My trips, My bookings, My payments, My reviews, Profile; the current page marked), and the header account menu in the M1 mockups and `m2-12` gains the same links.

AC-2 (Round 1: dashboard) Given `m5-01-account-dashboard.html` (`/account`), when opened, then it greets the customer by first name and shows the next trip (title, dates, people, a link to its itinerary), the latest quote (number, status, total, valid until), open booking requests, and quick links; a new customer with nothing yet sees a welcome with "Browse trips" and "Get a quote".

AC-3 (Round 1: my quotes) Given `m5-02-my-quotes.html` (`/account/quotes` and `?view=detail` for `/account/quotes/[id]`), when opened, then the list shows number, type, status badge, issued date, travel date, valid until and total; the detail is the `m4-05` public quote content in the account frame with "Download PDF" and the WhatsApp contact button.

AC-4 (Round 1: my trips) Given `m5-03-my-itineraries.html` (`/account/itineraries`), when opened, then each confirmed trip shows its cover, title, dates, people and quote number, and opens a day-by-day plan in the `m1-05` timeline style (date, title, timed stops, meals, night and travel time).

AC-5 (Round 1: booking request) Given the trip, hotel and vehicle mockups (`m1-05`, `m1-06`, `m1-07`), when a signed-in customer uses "Request booking", then a one-step dialog (Q2 A) asks travel dates, people and an optional note, and shows sending, sent ("We got your request"), failed and too many states; signed out, the button leads to sign in and back.

AC-6 (Round 1: my bookings) Given `m5-04-my-bookings.html` (`/account/bookings` and `?view=detail`), when opened, then each request shows the item, kind, dates, people, status (Pending, Confirmed, Cancelled) and sent date; the detail adds the note, the linked quote and the cancel reason; a pending request has "Cancel request" behind a confirm dialog.

AC-7 (Round 1: my payments) Given `m5-05-my-payments.html` (`/account/payments`), when opened, then each payment shows receipt number, paid date, what it paid for (quote number or trip), method, reference and amount (right-aligned), with "Download receipt"; an empty version says no payments are recorded yet.

AC-8 (Round 2: staff booking requests) Given `m5-06-admin-bookings.html` (`/admin/bookings`, admin shell), when opened, then it shows the `m3-07` list frame with search, Status and Kind chips, and rows of customer, item, dates, people, status and received date; the detail changes the status (confirm, or cancel with a reason) and links a quotation; the admin menu gains "Booking requests".

AC-9 (Round 2: account matches) Given `m2-10-lead-detail.html`, when the lead's phone or email matches a customer account, then a card shows each match (name, email or phone, matched on, joined date) with "Link to this account" behind a confirm, and a linked state.

AC-10 (Round 3: customer reviews) Given `m5-07-my-reviews.html` (`/account/reviews`) and the trip page, when "Write a review" is used, then a dialog asks stars (1 to 5), text, trip (optional, published trips) and travel month; the list shows each review's status (Pending, Published, Rejected with the reason) and the "Travelled with us" badge; pending and rejected reviews can be edited or deleted, published ones not (API M5-07 AC-5 to AC-7).

AC-11 (Round 3: public reviews and moderation) Given `m1-05` and `m1-01`, when opened, then the trip page shows its average rating, count and reviews (name, city, month, stars, badge) and the landing testimonials show featured reviews instead of the "Sample reviews" badge; `m5-08-admin-reviews.html` (`/admin/reviews`) lists reviews with Status, Trip and Featured chips, and Publish, Reject with a reason and Feature.

AC-12 (Shared rules) Given any new or changed screen at 375, 768 and 1280 px in light and dark, when viewed, then it follows M4-09 AC-12 (no sideways scroll, one amber primary action, labels, `aria-invalid` errors, 44 px targets, "PKR 45,000", "December 10th, 2026", made-up data, the DESIGN.md motion, header comment, index and README rows). Customer screens are phone first.

## Affected modules

- `docs/design/mockups/`: new `m5-01` to `m5-08`; edits to `m1-01`, `m1-05`, `m1-06`, `m1-07`, `m2-07` (menu), `m2-10`, `m2-12`, the header menu in the M1 mockups, `index.html`, `README.md`, and `mockup.js` only for a new toggle.
- `docs/design/DESIGN.md`: component rows (account navigation, star rating, review card) once approved.
- `docs/PROGRESS.md`: one line per round.

## API contract

Not applicable: static mockups. The screens show only these API operations and fields:

| Screen | API operations | Fields shown |
| --- | --- | --- |
| Dashboard | `getMe`, `listMyItineraries`, `listMyQuotes`, `listMyBookingRequests` (no dashboard endpoint) | as below |
| My quotes | `listMyQuotes`, `getMyQuote`, `getMyQuotePdf` | the public quote fields, `issuedOn`, `decidedOn` |
| My trips | `listMyItineraries` | `trip`, dates, `people`, `days` with `stops`, `meals`, `overnightPlace`, `travelTime` |
| Booking request, my bookings | `createMyBookingRequest`, `listMyBookingRequests`, `getMyBookingRequest`, `cancelMyBookingRequest` | `kind`, `item`, dates, `people`, `notes`, `status`, `cancelReason`, `quotation` |
| Staff bookings | `listBookingRequests` (status, kind, q), `getBookingRequest`, `updateBookingRequest` | the above plus `customer`, `updatedBy` |
| Account matches | `listLeadAccountMatches`, `linkLeadToUser` | name, email, phone, `matchedOn`, `createdAt` |
| My payments | API M5-03 `listMyPayments`, `getMyPaymentReceipt` (to be built) | `receiptNumber`, `amount`, `method`, `paidAt`, `reference`, `quotationNumber` or trip title |
| Reviews | `createMyReview`, `listMyReviews`, `updateMyReview`, `deleteMyReview`, `listPublicReviews`, `listReviews`, `moderateReview` | `rating`, `text`, `travelMonth`, `trip`, `status`, `rejectionReason`, `travelledWithUs`, `isFeatured`, `summary` |

## Data and transaction behavior

Not applicable: sample data is hard-coded; forms never submit (`data-mock-form`). Totals come from the API sample, never counted on the page.

## Authorization behavior

Mockups have no sign-in; a "Mockup only" switch shows each view. The API decides access in the end.

| Area | Customer | Staff |
| --- | --- | --- |
| `/account` pages, booking request, write a review | own data; signed out goes to sign in | Profile only; no customer links or buttons (the API answers 403) |
| `/admin/bookings` | `/403` | all roles read; super admin, admin, sales, operations change |
| Account matches on a lead | `/403` | super admin, admin, sales (own leads) |
| `/admin/reviews` | `/403` | super admin, admin, sales moderate; operations read |

## Error behavior

Lists have loading, empty, error and "Try again" versions. Forms have field errors (400), sending, sent and failed toasts, "We could not reach the server. Please try again in a minute.", and the 429 version. A quote, booking or review that is not the customer's shows "not found" (404). 409 messages: cancelling a request staff already confirmed, a lead already linked to another account, featuring an unpublished review.

## Observability behavior

Not applicable: mockups send and log nothing. Every screen opens with no console errors.

## Rounds

| Round | Screens | Unblocks |
| --- | --- | --- |
| 1 | AC-1 to AC-7: account frame, dashboard, my quotes, my trips, booking dialog, my bookings, my payments | web M5-01 to M5-05 (M5-04 also needs API M5-03) |
| 2 | AC-8, AC-9: staff booking requests, account matches | web M5-06 |
| 3 | AC-10, AC-11: reviews | web M5-07, M5-08, M5-09 |

Round 1 drafted on December 10th, 2026 and approved by the owner the same day ("approved, you just make sure the drafted mockups should be as per the docs"): `m5-01` to `m5-05`, the account band and tabs (also on `m2-12` for customers), the M5 links in the header account menu of every public mockup, and "Request booking" with its dialog on `m1-05`, `m1-06` and `m1-07`. `mockup.js` scrolls the current tab into view. Convention tests, format check, lint and typecheck green; scripted browser check at 375, 768 and 1280 px in light and dark clean in every state; two phone overflows and one small tap target fixed on the way. Docs check after the approval: no confirmed date on a request (the API has none for the customer), a payment is "for" its quotation number or else the trip title (API M5-03 AC-2), signed-out "Request booking" carries `next`.

Round 2 drafted on December 10th, 2026 and approved by the owner the same day ("approved, go ahead"): `m5-06-admin-bookings.html` (list and a side sheet per request), "Booking requests" in every admin menu, and matching customer accounts on `m2-10`. Docs check against API M5-05 and M5-06 before review; convention tests and the scripted browser check clean.

Round 3 drafted on December 10th, 2026 and approved by the owner the same day: "approved, you just make sure the drafted mockups should be as per the docs": `m5-07-my-reviews.html` with the write, edit and delete dialogs, reviews and "Write a review" on `m1-05`, featured reviews on `m1-01`, `m5-08-admin-reviews.html` (list and a side sheet), and the My reviews and admin Reviews links. AC-10 now says "pending and rejected" to match API M5-07. Docs check before review removed per-star bars on the trip page (the API summary has only the average and the count). Docs check after the approval: status words Pending, Published and Rejected (AC-10), a "Trip not found" state in the write dialogs (API M5-07 404), the reject form says a featured review leaves the home page (API M5-08 AC-3), and an author with no city shows the name alone. All three rounds approved: status `implemented` (December 10th, 2026).

## Assumptions

- One spec for three rounds; each screen gets its own sign-off in `README.md`. Implemented when all are approved.
- Admin screens are confirmed for PC (1280 px and up) with a usable stacked layout below, as M3-08.
- Sample "today" is Thursday, December 10th, 2026; the sample customer is the `m2-12` one.

## Decisions (owner, December 10th, 2026)

- Q1 A ("keep suggestion"): My payments is mocked in round 1 on the API M5-03 fields; API `M5-03-me-payments-and-receipts` is to be approved and built alongside (it is no longer blocked: API M6-03 and M6-04 are built).
- Q2 A ("keep suggestion"): the booking request is a short one-step dialog (dates, people, note), not the `m4-07` stepper; the customer is signed in, so no contact fields.
- Q3 A ("keep suggestion"): account tabs under an account band inside the public site frame; they scroll sideways on a phone.

## Open questions

None.

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 and 1280 px in light and dark (`.playwright-mcp/m5-10/`, gitignored), a scripted browser check and the checklist in `docs/reference/mockup-brief.md` 10.5.

| AC | Check |
| --- | --- |
| AC-1 to AC-7 | Navigation and menu links; dashboard and welcome; quote list and detail; trip plan; dialog states; booking list, detail and cancel; payments list and empty (round 1) |
| AC-8, AC-9 | Chips and rows; status change and cancel reason; quotation link; match card and linked state (round 2) |
| AC-10, AC-11 | Review dialog and statuses; trip page rating; landing testimonials; moderation actions (round 3) |
| Roles | Each role on each screen matches the Authorization table |
| AC-12 | `scrollWidth == innerWidth` at each width and theme; tap targets; labels; no console errors; grep 0 `style`, 0 `<style>`, 0 hex |

Repo checks after each round: the two convention tests, `npm run format:check`, `npm run lint`, `npm run typecheck`.
