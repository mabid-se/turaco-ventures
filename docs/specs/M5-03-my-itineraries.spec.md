# M5-03 My trips (itineraries)

Status: implemented
Repo: web
Related spec: API `M5-02-me-itineraries` (built). Web `M1-04` (trip page timeline), `M5-01` (account frame), `M5-10` (mockups).
Drafted: December 10th, 2026. Owner's answer the same day: Q1 A. Notes: `M5-03-my-itineraries-notes.md`.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

A signed-in customer sees each trip they have booked and its day-by-day plan with real dates, so they know where they will be each day.

## Non-goals

- No guide, vehicle or trip run details (M6), no PDF of the plan.
- No editing; changes go through WhatsApp.
- The tab is called "My trips"; the route stays `/account/itineraries` (milestone routes).

## Acceptance criteria

AC-1 Trip cards
Given `/account/itineraries`, when it loads, then each booked trip is a card: cover photo, title, dates ("December 18th to 20th, 2026"), people ("3 people") and quotation number, in the API's order.
Each card has "Open the plan for <trip title>".

AC-2 Upcoming or past
Given today is December 10th, 2026, then a trip starting December 18th shows "In 8 days" and a trip that has ended shows "Travelled"; a trip under way shows "On the trip now".

AC-3 Open the plan
Given a card, when the customer opens its plan, then the plan shows on the same page with `?trip=<quotation id>-<trip slug>` (Q1 A), so a refresh or the back button keeps it.

AC-4 Day by day
Given the plan, then it shows "Day by day", the note "Times are a guide; weather and roads may change them. Your driver confirms each morning." and each day in the `m1-05` timeline style.
Each day: "Day 1, Friday, December 18th, 2026", title, details, timed stops ("7:00 AM Pickup in Islamabad"), meals, "Night in Murree" and "2 hours on the road".

AC-5 Trip facts and help
Given the plan, then a side card shows dates, people, quotation number (a link to `/account/quotes/[id]`) and "See the trip page".
A "Need to change something?" card says "Dates, people or rooms: tell us and we will update your plan." with WhatsApp and call.

AC-6 No start date
Given a trip with no travel start date, then the card shows "Dates to be confirmed" and the plan shows "Day 1", "Day 2" without dates.

AC-7 Empty, loading, error
Given no booked trips, then "No trips yet": "When you accept a quotation for a trip, its day-by-day plan shows up here." with "Browse trips".
Loading shows skeleton cards; a failure shows "We could not load your trips" with "Try again".

AC-8 Unknown plan
Given a plan key in the URL that matches none of the customer's trips, then the list shows with the toast "That trip is not in your account".

## UI states

| Part | Shows |
| --- | --- |
| Badges | "In 8 days" (amber), "Tomorrow", "Today", "On the trip now", "Travelled" (muted); none when undated |
| Back | "All trips" above the plan |
| Motion | DESIGN.md: cards fade up; the plan fades in; timeline days reveal in order; none with reduced motion |

## Affected modules

- New `src/app/(public)/account/itineraries/page.tsx` with route-local `_components` (trip cards, plan).
- The day timeline of `src/app/(public)/trips/[slug]/_components/TripItinerary.tsx` is shared where it fits (dates added), or a small account version beside it.
- `src/hooks`: my itineraries; MSW handlers. `src/lib/constants.ts`: My trips tab live.
- `src/lib/utils.ts`: the "In 8 days" / "Travelled" rule (shared with M5-01 AC-5).
- Mockup (approved December 10th, 2026): `m5-03-my-itineraries.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listMyItineraries` | `page` 1, `pageSize` 50 | `quotationId`, `quotationNumber`, `trip` (`slug`, `title`, `coverImageUrl`), `startDate`, `endDate`, `people`, `days[]` with `stops` |

The list holds every day, so the plan needs no second call. The quotation link uses `quotationId`.

## Data and transaction behavior

- Read only; query key shared with the M5-01 overview. The plan key lives in the URL.
- Dates are calendar dates (`formatCalendarDate`); times through the existing clock-time format.
- Order comes from the API (upcoming, past, undated).

## Authorization behavior

Customers only, own trips (API M5-02 AC-2). Staff are sent to Profile (M5-01 AC-3). Signed out: `/login?next=`. Noindex.

## Error behavior

| Case | Shows |
| --- | --- |
| List fails or network down | AC-7 error with "Try again" |
| Unknown plan key | AC-8 |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging; no console errors.

## Assumptions

- At most 50 booked trips per customer, so one call is enough; more would page like M5-02.
- A trip archived later still shows (API M5-02); its "See the trip page" link then reaches the trip's not-found page.

## Decisions (owner, December 10th, 2026)

- Q1 A: the plan opens on the same page with `?trip=<quotation id>-<trip slug>` in the URL (AC-3).

## Implementation notes

- The plan uses a small account timeline (`TripPlan`) beside the trip page's, not a shared one. The days differ in data (dated, no stop ids) and in wording: "2 hours on the road" here, "of travel" on the trip page.
- The band follows the view: "My trips" over the cards, and the trip title with "All trips" over a plan. The client renders it, because the plan comes from the client query.
- An unknown key shows the toast and replaces the URL with `/account/itineraries`, so a refresh doesn't toast again.
- A trip with a start date and no end counts its start day as its last for the badge. The My trips tab and menu item are live.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-3, AC-6 to AC-8 | Component (MSW) | `account/itineraries/_components/MyTrips.test.tsx` | cards in order, badges, undated; plan from the key with its band; unknown key toast; empty, loading, error |
| AC-2 | Unit | `src/lib/utils.test.ts` | `tripBadge`: in N days, tomorrow, today, on the trip now, travelled, none undated |
| AC-3 | Page (MSW) | `account/itineraries/page.test.tsx` | plan from `?trip=`, My trips tab current; staff to Profile |
| AC-4 to AC-6 | Component | `account/itineraries/_components/TripPlan.test.tsx` | dated days, stops, meals, night, road time; undated days; facts and help |
| AC-1 | Component | `AccountTabs.test.tsx`, `SiteHeader/AccountMenu.test.tsx` | My trips tab and menu item |

Red (December 10th, 2026): `utils.test.ts` failed 9 (`tripBadge` not a function); the three new test files failed on their missing modules; `AccountTabs.test.tsx` and `AccountMenu.test.tsx` failed 1 each (no My trips).

Green (December 10th, 2026): the slice's files pass (12 tests in `account/itineraries`, 134 across the account, utils and menu); full run 301 files, 1956 tests passed; `npm run lint` and `npm run typecheck` clean.
