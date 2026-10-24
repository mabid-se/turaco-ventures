# M5 - Customer account and booking requests

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M4 |
| Counterpart | `turaco-api` milestone M5 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/roles-and-routes.md`, `docs/reference/mockup-brief.md` (batch 5) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M5-01-customer-dashboard`
- `M5-02-my-quotes`
- `M5-03-my-itineraries`
- `M5-04-my-payments-and-receipts`
- `M5-05-booking-request-flow`: create and cancel
- `M5-06-admin-booking-requests`

---

**Goal:** Logged-in customers see their own trip information and can request bookings.

**Features covered**
- Customer dashboard: upcoming trip, latest quote, quick links
- "My quotes": list and detail (same layout as the public quote page)
- "My itineraries": day-by-day plan for confirmed trips
- "My payments": payment history with downloadable PDF receipts
- Booking request flow: from a trip, hotel or vehicle page, a logged-in customer fills a short request (travel dates, people, notes; the same dialog as the M1 quick quote, sent as a booking request); status shown as pending, confirmed or cancelled
- Cancel a pending request
- Notifications area (in-app list; email and WhatsApp automation comes later)

**Routes**
`/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`

**Staff side**
- `/admin/bookings`: list of booking requests, change status, link to a lead or quotation

**Acceptance criteria**
- A customer sees only their own data (verified with two test accounts)
- A booking request created by a customer appears for staff immediately
- Payment receipts open and download correctly on mobile
