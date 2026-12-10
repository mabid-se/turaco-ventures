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

Specs `M5-01` to `M5-09` and `M5-06b` drafted on December 10th, 2026 (Prompt A) and approved by the owner the same day (M5-03 Q1 A, M5-05 Q1 A, M5-06 Q1 B; notes in `docs/specs/<id>-notes.md`). API `M5-03` (PR #85) and API `M5-09-quotations-customer-filter` (PR #86, M5-06 Q1 B) were merged on December 10th, 2026 and the client synced the same day, so `M5-04` and `M5-06` can be built.

Every slice below was merged to `main` in pull request #83 on December 10th, 2026. Still open: the `full` Maestro flows against the test API and the 375 and 1280 px visual check (see `docs/PROGRESS.md`, M5).

- `M5-01-customer-dashboard`: implemented December 10th, 2026 (Prompt B)
- `M5-02-my-quotes`: implemented December 10th, 2026 (Prompt B)
- `M5-03-my-itineraries`: implemented December 10th, 2026 (Prompt B)
- `M5-04-my-payments-and-receipts`: implemented December 10th, 2026 (Prompt B)
- `M5-05-booking-request-flow`: implemented December 10th, 2026 (Prompt B)
- `M5-06-admin-booking-requests`: implemented December 10th, 2026 (Prompt B)
- `M5-06b-lead-account-matches` (owner, December 10th, 2026): split from M5-06 to keep each spec under ten criteria; the matching customer accounts card and "Link to this account" on `/admin/leads/[id]` (API M5-06); implemented December 10th, 2026 (Prompt B)
- `M5-07-write-a-review-and-my-reviews`: implemented December 10th, 2026 (Prompt B)
- `M5-08-admin-review-moderation`: implemented December 10th, 2026 (Prompt B)
- `M5-09-public-reviews-on-trip-and-landing`: replaces the landing page's sample reviews; implemented December 10th, 2026 (Prompt B)
- `M5-10-m5-mockups` (owner, December 10th, 2026): the batch 5 HTML mockups in `docs/design/mockups` (`docs/reference/mockup-brief.md` batch 5), built first, in three rounds (owner's choice A): customer screens (account frame, dashboard, my quotes, my trips, booking dialog, my bookings, my payments), then staff booking requests and account matches, then reviews (Tests: n/a, mockup; skill `html-mockup`). Spec `docs/specs/M5-10-m5-mockups.spec.md` drafted December 10th, 2026, owner's answers the same day (Q1 A: My payments in round 1, with API `M5-03` built alongside; Q2 A; Q3 A; notes `M5-10-m5-mockups-notes.md`); approved the same day Rounds 1 to 3 approved by the owner on December 10th, 2026; implemented.

---

**Goal:** Logged-in customers see their own trip information, can request bookings and can review their trips.

**Features covered**
- Customer dashboard: upcoming trip, latest quote, quick links
- "My quotes": list and detail (same layout as the public quote page)
- "My itineraries": day-by-day plan for confirmed trips
- "My payments": payment history with downloadable PDF receipts
- Booking request flow: from a trip, hotel or vehicle page, a logged-in customer fills a short request (travel dates, people, notes; the same dialog as the M1 quote-request dialog, sent as a booking request); status shown as pending, confirmed or cancelled
- Cancel a pending request
- Reviews: a logged-in customer writes a review (star rating 1 to 5, text, optional trip from the published list) from their account or a trip page; "My reviews" shows pending, published or rejected (with the reason); published reviews appear on the trip page (with the average rating) and in the landing page testimonials, replacing the sample reviews; reviews from a completed trip get a "Travelled with us" badge
- In-app notifications moved to after launch (owner, November 9th, 2026; decision 28); customers see the status on their quotes and bookings pages
- A quote request sent while signed in is linked to the customer's account, so it shows in "My quotes" (moved from M2, owner, November 17th, 2026). Needs an API change first: `POST /public/quote-requests` does not read the session yet, and the API's `M5-06-link-earlier-leads-to-account` covers only staff-confirmed links of earlier leads

**Routes**
`/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/itineraries`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`, `/account/reviews`

**Staff side**
- `/admin/bookings`: list of booking requests, change status, link to a lead or quotation
- `/admin/leads/[id]`: confirm or reject a suggested match between a new customer account and earlier leads with the same phone or email (the API suggests, staff confirm)
- `/admin/reviews`: review moderation (publish, reject with a reason, feature on the landing page) by the super admin, admins and sales

**Acceptance criteria**
- A customer sees only their own data (verified with two test accounts)
- A booking request created by a customer appears for staff immediately
- Payment receipts open and download correctly on mobile
- A review appears on the site only after staff publish it
**Open questions (reviews)**

- Can guests post reviews, or only logged-in customers? Assumed: customers only.
- Can any customer review, or only those with a completed trip? Assumed: any customer, with a badge for travellers.
- Photos with reviews, and public staff replies? Assumed: later.
