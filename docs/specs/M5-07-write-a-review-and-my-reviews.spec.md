# M5-07 Write a review and My reviews

Status: implemented
Repo: web
Related spec: API `M5-07-reviews-customer` (built). Web `M5-01` (account frame), `M5-09` (trip page uses this dialog), `M5-10` round 3 (mockups).
Drafted: December 10th, 2026.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

A signed-in customer writes a review (stars and text, about a trip or Turaco Ventures in general), follows its status under My reviews, and edits or deletes it until staff publish it.

## Non-goals

- No guest reviews, photos or staff replies (milestone, later).
- The public review lists and the trip page section: `M5-09`. Moderation: `M5-08`.
- "Travelled with us" is shown when the API says so; it stays off until M6 (API M5-07 Q2 A).

## Acceptance criteria

AC-1 My reviews page
Given `/account/reviews`, then the band reads "My reviews" / "Tell other travellers how it went. Reviews show on the website once we have read them." with "Write a review" (amber).
The list says "4 reviews, newest first. We check each one before it goes live, usually within two working days."

AC-2 Review cards
Given each review, then a card shows "Trip review" and the trip title (or "General review" / "Turaco Ventures in general"), the status badge (Pending, Published, Rejected), stars, the text, "Travelled in October 2026" when given, "Sent December 8th, 2026" (or "Published August 14th, 2026"), and "Travelled with us" when true.

AC-3 Rejected and published
Given a rejected review, then "Why we did not publish it" shows the staff reason and "Edit it and it comes back to us for another look."
A published review shows "Published reviews cannot be changed." and no Edit or Delete.

AC-4 Write dialog
Given "Write a review", then a dialog asks Trip (optional; "No trip: a review of Turaco Ventures" and the published trips, searchable), Your rating (1 to 5 stars: Poor, Fair, Good, Very good, Excellent), Your review (20 to 1,000 characters) and "When did you travel? (optional)" (the current month and the 11 before).
It shows "Shown as Amna S. from Lahore. We never show your phone or email." with "Change your city" (to Profile).

AC-5 Field rules
Given the form, when sent, then no stars shows "Pick 1 to 5 stars" and a short text shows "Write at least 20 characters." under the field with `aria-invalid`; API 400 field errors map to the same fields.

AC-6 Sent
Given a valid form, when "Send review" is pressed, then one `createMyReview` runs ("Sending…").
The dialog shows "Thank you" / "Thanks, Amna. We read every review before it goes live; it shows under My reviews meanwhile." with "See My reviews".

AC-7 Opened from a trip page
Given the dialog opened from a trip page (M5-09), then the trip is fixed to that trip and not a choice.

AC-8 Edit
Given a pending or rejected review, when "Edit" is used, then the same dialog opens filled in, titled "Edit your review", with the trip locked ("The trip cannot be changed.").
"Save review" runs one `updateMyReview`; then "Review saved" / "Saved. It goes back for a quick check before it shows again."

AC-9 Delete
Given a pending or rejected review, when "Delete" is used, then a confirm asks "Delete this review?" with the trip and "It is gone for good. You can write a new review of this trip afterwards." (Keep it / Delete review).
Confirming runs one `deleteMyReview` ("Deleting…") and the card goes.

AC-10 Refused and failed
Given a send, edit or delete, when the API answers 409, 404 trip, 429 or fails, then the dialog shows the message of Error behavior and keeps the values.

## UI states

| Part | Shows |
| --- | --- |
| Empty | "No reviews yet" / "Back from a trip? A few honest lines help other families choose. We read every review before it goes live." with "Write a review" |
| Loading, error | skeleton cards; "We could not load your reviews" with "Try again" |
| No city on profile | "Shown as Amna S. We never show your phone or email." |
| Month | "October 2026", through a new month format in `src/lib/format` |
| Motion | DESIGN.md: cards fade up; dialogs scale and fade (bottom sheet on phones); star hover; none with reduced motion |

## Affected modules

