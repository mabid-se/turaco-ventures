# M5-01 Customer dashboard and account frame

Status: implemented
Repo: web
Related spec: API `M5-01-me-quotes`, `M5-02-me-itineraries`, `M5-04-booking-requests-customer` (all built). Web `M2-03` (account layout), `M2-12` (profile), `M5-10` (mockups).
Drafted: December 10th, 2026.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

A signed-in customer opens `/account` and sees their next trip, latest quote and open booking requests at a glance. Every account page gets the account band and tabs, so the M5 pages are one click apart.

## Non-goals

- The pages behind the tabs (M5-02 to M5-07); until each is built its tab is left out.
- No dashboard endpoint and no counts worked out in the browser beyond "In 8 days" (from the trip's dates).
- No notifications (after launch, decision 28).

## Acceptance criteria

AC-1 Account band and tabs
Given a customer on any `/account` page, when it loads, then a navy band shows "My account" and the tabs Overview, My quotes, My trips, My bookings, My payments, My reviews, Profile.
The current tab is marked (`aria-current="page"`); on a phone the row scrolls sideways with the current tab in view.

AC-2 Header account menu
Given a signed-in customer, when they open the header account menu (desktop and phone menu), then it lists the same pages as AC-1. Staff see only Profile and Admin, as today.

AC-3 Staff on customer pages
Given a staff member, when they open `/account` or any customer-only account page, then they go to `/account/profile`, which shows no tabs (the `/me` routes answer 403 to staff).

AC-4 Greeting
Given Amna Siddiqui, when `/account` loads, then the heading reads "Welcome back, Amna" with "Your trips, quotes and bookings in one place."

AC-5 Next trip
Given an upcoming itinerary, when the overview loads, then "Your next trip" shows the soonest one: "In 8 days", title, dates, people and quotation number, with "See the day-by-day plan" (amber) and "Ask on WhatsApp".

AC-6 Latest quote
Given at least one quote, when the overview loads, then "Latest quote" shows the newest: number, status badge, type and travel date, valid until and total, with "All quotes".

AC-7 Waiting for us
Given pending booking requests, when the overview loads, then "Waiting for us" lists them (item, start date, people, Pending) with "We confirm requests on WhatsApp or by phone, usually within a day." and "All bookings".

AC-8 Quick links and contact
Given the overview, then Quick links show Browse trips, Get a quote, My payments and Your profile, and a "Questions about a trip?" card shows WhatsApp and call.

AC-9 New customer
Given no itineraries, quotes or pending requests, when the overview loads, then only "Your first trip starts here" shows with "Browse trips" (amber) and "Get a quote".

AC-10 Loading and error
Given the overview is loading, then skeleton cards show. Given any of the three calls fails, then "We could not load your account" with "Try again" shows.

## UI states

| Part | Shows |
| --- | --- |
| Card hidden | A card with nothing to show is left out (no next trip, no quotes, no pending requests) |
| "In N days" | From today's Pakistan date to the start date: "Tomorrow", "In 8 days"; "Today" on the day |
| Error text | "We could not reach the server. Please try again in a minute." |
| Motion | DESIGN.md: cards fade up in order; none with reduced motion |

## Affected modules

- `src/app/(public)/account/layout.tsx`: the band and tabs; staff redirect for customer-only pages.
- New `src/app/(public)/account/page.tsx` with route-local `_components` (overview cards, welcome).
- `src/app/_components/layout/SiteHeader` (`AccountMenu`, `MobileMenu`): customer links.
- `src/lib/constants.ts`: the account page links and tab list. `src/hooks`: account overview data; MSW handlers.
- Maestro `.maestro/12_account/ac01_overview.yaml`.
- Mockups (approved December 10th, 2026): `m5-01-account-dashboard.html`, account band on `m2-12-profile.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getMe` | none | `name` (first word), `role` |
| `listMyItineraries` | `page` 1, `pageSize` 1 | first row: `trip`, `startDate`, `endDate`, `people`, `quotationNumber` (upcoming first, API M5-02 AC-6) |
| `listMyQuotes` | `page` 1, `pageSize` 1 | `number`, `status`, `type`, `travelStartDate`, `validUntil`, `total` |
| `listMyBookingRequests` | `status` pending, `pageSize` 5 | `item`, `travelStartDate`, `people`, `status` |

## Data and transaction behavior

- Read only. Query keys per list, shared with the M5-02, M5-03 and M5-05 pages so a tab switch reuses the cache.
- A trip whose start date is past is not "next"; then the card is hidden.
- Totals and status (expired included) come from the API.

## Authorization behavior

| Who | `/account` overview and tabs | Header menu |
| --- | --- | --- |
| Customer | own data (the API filters by session) | AC-2 links |
| Staff (any role) | redirect to `/account/profile` (AC-3) | Profile, Admin |
| Signed out | `/login?next=` (M2-03, unchanged) | Sign in |

Pages stay noindex. The API is the real gatekeeper.

## Error behavior

| Case | Shows |
| --- | --- |
| Any call fails or network down | AC-10 error card with "Try again" (refetches all three) |
| 401 | `/login?next=/account`, as M2-05 |
| 403 (a staff session slipped through) | the AC-3 redirect |

## Observability behavior

No new logging. No names, phones or prices in logs or the console; no console errors.

## Assumptions

- Staff redirect (AC-3) as the mockup header says.
- The milestone check "a customer sees only their own data" is proven by the API tests (API M5-01 to M5-07 AC "two customers").

## Implementation notes

- Staff go to Profile through `requireCustomer()` on each customer page, not the layout (a layout does not run again on a client-side move between pages).
- Every `/account` page is now an overlay route, so the header sits over the navy band as both mockups show (`m5-01`, `m2-12`).
- Account links, tabs and quote type names live in the new `src/lib/account.ts`: `constants.ts` reached its 200-line limit. `PROFILE_PAGE_LINK` moved there; `@/lib/auth` re-exports it.
- A shared `QuoteStatusBadge` replaces the public quote page's own status map. The phone uses the same header account menu (the mockup's phone menu has no account links), so `MobileMenu` is unchanged.
- Tabs show built pages only (Overview, Profile). "All quotes", "All bookings" and the plan link open pages that M5-02, M5-05 and M5-03 build.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `account/_components/AccountTabs.test.tsx` | tabs, current page, links |
| AC-1, AC-3 | Component | `account/profile/_components/ProfileView.test.tsx` | tabs for a customer, none for staff |
| AC-1 | Unit | `src/lib/utils.test.ts` | account pages use the overlay header |
| AC-2 | Component | `SiteHeader/AccountMenu.test.tsx` | customer links before Profile; staff unchanged |
| AC-3, AC-4 | Page | `account/page.test.tsx` | greeting in the band; staff to Profile; signed out to sign in |
| AC-4 to AC-8 | Component (MSW) | `account/_components/AccountOverview.test.tsx` | next trip, latest quote, waiting, quick links, empty cards left out |
| AC-9, AC-10 | Component (MSW) | `account/_components/AccountOverview.test.tsx` | welcome; skeleton; error and Try again |
| AC-5 | Unit | `src/lib/utils.test.ts` | countdown: today, tomorrow, in N days, none once started; "1 person", "3 people" |
| AC-6 | Component | `shared/QuoteStatusBadge.test.tsx` | Valid, Accepted, Declined, Expired, Draft |
| AC-1, AC-4 | Maestro | `.maestro/12_account/ac01_overview.yaml` | sign in, overview, Profile tab (written, not run: needs the test API) |

Red (tests before the code, December 10th, 2026): `utils.test.ts` failed 5 (`tripCountdown` and `peopleLabel` not functions; `/account` not an overlay route); `AccountMenu.test.tsx` failed 1 (no "My account" item); `ProfileView.test.tsx` failed 1 (no tabs); `page.test.tsx`, `AccountOverview.test.tsx`, `AccountTabs.test.tsx` and `QuoteStatusBadge.test.tsx` failed on their missing modules.

Green (December 10th, 2026): the slice's files pass (account, layout, utils, q: 104 and 29 tests); full run 294 files, 1905 tests passed; `npm run lint` and `npm run typecheck` clean.
