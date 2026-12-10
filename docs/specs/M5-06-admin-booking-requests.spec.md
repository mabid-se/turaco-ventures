# M5-06 Booking requests (staff)

Status: implemented
Repo: web
Related spec: API `M5-05-booking-requests-admin` (built). Web `M4-11` (list frame), `M5-05` (customer side), `M5-06b` (account matches, split from this slice), `M5-10` round 2 (mockups).
Drafted: December 10th, 2026. Owner's answer the same day: Q1 B. Notes: `M5-06-admin-booking-requests-notes.md`.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

Staff see every booking request as soon as it is sent, confirm it, cancel it with a reason the customer sees, and link the customer's quotation.

## Non-goals

- No creating a request for a customer (staff add a manual lead, M4-01), no trip run from it (M6), no dashboard count.
- No `/admin/bookings/[id]` page: one request opens in a side sheet (`?id=`).
- Account matches on the lead page: `M5-06b`.

## Dependencies

API `M5-09-quotations-customer-filter` (Q1 B) built and its `openapi.json` synced (`npm run generate:type`) before Prompt B; the rest of this slice needs only built endpoints. Done: merged in API PR #86 and synced on December 10th, 2026.

## Acceptance criteria

AC-1 Menu item
Given any staff role, then "Booking requests" sits under Sales after Quotations and is current on `/admin/bookings`.

AC-2 List
Given `/admin/bookings`, when it loads, then it shows "Booking requests", "3 waiting · newest first." with the intro (UI states), and from 1024 px a table: Received (date and time), Customer (name, phone), Request (kind and item), Dates, People, Status. Below it, rows as cards.

AC-3 Search, chips and pages
Given the list, when staff search ("Search booking requests": name, email or phone) or pick Status or Kind chips (Include or Exclude), then matching requests show.
Search, chips, page and `id` stay in the URL; pages show "Showing 1 to 8 of 8".

AC-4 Side sheet
Given a row, when it is opened, then a side sheet (bottom sheet on phones) shows status, "Received December 10th, 2026, 9:42 AM", the kind and item with "Open the public page", the customer (name, email, WhatsApp, call), dates, people, note, quotation and "Last change by <name>, <date>" (or "No changes yet.").

AC-5 Confirm
Given a pending request, when staff press "Confirm request", then one `updateBookingRequest` with `confirmed` runs ("Saving…"), the toast "Request confirmed" / "The customer sees it on My bookings." shows and the row updates.

AC-6 Cancel with a reason
Given a pending or confirmed request, when staff press "Cancel request", then a form asks "Why are we cancelling? The customer sees this." (5 to 300 characters).
"Cancel request" saves it with the toast "Request cancelled"; "Keep it" closes the form; a short reason shows "Write a reason of 5 to 300 characters."

AC-7 Link a quotation
Given the sheet, when staff search "Search by number or name" under "Link a quotation" and pick one, then it is linked at once and shows its number with "Unlink"; Unlink sends `null`. The picker lists only this customer's quotations (Q1 B).
Hint: "Picking one links it at once. Only this customer's quotations fit."

AC-8 Refused changes
Given a 409, then "This request is already <status>. Close and open it again to see the latest." and the request reloads; a 422 on linking shows "This quotation belongs to another customer".

AC-9 Read only
Given an accounts user, then the title has a "Read only" badge and the sheet has no Confirm, Cancel or link controls.

AC-10 Empty, no match, error
Given no requests, then "No booking requests yet": "Signed-in customers send them with "Request booking" on a trip, hotel or vehicle page. New ones show here at once."
No match: "No requests match" / "Try another search, or clear the filters." with "Clear filters". Failure: "We could not load the booking requests" with "Try again".

## UI states

| Part | Shows |
| --- | --- |
| Intro | "<n> waiting · newest first. Customers send these from a trip, hotel or vehicle page; confirm on WhatsApp or by phone, then here." |
| Actions per status | Pending: Confirm, Cancel; Confirmed: Cancel; Cancelled: none |
| Cancelled banner | "Cancelled by Sana Malik on November 6th, 2026" / "The customer sees this reason: "…""; no reason: "The customer cancelled this request on November 2nd, 2026." |
| No quotations | "No quotations for Hina Raza yet. A quotation starts from a lead." |
| Motion | DESIGN.md: rows fade in, the sheet slides in; none with reduced motion |

## Affected modules

