# M5-08 Review moderation (staff)

Status: implemented
Repo: web
Related spec: API `M5-08-reviews-moderation-and-public` (built). Web `M5-06` (same list and sheet frame), `M5-07` (customer side), `M5-10` round 3 (mockups).
Drafted: December 10th, 2026.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

Staff read every customer review, publish it, reject it with a reason the customer sees, and feature published ones on the home page.

## Non-goals

- Staff never edit a customer's text and never post reviews.
- No text search (the API has none) and no `/admin/reviews/[id]` page: one review opens in a side sheet (`?id=`).
- No setting a review back to pending (a customer edit does that, API M5-07).

## Acceptance criteria

AC-1 Menu item
Given super admin, admin, sales or operations, then "Reviews" sits under Admin and is current on `/admin/reviews`; accounts do not see it and get `/403` on the route.

AC-2 List
Given `/admin/reviews`, then it shows "Reviews", "3 waiting · newest first. Only published reviews show on the website; featured ones also show on the home page." and from 1024 px a table: Received (date and time), Customer (name, email), Rating (stars), Review (trip or "General review", and the first lines), Status (and Featured). Below it, rows as cards.

AC-3 Chips and pages
Given the list, when staff pick Status (Pending, Published, Rejected), Trip or Featured (Featured, Not featured) chips with Include or Exclude, then matching reviews show.
Chips, page and `id` stay in the URL; pages show "Showing 1 to 7 of 7".

AC-4 Side sheet
Given a row, when it is opened, then a side sheet (bottom sheet on phones) shows status, "Received December 8th, 2026, 7:20 PM", the full text, trip, "Travelled in October 2026" (or "Not given"), the customer (name, email), "Shown publicly as Amna S., with their city" and the moderator line ("Rejected by Sana Malik on October 1st, 2026." or "Not checked yet.").

AC-5 Publish
Given a pending or rejected review, when staff press "Publish", then one `moderateReview` with `published` runs ("Saving…") and the toast "Review published" / "It shows on the trip page now." shows.

AC-6 Reject with a reason
Given a pending or published review, when staff press "Reject", then a form asks "Why are we not publishing it? The customer sees this." with "5 to 300 characters. They can edit the review and send it again. A featured review also leaves the home page."
"Reject review" saves it; "Keep it" closes the form; a short reason shows "Write a reason of 5 to 300 characters."

AC-7 Feature
Given a published review, then a "Feature on the home page" switch saves `isFeatured` at once with a toast; a 409 shows "Only published reviews can be featured" and the review reloads.

AC-8 Read only
Given operations, then the title has a "Read only" badge and the sheet has no Publish, Reject or Feature controls.

AC-9 Empty, no match, error
Given no reviews, then "No reviews yet" / "Customers write them from My reviews or a trip page. New ones wait here for a check."
No match: "No reviews match" / "Try other filters, or clear them." with "Clear filters". Failure: "We could not load the reviews" with "Try again".

## UI states

| Part | Shows |
| --- | --- |
| Actions per status | Pending: Publish, Reject; Published: Reject, Feature switch; Rejected: Publish (reason shown: "Not published" / "The customer sees: "…"") |
| Trip chip options | trip titles from the admin trips list |
| Badge | "Travelled with us" when the API says so (off until M6) |
| Motion | DESIGN.md: rows fade in, the sheet slides in; none with reduced motion |

## Affected modules

- New `src/app/admin/reviews/page.tsx` with route-local `_components` (list, chips, sheet, reject form), on the M5-06 frame.
- `src/lib/auth/index.ts`: `reviews` (super admin, admin, sales, operations) and `review-moderation` (super admin, admin, sales) areas, the menu item; its icon in `AdminNav`.
- `src/hooks`: list, moderate; MSW handlers. The star display from M5-07 is reused.
- Maestro `.maestro/11_admin/ad13_reviews.yaml`.
- Mockup (approved December 10th, 2026): `m5-08-admin-reviews.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listReviews` | `status`, `statusMode`, `tripId`, `featured`, `page`, `pageSize` 20 | rows with `customer`, `moderatedBy`, `isFeatured`; `meta` |
| `moderateReview` | `id`, one of `{ status: published }`, `{ status: rejected, rejectionReason }`, `{ isFeatured }` | 200; 400, 404, 409 |
| `listAdminTrips` | `pageSize` 50 | `id`, `title` for the Trip chip |

The sheet uses the row from the list (there is no single-review read); `?id=` not on the current page shows "Review not found".

## Data and transaction behavior

- A change refetches the list; the "waiting" count comes from `meta.total` of the pending list.
- Buttons and the switch are off while a request runs; one change per press.
- A published or unfeatured review reaches the public pages within a minute (their refresh, M5-09).

## Authorization behavior

| Role | List and sheet | Publish, reject, feature |
| --- | --- | --- |
| Super admin, admin, sales | all reviews | yes |
| Operations | all reviews, "Read only" | no (API 403) |
| Accounts, customer | `/403`, no menu item | no |

Noindex. Hiding a button is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| 409 feature | AC-7 |
| 409 status changed meanwhile | "This review was just changed. Close and open it again to see the latest."; reloads |
| 404 | "Review not found" in the sheet |
| 400 reason | AC-6 field error |
| Save fails or network down | "We could not reach the server. Please try again in a minute." in the sheet |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. Review text, reasons and names never reach logs or the console; no console errors.

## Implementation notes

- The list reuses the M5-06 frame; the sheet shows the row from the list, then the API's answer after a change. `?id=` not on the page shows "Review not found".
- The API has no exclude for `tripId`, so the Trip chip only includes. `featured` is one flag: one chosen value is sent as `true` or `false` (flipped when excluded); both mean no filter.
- The API keeps no rejection date, so the moderator line reads "Rejected by Sana Malik." (published: "Published by … on <date>."). The Feature switch reuses `SwitchCard`; it says "Featured on the home page" or "Taken off the home page".
- Reviews sits under Admin before Staff. `setOpenIdInUrl` moved to `src/lib/content-list.ts` for both staff lists. The Maestro flow is `ad13_reviews.yaml` (`ad12` went to M5-06); written, not run (needs the test API).
- Built in one batch with M5-04 to M5-09: one full test run and one commit (owner, December 10th, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/lib/auth/index.test.ts`, `AdminShell/index.test.tsx` | menu item and areas per role |
| AC-2, AC-3, AC-9 | Component (MSW) | `admin/reviews/_components/ReviewsList.test.tsx` | rows, cards, intro, chips in URL, pages; empty, no match, error |
| AC-4 to AC-7 | Component (MSW) | `admin/reviews/_components/ReviewSheet.test.tsx` | details; publish; reject reason; feature; 409 |
| AC-8 | Component (MSW) | `ReviewSheet.test.tsx` | operations read only |
| AC-1, AC-3 | Page | `admin/reviews/page.test.tsx` | accounts 403; URL state and `?id=` |
| AC-5, AC-6 | Maestro | `ad13_reviews.yaml` | publish one, reject one (needs the test API) |

Red (December 10th, 2026): the three new test files failed on their missing modules (`page`, `ReviewsList`, `ReviewSheet`); `src/lib/auth/index.test.ts` failed 3 (no Reviews areas or menu item).

Green (December 10th, 2026): the full run passed, 324 test files and 2118 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