- New `src/app/(public)/account/reviews/page.tsx` with route-local `_components` (cards, delete confirm).
- New `src/app/(public)/_components/review/` (review dialog, star rating input) for the account and the trip page.
- `src/lib/format`: month format ("October 2026"). `src/lib`: the review form schema.
- `src/hooks`: my reviews list, create, update, delete; MSW handlers. `src/lib/constants.ts`: My reviews tab.
- Maestro `.maestro/12_account/ac04_reviews.yaml`.
- Mockups (approved December 10th, 2026): `m5-07-my-reviews.html`; the dialog on `m1-05-trip-detail.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listMyReviews` | `page`, `pageSize` 20 | `id`, `rating`, `text`, `travelMonth`, `trip`, `status`, `rejectionReason`, `travelledWithUs`, `createdAt`, `publishedAt` |
| `createMyReview` | `rating`, `text`, `tripId?`, `travelMonth?` | 201; 400, 404, 409, 429 |
| `updateMyReview` | `id`, `rating`, `text`, `travelMonth` | 200; 400, 404, 409 |
| `deleteMyReview` | `id` | 204; 404, 409 |
| `listPublicTrips` | `pageSize` 50 | `id`, `title` for the trip choice |
| `getMe` | none | `name`, `city` for "Shown as" |

## Data and transaction behavior

- Create, edit and delete refetch My reviews. Buttons are off while a request runs; no double send.
- "Amna S." is the web's preview of the API's public name (first name, last initial); the API decides what is shown.

## Authorization behavior

Customers only, own reviews (API M5-07 AC-4, AC-7). Staff are sent to Profile (M5-01 AC-3). Signed out: `/login?next=`. Noindex.

## Error behavior

| Case | Shows |
| --- | --- |
| 409 trip / general | "You have already reviewed this trip" / "You have already posted a general review", with "See My reviews" |
| 409 on edit or delete | "Published reviews cannot be changed"; the list reloads |
| 404 trip | "Trip not found. It is no longer on the website: pick another trip, or none." |
| 429 | "Too many reviews today. Please try again tomorrow." |
| 500 or network | "We could not reach the server. Please try again in a minute." |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. Review text, names and cities never reach logs or the console; no console errors.

## Assumptions

- The travel month list covers the last 12 months, as the mockup; older trips leave it empty.
- Trips the customer already reviewed stay in the list; the API's 409 answers a second one.

## Implementation notes

- The dialog (`(public)/_components/review/ReviewDialog`) takes the customer's name and city from the page, a fixed `trip` for the trip page (M5-09) and a `review` to edit. The trip and month choices use `ComboboxField`; the stars are five radios named Poor to Excellent.
- "Review saved" is a toast and the dialog closes; a new review shows "Thank you" in the dialog. After a 409 the alert links "See My reviews".
- "Shown as" leaves out the city link when the profile has no city. The read-only stars are a shared `Stars` component, for M5-08 and M5-09 too.
- My reviews sits in the account tabs and header menu before Profile. `formatMonth` is new in `src/lib/format`; the review rules, `publicName` and `recentMonths` are in `src/lib/review.ts`.
- Built in one batch with M5-04 to M5-09: one full test run and one commit (owner, December 10th, 2026). `ac04_reviews.yaml` is written but not run (needs the test API).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-3 | Component (MSW) | `account/reviews/_components/MyReviews.test.tsx` | intro, cards per status, reason, locked; empty, loading, error |
| AC-4 to AC-7, AC-10 | Component (MSW) | `_components/review/ReviewDialog.test.tsx` | fields, months, shown as; rules; one request; thank you; fixed trip; 409, 404, 429, failed |
| AC-8, AC-9 | Component (MSW) | `account/reviews/_components/MyReviews.test.tsx` | edit filled and locked trip; delete confirm; 409 |
| AC-4 | Unit | `src/lib/format/formatMonth.test.ts` | "October 2026" |
| AC-6, AC-9 | Maestro | `ac04_reviews.yaml` | write, see pending, delete (needs the test API) |

Red (December 10th, 2026): the five new test files failed on their missing modules (`review`, `formatMonth`, `ReviewDialog`, `MyReviews`, `page`); `AccountTabs.test.tsx` and `AccountMenu.test.tsx` failed 1 each (no My reviews).

Green (December 10th, 2026): the full run passed, 324 test files and 2118 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