- New `src/app/admin/bookings/page.tsx` with route-local `_components` (list, chips, sheet, cancel form, quotation picker), on the M3/M4 list frame (`ContentList`).
- `src/lib/auth/index.ts`: `booking-requests` (every staff role) and `booking-requests-editing` (super admin, admin, sales, operations) areas, the menu item; its icon in `AdminNav`.
- `src/hooks`: list, detail, update; MSW handlers.
- Maestro `.maestro/11_admin/ad11_booking_requests.yaml`.
- Mockup (approved December 10th, 2026): `m5-06-admin-bookings.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listBookingRequests` | `q`, `status`, `statusMode`, `kind`, `kindMode`, `page`, `pageSize` 20 | rows with `customer`, `meta` |
| `getBookingRequest` | `id` | the M5-04 shape plus `customer`, `updatedBy`, `updatedAt` |
| `updateBookingRequest` | `id`, one of `{ status }`, `{ status: cancelled, cancelReason }`, `{ quotationId }` | 200; 400, 404, 409, 422 |
| `listQuotations` | `q` and the customer filter of API `M5-09` (the request's `customer.id`) | `id`, `number`, lead name, `type`, `status` |

## Data and transaction behavior

- A change refetches the list and the open request; the "waiting" count comes from `meta.total` of the pending list.
- Buttons and the picker are off while a request runs; one change per press.
- Filters, page and the open `id` live in the URL.

## Authorization behavior

| Role | List and sheet | Confirm, cancel, link |
| --- | --- | --- |
| Super admin, admin, operations | all requests | yes |
| Sales | all requests | yes; only quotations of their leads (others 404 "Quotation not found") |
| Accounts | all requests, "Read only" | no (API 403) |
| Customer | `/403` | no |

Noindex. Hiding a button is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| 409, 422 | AC-8 |
| 404 request | sheet "Booking request not found" with "Close" |
| 404 quotation | "Quotation not found" under the picker |
| 400 reason | AC-6 field error |
| Save fails or network down | "We could not reach the server. Please try again in a minute." in the sheet |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. No names, phones, notes or reasons in logs or the console; no console errors.

## Decisions (owner, December 10th, 2026)

- Q1 B: the picker lists only this customer's quotations, through a customer filter added to `listQuotations` in API `M5-09-quotations-customer-filter` (AC-7).

## Implementation notes

- The list uses the M4-11 frame (`useContentList` without tabs); "3 waiting" is a second read of the pending list with `pageSize=1`. The open request lives in `?id=` next to the filters; closing the sheet takes it out.
- A row's customer name is the keyboard button that opens the sheet; the cards are buttons too. The sheet opens from the right on every width (the shared `Sheet` has one side).
- A 409 shows "This request is already <status>…" with the status of the reloaded request. The quotation picker asks `listQuotations` with `customerId` (Q1 B) and links on a pick; readers see the number in the facts instead.
- `requestDates` and `publicItemLink` moved to `src/lib/booking-request.ts` for the customer and staff pages. The Maestro flow is `ad12_booking_requests.yaml`, because `ad11` was already the dashboard insights flow; written, not run (needs the test API).
- Built in one batch with M5-04 to M5-09: one full test run and one commit (owner, December 10th, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/lib/auth/index.test.ts`, `AdminShell/index.test.tsx` | menu item and areas per role |
| AC-2, AC-3, AC-10 | Component (MSW) | `admin/bookings/_components/BookingRequestsList.test.tsx` | rows, cards, intro, search and chips in URL, pages; empty, no match, error |
| AC-4 to AC-8 | Component (MSW) | `admin/bookings/_components/BookingRequestSheet.test.tsx` | details; confirm; cancel reason; link, unlink; 409, 422 |
| AC-9 | Component (MSW) | `BookingRequestSheet.test.tsx` | accounts read only |
| AC-3 | Page | `admin/bookings/page.test.tsx` | URL state and `?id=` opens the sheet |
| AC-5, AC-6 | Maestro | `ad12_booking_requests.yaml` | open, confirm, cancel with reason (needs the test API) |

Red (December 10th, 2026): the three new test files failed on their missing modules (`page`, `BookingRequestsList`, `BookingRequestSheet`); `src/lib/auth/index.test.ts` failed 3 and `AdminShell/index.test.tsx` failed 1 (no Booking requests areas or menu item).

Green (December 10th, 2026): the full run passed, 324 test files and 2118 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
