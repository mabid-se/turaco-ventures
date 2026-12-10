# M5-09 Public reviews on the trip and landing pages

Status: implemented
Repo: web
Related spec: API `M5-08-reviews-moderation-and-public` (built). Web `M1-01` (landing), `M1-04` (trip page), `M5-07` (review dialog), `M5-10` round 3 (mockups).
Drafted: December 10th, 2026.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

Visitors see real, published customer reviews: on each trip page with its average rating, and as featured reviews on the home page in place of the sample reviews.

## Non-goals

- No rating on trip cards or lists (the API gives the average per trip only through the list call).
- No review stars in search results: no `AggregateRating` in the trip's structured data (Google does not show a business's reviews of its own offers, and marking them up risks a penalty).
- No per-star bars (the API summary has only the average and the count).

## Acceptance criteria

AC-1 Hero rating
Given a trip with published reviews, then the trip hero shows "4.6 · 14 reviews" with a star, linking to the Reviews section. With no reviews the hero shows no rating.

AC-2 Reviews section
Given the trip page, then a "Travellers say" / "Reviews" section shows the summary (the average as "4.6", stars with the label "4.6 out of 5 stars", "from 14 reviews") and the newest published reviews.

AC-3 Review card
Given a review, then it shows the stars, the text in quotes, initials, "Ayesha K., Lahore" (the name alone when there is no city), "Travelled in October 2026" when given, and "Travelled with us" when true.

AC-4 More reviews
Given more reviews than the first page, when the visitor presses "Show more reviews", then the next page is added below ("Loading…", button off); the button goes when all are shown.

AC-5 Write a review
Given the Reviews section, then "Write a review" opens the M5-07 dialog with this trip fixed for a customer; a signed-out visitor goes to `/login?next=/trips/<slug>#reviews` and back; staff do not see it.

AC-6 No reviews yet
Given a trip with no published reviews, then the section shows "No reviews of this trip yet" / "Been on it with us? Tell other travellers how it went." with "Write a review" (as AC-5).

AC-7 Reviews failed
Given the reviews call fails, then the section shows "We could not load the reviews" / "Check your connection and try again." with "Try again"; the rest of the page still shows.

AC-8 Landing featured reviews
Given featured reviews, then the home page section "Travellers say" / "Groups come back with stories, not complaints" shows the two newest: text, "Imran Q.", city, trip title and travel month ("June 2026").
The "Sample reviews" badge and the sample texts are gone.

AC-9 No featured reviews
Given no featured reviews, or the call fails, then the home page leaves the section out; the rest of the page still shows.

AC-10 Fresh enough
Given staff publish, reject or feature a review, then the trip page and home page show the change within about a minute (their existing refresh).

## UI states

| Part | Shows |
| --- | --- |
| Loading (more pages, Try again) | skeleton cards |
| Average | one decimal, from the API; never worked out in the browser |
| Motion | DESIGN.md: section and cards fade up as they come into view; none with reduced motion |

## Affected modules

- `src/app/(public)/trips/[slug]/page.tsx` and `_components`: new reviews section, hero rating (`TripHero`).
- `src/app/(public)/_components`: featured reviews replace `SampleReviews` on `src/app/(public)/page.tsx`; `SampleReviews` is removed.
- `src/app/_components/shared`: a review card and star display (presentational, shared with M5-07 and M5-08).
- `src/lib/api/public.ts`: reviews for a trip and featured reviews (server, cached). `src/hooks`: more pages in the browser; MSW handlers.
- Maestro `.maestro/05_trips/tr01_trips_smoke.yaml` and `01_home/hm01_home_smoke.yaml` updated.
- Mockups (approved December 10th, 2026): `m1-05-trip-detail.html`, `m1-01-landing.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listPublicReviews` (trip page) | `trip` slug, `page`, `pageSize` 6 | `data[]` (`rating`, `text`, `travelMonth`, `author`, `trip`, `travelledWithUs`), `meta`, `summary` (`averageRating`, `count`) |
| `listPublicReviews` (home page) | `featured` true, `pageSize` 2 | `data[]` with `author`, `trip`, `travelMonth` |

## Data and transaction behavior

- The first page and the summary render on the server with the page (refresh every 60 seconds, as today), so reviews are in the page's HTML for search engines.
- Further pages load in the browser and are added to the list; nothing is cached across visitors.
- An unknown or unpublished trip gives an empty list (API M5-08), shown as AC-6.

## Authorization behavior

Public, indexed pages; anyone sees published reviews. "Write a review" follows AC-5. Authors never show email, phone or user id (API M5-08 AC-7).

## Error behavior

| Case | Shows |
| --- | --- |
| Trip reviews fail (server or browser) | AC-7 |
| Featured reviews fail | AC-9 |
| 429 on "Show more reviews" | "Too many requests. Please wait a minute and try again." under the list |

## Observability behavior

No new logging; no console errors. No review text or names in logs.

## Assumptions

- Six reviews per load, newest published first (the mockup shows three as sample data).

## Implementation notes

- The server loads the first six reviews with the trip (`getTripReviews`); `useTripReviews` adds later pages in the browser and, after a failed server call, loads the first page on "Try again".
- The trip card is the shared `ReviewQuote`; the home page card keeps the mockup's one-line form (name, city · trip link, month), so `FeaturedReviews` writes its own line. `Stars` takes an optional label for the trip average ("4.6 out of 5 stars", stars rounded).
- `SampleReviews` and its test are removed. The smoke flows need no change: neither checked the sample reviews, and smoke runs without the API, so no reviews show.
- The signed-out link reads "Write a review (sign in first)" for screen readers, as the mockup has it.
- Built in one batch with M5-04 to M5-09: one full test run and one commit (owner, December 10th, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `trips/[slug]/_components/TripHero.test.tsx` | rating link; none without reviews |
| AC-2, AC-3, AC-6, AC-7 | Component (MSW) | `trips/[slug]/_components/TripReviews.test.tsx` | summary, cards, no city, badge; empty; error and Try again |
| AC-4 | Component (MSW) | `TripReviews.test.tsx` | next page added, button busy then gone; 429 |
| AC-5 | Component | `TripReviews.test.tsx` | customer opens dialog with trip; signed out link with next; staff hidden |
| AC-8, AC-9 | Component, page | `_components/FeaturedReviews.test.tsx`, `(public)/page.test.tsx` | two featured; no sample badge; section left out when none or failed |
| AC-10 | Page | `trips/[slug]/page.test.tsx` | `revalidate` stays 60 |

Red (December 10th, 2026): `TripReviews`, `ReviewQuote` and `FeaturedReviews` failed on their missing modules; `TripHero.test.tsx` failed 2 (no rating) and `page.test.tsx` failed 3 (no Reviews section, no reviews call).

Green (December 10th, 2026): the full run passed, 324 test files and 2118 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
