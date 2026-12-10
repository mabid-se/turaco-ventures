# M5-05 Booking request flow (create and cancel)

Status: implemented
Repo: web
Related spec: API `M5-04-booking-requests-customer` (built). Web `M1-04`, `M1-05` (trip, hotel and vehicle pages), `M5-01` (account frame), `M5-10` (mockups, Q2 A).
Drafted: December 10th, 2026. Owner's answer the same day: Q1 A. Notes: `M5-05-booking-request-flow-notes.md`.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

A signed-in customer asks to book a trip, hotel or vehicle from its page in one short step, follows the request under My bookings, and cancels it while it is pending.

## Non-goals

- No price, payment or quotation from the customer; staff confirm and link a quote (M5-06).
- No editing a request (cancel and send a new one), no email or in-app notification.
- Guests keep the quick quote (M4-07); this dialog has no contact fields.

## Acceptance criteria

AC-1 Request booking button
Given a trip page, a hotel card or a vehicle card, then "Request booking" sits beside "Request a quote".
A customer opens the dialog; a signed-out visitor goes to `/login?next=<page>` and back; staff do not see it.

AC-2 The dialog
Given the dialog, then it shows "Request a booking", "Choose your dates. We check availability and confirm on WhatsApp or by phone.", the item (name, line, price as on its card) and the fields of UI states.
It ends with "We reply to Amna Siddiqui on +92 300 1234567. Change in your profile" (no phone: UI states, Q1 A), "No payment now" and "Send request" (amber).

AC-3 Field rules
Given the form, when sent, then the start date is today or later (Pakistan date), the end date is optional and not before the start, people is 1 to 50, the note is optional and up to 1,000 characters.
Errors show under each field with `aria-invalid`; API 400 field errors map to the same fields.

AC-4 Sent
Given a valid form, when "Send request" is pressed, then one `createMyBookingRequest` runs ("Sending…", button off).
The dialog then shows "We got your request": "We check availability and confirm on WhatsApp or by phone, usually within a day. Follow it in My bookings." with "See my bookings" and "Close".

AC-5 Already sent, too many, failed
Given a 409, then "You already have a pending request for this" with "See my bookings" and "WhatsApp us".
A 429 shows "Too many requests. Please wait a minute and try again, or message us on WhatsApp."; a network or 500 failure shows "We could not reach the server. Please try again in a minute, or message us on WhatsApp." The form keeps its values.

AC-6 My bookings list
Given `/account/bookings`, then chips All, Pending, Confirmed, Cancelled with counts filter the list (kept in the URL), newest first.
Each row: kind (Trip, Hotel, Vehicle), status badge, item, dates and people, "Sent December 9th, 2026" and the quotation number when linked.

AC-7 Request detail
Given `/account/bookings/[id]`, then it shows the item ("See the trip page" for trips), dates, people, sent date, quotation ("Not yet" or a link to `/account/quotes/[id]`), the note, and "What happens next" (sent, we check availability, we confirm on WhatsApp or by phone).
A status banner shows for confirmed and cancelled requests (UI states).

AC-8 Cancel a pending request
Given a pending request, when the customer presses "Cancel request", then a confirm asks "Cancel this request?" ("We stop working on it. You can send a new request from the trip page any time.", Keep request / Cancel request).
Confirming runs one `cancelMyBookingRequest` ("Cancelling…"); the page then shows "You cancelled this request on December 10th, 2026".

AC-9 Cancel refused
Given staff confirmed the request meanwhile (409), then "This request is already confirmed": "Only pending requests can be cancelled. To change or cancel a confirmed booking, message us on WhatsApp." and the request reloads.

AC-10 Empty, loading, error, not found
Given no requests, then "No booking requests yet": "On a trip, hotel or vehicle page, choose "Request booking". Your requests show up here." with "Browse trips"; a chip with none shows "No requests with this status."
Loading shows skeletons; failure shows "We could not load your bookings" with "Try again"; a detail 404 shows "Booking request not found" with "All bookings".

## UI states

| Part | Shows |
| --- | --- |
| Date labels | Trip: "Departure date", "Return date (optional)"; hotel: "Check-in", "Check-out (optional)"; vehicle: "From", "To (optional)" |
| No phone on file (Q1 A) | "We reply by email to bilal@example.com. Add a phone in your profile for a faster answer." (a link to Profile); sending is allowed |
| Other fields | "People" ("Everyone travelling, children too. Up to 50."), "Anything we should know? (optional)" |
| Confirmed banner | "We confirmed this request" / "Your quotation QT-2026-0031 has the price and the advance payment." |
| Cancelled by us | "We cancelled this request on December 10th, 2026" and the staff reason in quotes (a reason means staff cancelled) |
| Cancelled by you | "You cancelled this request on December 10th, 2026" / "Send a new request from the trip page any time." |
| Motion | DESIGN.md: dialog fades and scales (bottom sheet on phones), rows fade in; none with reduced motion |

## Affected modules

- New `src/app/(public)/_components/booking-request/` (dialog, button) used by `trips/[slug]` (`PriceCard`, `TripCta`), `HotelCard`, `VehicleCard` callers.
- New `src/app/(public)/account/bookings/page.tsx` and `[id]/page.tsx` with route-local `_components`.
- `src/hooks`: create, list, detail, cancel; MSW handlers. `src/lib`: the form schema. `src/lib/constants.ts`: My bookings tab.
- Maestro `.maestro/12_account/ac03_booking_request.yaml`.
- Mockups (approved December 10th, 2026): `m5-04-my-bookings.html`; the dialog on `m1-05`, `m1-06`, `m1-07`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `createMyBookingRequest` | one of `tripId`, `hotelId`, `vehicleId`; `travelStartDate`, `travelEndDate`, `people`, `notes` | 201; 400, 404, 409, 429 |
| `listMyBookingRequests` | `status`, `page`, `pageSize` 20 | rows, `meta.total` (chip counts) |
| `getMyBookingRequest` | `id` | `kind`, `item`, dates, `people`, `notes`, `status`, `cancelReason`, `quotation`, `createdAt`, `cancelledAt` |
| `cancelMyBookingRequest` | `id` | 200; 404, 409 |
| `getMe` | none | `name`, `phone`, `email` (AC-2 line) |

## Data and transaction behavior

- Create and cancel refetch the bookings list, the detail and the M5-01 "Waiting for us" card.
- Buttons are off while their request runs; no double send.
- Status filter and page live in the URL.

## Authorization behavior

| Who | Button | Dialog, `/account/bookings` |
| --- | --- | --- |
| Customer | shown | own requests (API M5-04 AC-6) |
| Staff | hidden | sent to Profile (M5-01 AC-3) |
| Signed out | sign in and back | `/login?next=` |

## Error behavior

| Case | Shows |
| --- | --- |
| 400 / 409 / 429 / network on create | AC-3, AC-5 |
| 404 item (unpublished meanwhile) | form alert "This trip is no longer available. Message us on WhatsApp." (hotel, vehicle the same) |
| 409 on cancel | AC-9 |
| Lists fail, 404 detail | AC-10 |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. Notes, names and phones never reach logs or the console; no console errors.

## Decisions (owner, December 10th, 2026)

- Q1 A: a customer with no phone can still send; the dialog says how we reply by email (UI states).

## Implementation notes

- "Request booking" sits on the trip price card and the closing call to action, and on every hotel and vehicle card through a `bookingAction` slot, so the shared cards stay presentational. Signed out, it links to `/login?next=` with the page; staff see nothing.
- The dialog item line comes from the card's facts ("Naran · PKR 9,500 a night"); hotels and vehicles have no page of their own, so the request page links "See hotels" or "See vehicles".
- The chip counts come from four `pageSize=1` reads (`meta.total`); "Try again" reloads the list and the counts. Create and cancel refresh every `['me', 'booking-requests']` query, the overview's "Waiting for us" too.
- After a 409 on cancel the page keeps the "already confirmed" alert and reloads the request. The trip, hotel and transport tests now render with a query client, because the cards hold the button.
- Built in one batch with M5-04 and M5-06 to M5-09: one full test run and one commit (owner, December 10th, 2026). `ac03_booking_request.yaml` is written but not run (needs the test API).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `booking-request/RequestBookingButton.test.tsx` | customer opens, signed out links with next, staff hidden |
| AC-2 to AC-5 | Component (MSW) | `booking-request/BookingRequestDialog.test.tsx` | labels per kind, rules, one request, sent, 409, 429, failed, 404 item |
| AC-3 | Unit | `src/lib/booking-request.test.ts` | date and people rules (time mocked) |
| AC-6, AC-10 | Component (MSW) | `account/bookings/_components/MyBookings.test.tsx` | chips and counts in URL, rows; empty, no match, loading, error |
| AC-7 to AC-10 | Page (MSW) | `account/bookings/[id]/page.test.tsx` | detail, banners, cancel confirm, 409, not found |
| AC-1, AC-4, AC-8 | Maestro | `ac03_booking_request.yaml` | request from a trip, see it, cancel it (needs the test API) |

Red (December 10th, 2026): the five new test files failed on their missing modules (`booking-request`, `RequestBookingButton`, `BookingRequestDialog`, `MyBookings`, `[id]/page`); `AccountTabs.test.tsx` and `AccountMenu.test.tsx` failed 1 each (no My bookings).

Green (December 10th, 2026): the full run passed, 324 test files and 2118 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
