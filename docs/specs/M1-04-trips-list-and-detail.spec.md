# M1-04 Trips list and detail

Status: implemented
Repo: web
Related spec: API `M1-02-public-trips` and `M1-08-public-listing-and-quote-parity` (both done; `GET /api/v1/public/trips`, `GET /api/v1/public/trips/{slug}`). Builds on web M0-02 (format helpers), M0-03 (API client), M0-04 (layout shells), M0-05 (shared components), M0-16 (requirements alignment), M1-01 (server loaders, `TripCard`, `RemotePhoto`, `RetryErrorState`), M1-02 (`Breadcrumb`) and M1-03 (`PhotoViewer`, the photo gallery, `loadAllPages`, the list filter pattern, the not-found and error bands), and on the approved mockups `m1-04-trips-list.html` and `m1-05-trip-detail.html` (M0-11).
Drafted: November 13th, 2026. Owner answers: November 13th, 2026 (Q1 to Q6, Day 0 and the departure cities; see Decisions).
Approved: November 13th, 2026 (owner in chat). Questions and answers: `docs/specs/M1-04-trips-list-and-detail-notes.md`.
Implemented: December 16th, 2026 (owner in chat; the visual check passed November 15th, 2026, the `tr01` scroll fix landed in `eb9a71e`, and the flows pass in CI).

## Goal

Build `/trips` and `/trips/[slug]` from the approved mockups. The list lets a visitor find a trip by who is travelling and by fixed or flexible dates, with fixed departures first; the detail page shows the photos, the overview and highlights, the day-by-day itinerary timeline with timed stops, meals, the night's stay and travel time, what is and is not included, the price and the upcoming departures, and leads to a quote request (with the trip and the chosen date filled in) or WhatsApp.

## Non-goals

- No `/request-quote` form: the quote links carry `need`, `trip`, `departure` and `category` for M1-06 to read (departure prefill rule, M1 milestone note of November 8th, 2026).
- No Open Graph image, sitemap, robots or trip JSON-LD (M1-07). This slice sets the title, description and canonical URL only.
- No analytics events, no API change, no change to `docs/design/mockups` (where the app differs, the mockups stay as they are).
- The mockups' "Mockup only" state switches are not built. Dropped by M0-16: the "Group trip / Private trip" fact in the band, and departure notes such as "Last of 2026" and "first trip of the 2027 season".
- No page-number controls on the list: it uses infinite scroll with a "Show more trips" button (Decision Q1).
- No API change in this slice. Not built until the API adds them: the price sort and the chip counts when the API filters (100 trips or more, Decision Q1), and more than one departure city per trip (Decision Q7, a TODO in the API repo's `docs/reference/open-items.md`).
- No booking, seat holding or payment: "Choose this date" only opens the quote form with that date.
- The destination detail page, the landing page and the hotel card are not changed, except that they pick up the moved photo gallery and message band (Affected modules) and the trip card's optional category chips (AC-2), with no visible change on those pages.

## Acceptance criteria

AC-1 (List page header and metadata)
Given `/trips`,
When it renders,
Then it shows the photo band of `m1-04` under the overlay header (breadcrumb Home / Trips, eyebrow "Pack your bags", h1 "Trips across Pakistan", the intro line "Weekly group departures from Lahore and Islamabad, and trips planned around your own dates. Prices are per person in PKR."), then the raised "Find your trip" filter card and the results section (h2 "Trips"). The page exports the mockup's title "Group and custom trips in Pakistan | Turaco Ventures", its meta description (with "from Lahore and Islamabad" in place of "from Islamabad") and the canonical URL `/trips`, and is indexable. `/trips` is in `OVERLAY_HEADER_ROUTES`.

AC-2 (Trip cards)
Given the API returns published trips,
When the list renders,
Then each trip is shown on the shared `TripCard` (photo, the schedule or "Flexible dates" badge, the "PKR 16,500 / person" or "Price on request" tag, the place line, the title linking to `/trips/<slug>` over the whole card, the Days / From / Best facts and one footer line: the saving, the next departure or the card note), in the chosen order (AC-3). On this page the card also shows the trip's categories as chips (a list named "Suits", for example "Friends and solo", "Families", "Visitors from abroad", names from `TRIP_CATEGORY_ITEMS`), through a new optional `showCategories` prop; the landing page and the destination page keep the card as it is (their mockups show no chips). The last item of the grid is the "Custom trip" tile of the mockup (photo, "Custom trip", "Not seeing your plan? Your dates, your budget, your route. Tell us where you want to go and we plan the rest.", "Plan my trip"), a link to `/request-quote?need=trip&category=custom`, shown with every filter that matches at least one trip.

AC-3 (Filters, sort, URL and the two list modes)
Given the trips list,
When the visitor presses a "Who is travelling" chip, a "Dates" option or picks a "Sort by" option,
Then the list follows one of two modes, picked from the API's `meta.total` on each server render (Decision Q1):
- Fewer than 100 trips ("page mode"): every page of the list is loaded on the server, and the cards are filtered and sorted at once on the page, without a new API call.
- 100 trips or more ("API mode"): each filter or sort change asks the API again (`category`, `type`, `sort=next_departure` for "Next departure", no `sort` for "Popularity"), one page of 20 at a time. The API has no price sort and no counts, so "Price: low to high" and the chip counts are not shown in this mode (a `sort=price` URL falls back to "Next departure").

In both modes:
- "Who is travelling": "All" plus the six trip categories; in page mode each has its count from the whole list (for example "Families 5"), a trip with several categories counts under each and shows under each, and a category with no trips still shows with "0". The "Custom trip" chip is a link to `/request-quote?need=trip&category=custom`, not a filter, as the landing tile is (Decision Q3).
- "Dates": "All", "Fixed dates" (trips of type `scheduled` and `both`) and "Flexible dates" (`flexible` and `both`), as a segmented control, so a `both` trip shows under both (API M1-08 AC-3).
- "Sort by" (Decision Q2, a shadcn Select with its label): "Next departure" (the default: trips with an upcoming departure first, earliest first, then the rest in the API's order), "Price: low to high" (`startingPrice`; "Price on request" trips last) and "Popularity" (the API's order, which staff set); ties keep the API's order. It replaces the mockup's line "Fixed departures first, by next date."
- The pressed chip and option have `aria-pressed="true"`; "Clear filters" resets all three. On phones the chips sit in a panel behind a "Filters" button (`aria-expanded`, `aria-controls`) with a dot and the screen-reader text "(active)" while any filter is set; from `lg` the panel is always open and the button is hidden.
- The filters live in the URL (`/trips?category=families&type=scheduled&sort=price`, API enum values; `sort` is `price` or `popularity` and left out for Next departure), written with `window.history.replaceState` as in M1-03, so a shared link and the landing page's audience tiles (`/trips?category=students`) open with the filter set. An unknown `category`, `type` or `sort` value is treated as the default.
- Infinite scroll: the grid shows 12 cards first (page mode: from the loaded list; API mode: the first page), and the next 12 (page mode) or the next API page (API mode, while `page × pageSize < total`) are added when the visitor scrolls near the end of the grid (`IntersectionObserver`). A "Show more trips" button under the grid does the same for keyboard and screen-reader users and when the observer is not available; it is hidden once every trip is shown. The custom trip tile comes after the last trip, once every trip is shown. Changing a filter or the sort starts again at the top of the list.
- A polite status line tells screen readers how many trips match ("5 trips", from the filtered list in page mode and from `meta.total` in API mode).

AC-4 (List states)
Given the list page,
When the data is loading, empty, unmatched or failed,
Then:
- Loading (the first, uncached visit): the results area shows three card skeletons with `aria-busy="true"` and the status text "Loading trips"; the header shows at once.
- No match for the filters: the `EmptyState` "No trips match these filters" with "Try flexible dates or another kind of trip. We can also plan a private trip on the dates you want.", "Clear filters" (resets the filters and moves focus to the "All" category chip) and "Plan a custom trip" (`/request-quote?need=trip&category=custom`); the custom trip tile is hidden.
- Nothing published: the `EmptyState` "No trips listed right now" with "New departures are added every week. Tell us where you want to go and we will plan a trip for your group." and "Request a custom trip" (`/request-quote?need=trip&category=custom`); the filter card is hidden.
- The API fails or cannot be reached: the alert "We could not load trips" with "Check your connection and try again. You can also message us on WhatsApp for this week's departures." and "Try again" (reloads the server data); the filter card is hidden.
- API mode only: after a filter change, the grid shows the card skeletons with `aria-busy="true"` until the first page arrives, and the same alert (with the filter card still shown) when it fails; while the next page loads, the "Show more trips" button is busy ("Loading more trips"), and when it fails a short line "We could not load more trips" with "Try again" appears under the cards already shown.

AC-5 (Detail band and photos)
Given `/trips/<slug>` for a published trip,
When it renders,
Then it shows the navy band of `m1-05` (contour lines, no photo) under the overlay header: the breadcrumb Home / Trips / <title>; the chips list "Trip type and who it suits" with the schedule chip (calendar icon and the `scheduleLabel`, for example "Every Thursday", or "Flexible dates" for a `flexible` trip; no chip for a `both` trip without a label) and one chip per category; the h1 title; and the facts: the first destination as "<name>, <full region name>" (for example "Naran & Kaghan Valley, Khyber Pakhtunkhwa") linking to `/destinations/<slug>` (left out when the trip has no destination), the duration ("3 days, 2 nights", `formatDuration`) and "Departs from <startCity>". The "Photos" section reuses the destination page's gallery and photo viewer (moved to shared, see Affected modules): the photos in the API's order, one large tile and two (phone) or three (from `sm`) more, "+<rest> Show all photos" on the last visible tile, each tile a button named "Open photo <n> of <total>: <caption or title>", the full-screen viewer named "Photos of <title>"; the section is hidden without photos.

AC-6 (Overview and itinerary timeline)
Given the trip detail,
When it renders,
Then the main column shows:
- "Overview" with the h2 "About this trip", the description split into paragraphs at blank lines (plain text, M1 note) and the highlights as a two-column check list (hidden when empty).
- "Itinerary" with the h2 "Day by day": an ordered timeline (a vertical line through numbered circles), one item per itinerary day in the API's order, every day open. Each day shows the eyebrow "Day <n>" with its weekday (Decision Q4): "Day 0, Thursday night", "Day 1, Friday", worked out from the departure date (a day falls on the departure date plus its day number, minus one when the trip has no Day 0), and shown only when every upcoming departure starts on the same weekday; a flexible trip, a trip with no departures or one whose departures start on different weekdays shows "Day <n>" only. Day 0 (the overnight drive, for example from Lahore at 9 to 10 pm) is listed first when the API sends a day with `dayNumber` 0. Then the h3 title, the details split into paragraphs, the timed stops in a card (each stop's `time` as "7:00 AM" through a new `formatClockTime` helper, then its label; the card is hidden without stops) and a line with the meals ("Breakfast", "Breakfast and dinner", "Breakfast, lunch and dinner"), "Night in <overnightPlace>" and the travel time ("6-8 hours of travel"), each only when it has a value. The section is hidden when the trip has no itinerary days.

AC-7 (Inclusions and departures)
Given the trip detail,
When it renders,
Then:
- "What you pay for" / "Included and not included" shows two cards, "Included" (check icons) and "Not included" (cross icons), from `inclusions` by `kind`, in the API's order; a card is hidden when its list is empty and the section is hidden when both are.
- "Dates" / "Upcoming departures" shows for trips of type `scheduled` and `both` (hidden for `flexible`): one row per departure in the API's order (future bookable departures, earliest first) with the date range "October 29th, 2026 to November 1st, 2026" and the weekdays "Thursday night to Sunday" (Decision Day 0: the departure date is the day the bus leaves; with a Day 0 the end date is the start date plus `durationDays`, without one it is the start date plus `durationDays` minus one; a one-day trip shows one date and one weekday, "Saturday"; all through the calendar date helpers in `lib/format`, never shifted by the timezone) and "Choose this date" (its accessible name ends with ": October 29th, 2026"), a link to `/request-quote?need=trip&trip=<slug>&departure=<startDate>`. Each row also shows (Decision Q5) "<n> seats left" when five or fewer seats are free (`seatsTotal` minus `seatsTaken`, display only), and its own price (`MoneyText` of `departurePrice`, "per person") when it is set and differs from the trip's `startingPrice`. A full departure (no free seats) shows the badge "Full" and "Ask on WhatsApp" (`WHATSAPP_LINK`) in place of "Choose this date". With no departures it shows the `EmptyState` "No dates announced yet" with "New season dates come out every spring. Request a quote and we will tell you the next departure, or plan a private trip on your own dates." and "Request a quote" (`/request-quote?need=trip&trip=<slug>`). The departures come with the trip, so they have no loading or error state of their own (the page's `loading.tsx` and error page cover them).

AC-8 (Price card and destinations)
Given the trip detail,
When it renders,
Then the aside "Price and booking" (sticky beside the content from `lg`) shows:
- with a price: "Per person, from <startCity>" and `MoneyText` of `startingPrice` (no saving line: the trip detail sends no `savings`, see Implementation notes); without a price: "Price on request" and "The price depends on your group size and dates. We send it with your quote.";
- the facts Duration ("3 days, 2 nights"), Departs (start city) and Next departure (the first departure's date, `formatCalendarDate`; left out when there is none);
- "Request a quote" (`/request-quote?need=trip&trip=<slug>`), "WhatsApp +92 305 3554532" (`WHATSAPP_LINK`) and "No payment now. We reply on WhatsApp or by phone.";
- one link card per trip destination, in the API's order: the eyebrow "Destination", the name and "Best season, tips and hotels", linking to `/destinations/<slug>`. The trip detail's destinations carry no photo, so the card shows a map-pin icon in place of the mockup's photo (Decision Q6).

AC-9 (Detail call to action, metadata, 404 and failure)
Given `/trips/<slug>`,
When it renders,
Then the page ends with the call to action "Bringing a group of 10 or more?" with "Schools, offices and big families can have this trip as a private departure on their own dates.", "Request a quote" (`/request-quote?need=trip&trip=<slug>`) and "Ask on WhatsApp". It exports the title "<title> | Turaco Ventures", a description built from the trip ("A 3-day trip from Lahore, every Thursday. Day-by-day plan, what is included and the next departures. From PKR 16,500 per person.", leaving out the schedule or the price when the trip has none) and the canonical URL `/trips/<slug>`; trip detail routes use the overlay header. When the API answers 404, the route's not-found page shows "We could not find this trip" with "All trips" (`/trips`) and WhatsApp, with HTTP status 404 and `noindex`. When the API fails otherwise, the error is thrown, so a cached page stays in place (as M1-03); with no cached page, the route's error page shows "We could not load this trip" with "Try again" and WhatsApp.

AC-10 (Visual match, E2E and repo checks)
Given `npm run dev` with the local API and its starter content,
When `/trips` and one trip page are screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`),
Then both match their mockups (with the differences under Non-goals and Assumptions), with no sideways scroll and no console errors or hydration warnings. The Maestro smoke flow `.maestro/05_trips/tr01_trips_smoke.yaml` (the h1, then either a trip card or "We could not load trips") passes locally and in CI (which has no API). `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, and no hand-written file is over 200 lines.

## Affected modules

- Routes, new:
  - `src/app/(public)/trips/page.tsx` (metadata, `revalidate = 300`, header band, `Suspense` around the results).
  - `src/app/(public)/trips/[slug]/page.tsx` (`generateMetadata`, `generateStaticParams` returning `[]`, `revalidate = 300`, sections in order), `loading.tsx`, `not-found.tsx`, `error.tsx` (client).
- Route components, new:
  - `src/app/(public)/trips/_components/`: `TripsHeader.tsx`, `TripResults.tsx` (server: loads, picks the state), `TripFilter.tsx` (client: state, filtered and sorted grid, no-match state), `TripFilterCard.tsx` (the chips, the dates control, "Sort by", the phone panel), `CustomTripTile.tsx`, `TripsSkeleton.tsx`.
  - `src/app/(public)/trips/[slug]/_components/`: `TripHero.tsx`, `TripOverview.tsx`, `TripItinerary.tsx`, `TripInclusions.tsx`, `TripDepartures.tsx`, `PriceCard.tsx` (with the destination link cards), `TripCta.tsx`.
- Hooks, new: `src/hooks/use-trip-filter.ts` (filter and sort state, URL read and write), like `use-destination-filter.ts`; `src/hooks/use-trip-pages.ts` (API mode: TanStack Query `useInfiniteQuery` on `listPublicTrips` with the filter in the query key, the server's first page as its initial data for the default view); `src/hooks/use-infinite-scroll.ts` (an `IntersectionObserver` on a sentinel element that calls "show more"; used by both modes).
- Moved to shared, because a second route now uses them (no visible change on the destination page; its tests move with them):
  - `src/app/(public)/destinations/[slug]/_components/PhotoGallery.tsx` to `src/app/_components/shared/PhotoGallery.tsx`, typed on `{ url, caption }` images and a name, not on the destination.
  - `src/app/(public)/destinations/[slug]/_components/DestinationMessage.tsx` to `src/app/(public)/_components/MessageBand.tsx` (the navy band of the not-found and error pages).
- Shared, changed: `src/app/_components/shared/TripCard.tsx` (optional `showCategories`).
- Reused without change: `PhotoViewer`, `RemotePhoto`, `Breadcrumb`, `EmptyState`, `ErrorState`, `MoneyText`, `RetryErrorState`, `src/app/_components/ui/` (`badge`, `button`, `skeleton`, `select`).
- Layout: none beyond the constants below (the header's route check reads them).
- Loaders: `src/lib/api/public.ts` gains `getTrips()` (reads page 1 with `pageSize=50` in the API's default order; under 100 trips it reads the remaining pages and returns `{ mode: 'page', trips }`, otherwise it reads the first page of 20 by next departure and returns `{ mode: 'api', firstPage }`; null on failure) and `getTrip(slug)` (`cache()`, shared by `generateMetadata` and the page; null on 404, throws otherwise).
- `src/lib/constants.ts`: `/trips` in `OVERLAY_HEADER_ROUTES`, `/trips/` in `OVERLAY_HEADER_PREFIXES`, `TRIP_SORT_OPTIONS`, `TRIP_DATE_OPTIONS`, `TRIP_CATEGORY_NAMES` if the item list does not already serve, `MEAL_NAMES`, `TRIPS_API_MODE_FROM = 100`, `TRIPS_SHOWN_PER_STEP = 12`, `TRIPS_API_PAGE_SIZE = 20`.
- `src/lib/utils.ts`: `matchesTripFilter(trip, filter)`, `countTripCategories(trips)`, `sortTrips(trips, sort)`, `parseTripFilter(params)`, `formatMeals(meals)`, `buildTripDescription(trip)`, `departureSpan(startDate, durationDays, hasDayZero)` (end date and weekdays), `dayWeekdays(days, departures)` (the weekday per day, or none). `utils.ts` is at 180 lines, so the trip helpers may go in a new `src/lib/trips.ts` if it nears the limit.
- `src/lib/format/`: `formatClockTime('07:00')` ("7:00 AM"), and calendar helpers for the departure rows (`addCalendarDays`, `formatCalendarWeekday`) beside `formatCalendarDate`, so dates stay in `lib/format`.
- `src/test/handlers/` (MSW): the trips list (several pages), the trip detail (200 and 404) and failures; fixtures in `src/test/handlers/trips.ts`.
- `.maestro/05_trips/tr01_trips_smoke.yaml`, `.maestro/config.yaml`.
- `docs/PROGRESS.md`; `docs/design/DESIGN.md` (rows for the timeline and the segmented control if missing, and any new token or utility).
- Mockups (reference only): `docs/design/mockups/m1-04-trips-list.html`, `docs/design/mockups/m1-05-trip-detail.html`.

## API contract

Generated client operations (already in `openapi/openapi.json`; the trip paths and schemas match the API repo's current `openapi.json`, checked November 13th, 2026, so no regeneration is needed). No hand-written types or URLs.

| Operation | Request | Response used |
| --- | --- | --- |
| `listPublicTrips` `GET /api/v1/public/trips` | Server: `page`, `pageSize=50` (the maximum), no filter or sort. API mode (100 trips or more), from the browser: `category`, `type`, `sort=next_departure` or none, `page`, `pageSize=20` | 200 `PublicTripListResponseDto`: `data[]` (`PublicTripListItemDto`: `id`, `title`, `slug`, `categories[]`, `type`, `durationDays`, `startCity`, `scheduleLabel`, `highlights`, `coverImageUrl`, `defaultPrice`, `startingPrice`, `primaryDestination`, `bestSeason`, `nextDeparture` (`startDate`, `price`), `savings`, `cardNote`), `meta` (`page`, `pageSize`, `total`); 400 |
| `getPublicTripBySlug` `GET /api/v1/public/trips/{slug}` | `slug` | 200 `PublicTripDetailResponseDto.data`: `title`, `slug`, `description`, `categories[]`, `type`, `durationDays`, `startCity`, `scheduleLabel`, `highlights[]`, `bestSeason`, `defaultPrice`, `startingPrice`, `destinations[]` (`id`, `name`, `slug`, `region`, `summary`), `images[]` (`url`, `sortOrder`, `caption`), `itineraryDays[]` (`dayNumber`, `title`, `details`, `meals[]`, `overnightPlace`, `travelTime`, `stops[]` (`time` `HH:mm` Pakistan time, `label`)), `inclusions[]` (`text`, `kind` `included` or `excluded`), `departures[]` (future and bookable only, earliest first: `startDate`, `seatsTotal`, `seatsTaken`, `status`, `departurePrice`); 404 |

- The API's default list order is staff order (`sortOrder`, then title). The web's "Next departure" order (earliest `nextDeparture.startDate` first, the rest in the API's order) gives the same result as the API's `sort=next_departure` (API M1-08 AC-4), so in page mode one load serves every sort.
- Pagination (checked in `src/types/schemas.ts`, November 13th, 2026): the list takes `page` (from 1, default 1) and `pageSize` (1 to 50, default 20) and answers `meta` with `page`, `pageSize` and `total`. There is no `next` field: a next page exists while `page × pageSize < total`.
- In API mode the browser calls the API directly through the generated client (`NEXT_PUBLIC_API_URL`), as the contact form already does.
- Prices come from the API as it sends them (`startingPrice`, `savings`, `departurePrice`); the web compares them for sorting and display only and never saves them.
- The API returns only published trips and only future bookable departures; the web filters nothing out.

## Data and transaction behavior

- Server-side fetching in server components with a five-minute revalidation (`revalidate = 300`), as in M1-01 and M1-03: visitors get a prerendered page and never wait for the API to wake up. The detail page and the list in page mode use no client fetching.
- List, page mode (fewer than 100 trips, Decision Q1): `getTrips()` reads page 1 with `pageSize=50` and the next page if needed (at most two calls); the whole list goes to the client filter, which also counts the chips (M0-16). Infinite scroll only reveals more of the loaded list.
- List, API mode (100 trips or more): the server renders the first page of 20 by next departure; after that, TanStack Query (`useInfiniteQuery`, query key `['public-trips', { category, type, sort }]`, `getNextPageParam` from `meta`) loads each filter's pages from the browser. The mode is picked again on every five-minute refresh, so the page switches by itself when the catalog passes 100 trips. Nothing is saved.
- Detail: `generateStaticParams` returns `[]`, so each trip page is rendered on its first visit, then cached and refreshed every five minutes; the build needs no API (CI has none). `getTrip(slug)` is wrapped in `cache()` so `generateMetadata` and the page make one call. 404 calls `notFound()`; any other failure is thrown, so Next keeps serving the last good page when a refresh fails (AC-9).
- Display values worked out on the web, never saved: the departure end date and weekdays (calendar dates, never shifted by the timezone), the stop times, the meals line and the metadata description.
- URL state: `category`, `type` and `sort` on `/trips`, written with `window.history.replaceState` (no history entry per press, no server round trip; `useSearchParams` stays in step). The filter reads the URL inside `Suspense` whose fallback is the same filter with no URL values, so the prerendered HTML holds every card (as M1-03). The phone panel's open state, the gallery and the viewer are client state only.
- No mutations and no forms, so no double-submit concerns. The quote links carry the trip slug and the departure date; M1-06 resolves them to `tripId` and `departureId`.
- Links use the API's values (`category=friends_and_solo`, `type=scheduled`) and slugs, no mapping (M1 milestone note).

## Authorization behavior

Not applicable: two public, indexed routes. Guests and signed-in visitors see the same content; the endpoints are public and need no session.

## Error behavior

- List: loading, no-match, empty and error states as in AC-4. Detail: the page's loading skeleton (`loading.tsx`: band, gallery and section skeletons), the departures' empty state (AC-7), 404 and failure as in AC-9.
- The states use the web's own visitor-friendly wording from the mockups, not the API's message. Network failure, 5xx and 429 from these GET endpoints all count as a failure.
- A photo that is null or on a host outside `IMAGE_HOSTS` shows the neutral block (M1-01), never a broken image.
- Optional data that is missing hides its piece instead of showing an empty frame (photos, highlights, itinerary, stops, meals, night, travel time, inclusions, next departure, destination link, chips).
- A stop time that is not `HH:mm` is shown as the API sent it (the helper never throws or prints "Invalid Date").
- 401, 403 and 409: not applicable.

## Observability behavior

- No analytics events in this slice.
- Server-side failures are logged once with the operation name and status (no personal data; these endpoints return none).
- No console errors or hydration warnings on either route (AC-10).

## Mockup reference

- `docs/design/mockups/m1-04-trips-list.html`: photo band, the "Find your trip" card (category chips with counts, the dates segmented control, the phone "Filters" panel, "Clear filters"), trip cards with category chips, the custom trip tile, the no-match, loading, empty and error states.
- `docs/design/mockups/m1-05-trip-detail.html`: the navy band with chips and facts, the photo gallery and viewer, overview with highlights, the itinerary timeline, inclusions, upcoming departures with their empty state, the sticky price card with the destination link, the call to action.
- `docs/design/DESIGN.md`: cards, badges, chips, tabs as a segmented control, skeleton, empty state, alert and button variants (`inverse`, `outline-inverse`, `whatsapp`).

## Dependencies

None new. The dialog, carousel and select primitives already exist; date helpers use `date-fns` and `@date-fns/tz`, already installed.

## Assumptions

- The intro line and the list's meta description say "from Lahore and Islamabad", not the mockup's "from Islamabad", because most trips leave Lahore and pick up in Islamabad (owner, November 13th, 2026).
- The band and the price card show the trip's one `startCity` ("Departs from Lahore") until the API holds several departure cities (Decision Q7).
- The duration text ("3 days, 2 nights") comes from `durationDays`, which does not count Day 0; Day 0 shows only in the itinerary and in the departure row's "Thursday night".
- The overview heading is "About this trip": the mockup's "Three days in Kaghan Valley" has no API field. The band's facts show the first destination only; every destination gets its link card in the aside.
- Stop times follow the standard time format "7:00 AM" (STANDARDS 13.4), not the mockup's lower case "7:00 am".
- The departure range uses the mockup's "October 29th, 2026 to October 31st, 2026" wording, not the "May 12th, 2026 - May 17th, 2026" range format that STANDARDS 13.4 lists as an assumption.
- A night line reads "Night in <place>" for every day with an `overnightPlace`, the last day included (the starter content puts the start city there); the mockup's "Home" has no API field.
- Meals read as one phrase in the API's order: "Breakfast", "Breakfast and dinner", "Breakfast, lunch and dinner". The travel time is shown as the API sends it, followed by "of travel" ("6-8 hours of travel").
- The price card shows no saving line, as in the mockup: the trip detail has no `savings` field, and the web does not work one out (corrected during implementation).
- Category chip counts are counted from the whole list, whatever the dates filter, as in M1-03; a category with no trips still shows with "0", so the six landing tiles always find their chip.
- New copy where the mockup has no case: "We could not find this trip", "We could not load this trip" and the lines under them (the owner may change the wording).

## Decisions (owner, November 13th, 2026)

- Q1 Filtering and paging: under 100 trips the list is loaded once and filtered and sorted on the page; at 100 or more every filter and sort change calls the API. Both modes use infinite scroll (AC-3, AC-4, Data and transaction behavior). The API pages its lists (`meta.page`, `pageSize`, `total`; no `next`), checked in `src/types/schemas.ts`.
- Q4 Weekday on each day: shown, for example "Day 0, Thursday night" and "Day 1, Friday", worked out from the departure dates (AC-6).
- Day 0: the overnight drive from Lahore (leaves 9 to 10 pm), not counted in `durationDays`. The departure date is the day the bus leaves. The owner's weekly pattern: 1-day trips leave on Saturday (no Day 0); 2-day trips on Friday night (days Saturday and Sunday); 3-day trips on Thursday night (Friday to Sunday); 4- to 7-day trips on Friday night (from Saturday). The web does not hard-code this pattern; it works the weekdays out from each departure date (AC-6, AC-7).
- Q7 Departure cities: a trip leaving Lahore for the north passes Islamabad and picks up there, so a trip should hold several departure cities. Recorded as a TODO in the API repo (`docs/reference/open-items.md`); this slice shows the one `startCity`.

- Q2 Sorting: a "Sort by" control with "Next departure" (default), "Price: low to high" and "Popularity" (recommended option; AC-3).
- Q3 The "Custom trip" chip: a link to the quote form with "Custom trip" filled in, not a filter (recommended option; AC-3).
- Q5 Departure rows: "<n> seats left" at five or fewer free seats, "Full" with "Ask on WhatsApp" in place of "Choose this date", and the row's own price when it differs from the trip price (option a; AC-7).
- Q6 The destination card in the price aside: a map-pin icon in place of the photo, which the trip detail does not send (recommended option; AC-8). A later API slice may add the photo.

## Open questions

None. All answered on November 13th, 2026 (see Decisions).

## Implementation notes (November 13th, 2026)

- Corrected during implementation (spec text above updated): the price card has no "Save PKR 500" line. `PublicTripDetailDto` has `defaultPrice` and `startingPrice` but no `savings` (only the list item has it), and the web does not calculate a saving itself; the mockup's price card shows none either.
- Files as built, where they differ from the plan above:
  - `src/app/(public)/trips/_components/`: `TripPages.tsx` holds the two modes (`PageModeTrips`, `ApiModeTrips`) and the no-match state; `TripGrid.tsx` the cards, the custom tile, the sentinel, "Show more trips" and "We could not load more trips"; `TripsSkeleton.tsx` also exports the results section, the grid classes and `TripSkeletonCards` (the API mode's first-page state). Page mode is keyed by the filter, so a new filter starts again at 12 cards.
  - The trip helpers are in `src/lib/trips.ts` (`utils.ts` was at its size limit); `compareNullsLast` in `utils.ts` is now exported for them. No `MEAL_NAMES` or `TRIP_CATEGORY_NAMES` constants: `formatMeals` and `tripCategoryName` cover them.
  - `src/lib/format/formatCalendarDate.ts` gains `addCalendarDays` and `formatCalendarWeekday` (sharing one parser); `src/lib/format/formatClockTime.ts` is new.
  - Test fixtures in `src/test/handlers/trips.ts` (the five-trip list, the Naran trip with a Day 0 from Lahore, a paged catalog handler); the trip detail handler (404 for any other slug) joins the default handlers.
  - The hooks `use-trip-filter`, `use-trip-pages` and `use-infinite-scroll` are tested through `TripFilter.test.tsx`, and the custom tile and the call to action through `TripFilter.test.tsx` and `[slug]/page.test.tsx`, instead of files of their own.
- Older tests changed with the spec: the header tests used `/trips` as their route without an overlay; they now use `/status`, and `isOverlayRoute('/trips')` is true.
- Next's `Link` uses `IntersectionObserver.unobserve`, so the test stub of the observer has every method.
- The local API (running on port 4000) has destinations but no published trips, so the list shows "No trips listed right now" there, and no trip page could be opened against real data. Port 3100 was taken by another process, so the local Maestro run used port 3200.

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL), unit | `src/app/(public)/trips/page.test.tsx`, `_components/TripsHeader.test.tsx`, `src/app/_components/layout/SiteHeader/*.test.tsx` | `shows the band with breadcrumb, eyebrow, h1 and intro`, `exports the title, description and canonical URL`, `uses the overlay header on /trips` |
| AC-2 | Component (RTL) | `src/app/_components/shared/TripCard.test.tsx`, `_components/CustomTripTile.test.tsx`, `_components/TripFilter.test.tsx` | `shows the category chips only with showCategories`, `links the custom trip tile to the quote form`, `ends the grid with the custom trip tile` |
| AC-3 | Component (RTL), unit | `_components/TripFilter.test.tsx`, `src/hooks/use-trip-filter.test.ts`, `src/lib/utils.test.ts` | `filters by category and counts each category from the whole list`, `shows a both trip under fixed and flexible dates`, `sorts by next departure, price and popularity`, `picks page mode under 100 trips and API mode from 100`, `API mode: calls the API on each filter change and hides the price sort and counts`, `reveals 12 more cards on scroll and with Show more trips`, `API mode: loads the next page while page × pageSize < total`, `writes category, type and sort to the URL`, `opens with the filter from the URL`, `treats unknown values as the defaults`, `opens and closes the phone panel and marks it active`, `announces the number shown`, `matchesTripFilter`, `countTripCategories`, `sortTrips: undated and unpriced last, ties in API order` |
| AC-4 | Component (RTL + MSW), unit | `_components/TripResults.test.tsx`, `TripFilter.test.tsx`, `TripsSkeleton.test.tsx`, `src/lib/api/public.test.ts` | `shows three skeleton cards while loading`, `shows no match with Clear filters and hides the custom tile`, `shows the empty state and hides the filter`, `shows the error with Try again and hides the filter`, `getTrips loads every page under 100 and the first page from 100`, `API mode: skeletons on a filter change, busy Show more, Could not load more with Try again` |
| AC-5 | Component (RTL) | `[slug]/_components/TripHero.test.tsx`, `src/app/_components/shared/PhotoGallery.test.tsx` | `shows the breadcrumb, chips, h1 and facts`, `shows Flexible dates or no chip by type`, `links the first destination`, `names each tile and opens the viewer` (moved test still passes) |
| AC-6 | Component (RTL), unit | `[slug]/_components/TripOverview.test.tsx`, `TripItinerary.test.tsx`, `src/lib/format/formatClockTime.test.ts`, `src/lib/utils.test.ts` | `splits the description and lists the highlights`, `shows every day with its stops, meals, night and travel time`, `hides empty stops and meta`, `hides the itinerary without days`, `shows Day 0 first with its weekday and night`, `shows weekdays only when every departure starts on the same weekday`, `no weekdays for flexible trips`, `dayWeekdays for the 1, 2, 3 and 5-day patterns`, `formatClockTime: midnight, noon, morning, evening, a bad value`, `formatMeals: one, two and three meals` |
| AC-7 | Component (RTL), unit | `[slug]/_components/TripInclusions.test.tsx`, `TripDepartures.test.tsx`, `src/lib/format/formatCalendarDate.test.ts` | `splits included and not included`, `hides empty cards`, `shows each departure range and weekdays`, `departureSpan with and without Day 0 and for a one-day trip`, `links Choose this date with the departure`, `shows the empty state`, `hides departures for flexible trips`, `addCalendarDays across a month and a year end`, `formatCalendarWeekday does not shift`, `shows seats left at five or fewer`, `shows Full with Ask on WhatsApp`, `shows the departure price only when it differs` |
| AC-8 | Component (RTL) | `[slug]/_components/PriceCard.test.tsx` | `shows the price per person and the facts`, `shows Price on request`, `hides Next departure without departures`, `links the quote form and WhatsApp`, `links every destination` |
| AC-9 | Unit, component (RTL + MSW) | `[slug]/page.test.tsx`, `not-found.test.tsx`, `error.test.tsx`, `[slug]/_components/TripCta.test.tsx`, `src/lib/api/public.test.ts`, `src/lib/utils.test.ts` | `exports the title, built description and canonical URL`, `buildTripDescription without schedule or price`, `calls notFound on 404`, `throws on other failures`, `shows the not-found page with All trips`, `shows the error page with Try again`, `links the call to action`, `uses the overlay header on a trip page` |
| AC-10 | Visual (Playwright MCP), E2E (Maestro), repo checks | `.maestro/05_trips/tr01_trips_smoke.yaml`, skill `visual-check` | 375 and 1280 px in light and dark for both routes; the flow green locally and in CI; lint, format, typecheck, test, build |

Red (each test seen failing for the missing behaviour; new modules first as stubs that return nothing):

- Format helpers (`formatCalendarDate.test.ts`, `formatClockTime.test.ts`): 6 failed, 26 passed (the earlier tests). For example `expected null to be '2026-11-01'`, `expected '' to be 'Thursday'`.
- Trip helpers (`src/lib/trips.test.ts`): 19 failed. For example `expected [] to deeply equal [ 'Naran', 'Neelum Valley', … ]`.
- Loaders and header (`public.test.ts`, `SiteHeader/index.test.tsx`): 7 failed, 27 passed (`getTrip` "returns null on 404", which the stub met). Then 3 older tests failed once `/trips` joined the overlay routes (see Implementation notes).
- Trip card (`TripCard.test.tsx`): 1 failed (`Unable to find … role "list" and name "Suits"`).
- List page (`trips/page.test.tsx`, `_components/*.test.tsx`): 23 failed. Then 7 failed after the first version: the observer stub lacked `unobserve`, the "Filters" name read "Filters(active)" without a space, and the mock API answered before the skeleton check (the handler now waits for the test).
- Detail page (`trips/[slug]/**/*.test.tsx`): 29 failed, 4 passed (the "hidden when empty" cases, which the empty stubs met).

Green (November 13th, 2026): `npm test` 98 files, 442 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` passes (`/trips` static, revalidated every 5 minutes; `/trips/[slug]` rendered on first visit).

Maestro (local, production build on port 3200, the local API running with no published trips): `tr01_trips_smoke` passes through the empty-state path. The error path (CI, no API) is the same branch as M1-03's flow.

Not yet done (AC-10): the 375 and 1280 px check in light and dark with published trips in the local API, so the cards, filter, infinite scroll and the trip page were not seen against real data; the flow in the pull request's `e2e` job. The spec stays `approved` until the owner confirms these.

AC-10 visual check, November 15th, 2026 (`main` at `9693e5b`, `npm run dev` against the local API after the owner reset the development database `turaco_dev` and re-seeded it: seven published trips with December departures): Playwright (`playwright-core` 1.64 alpha, the build the pinned `@playwright/mcp@0.0.83` uses, headless Chromium 1248, driven by a script) took full-page screenshots of `/trips`, `/trips/naran-kaghan-family-getaway`, `m1-04-trips-list.html` and `m1-05-trip-detail.html` at 375 x 812 and 1280 x 800 in light and dark (under the ignored `.playwright-mcp/m1-04/`).

- Pass: the list shows the photo band, the filter card ("Who is travelling" chips with counts, the "Dates" segmented control, "Sort by" with "Next departure"), seven trip cards (departure badge, price tag or "Price on request", region line, "Suits" chips, days, start city, best months, next date or saving) and the custom trip tile, as in the mockup.
- Pass: the trip page shows the navy band with chips and facts, the gallery, overview with highlights, the itinerary timeline (days with weekdays, timed stops as "7:00 AM", meals, night and travel time), included and not included, upcoming departures ("Thursday to Sunday", "Choose this date"), the sticky price card with WhatsApp and the destination link, and the group call to action, as in the mockup.
- Pass: no sideways scroll; no console errors or hydration warnings in any of the eight runs; the card links cover the whole card; only the breadcrumb "Trips" link (31 x 44) is under 44 px wide.
- Expected differences: the intro says "from Lahore and Islamabad" (AC-1); the "Sort by" control (Decision Q1); the mockup's state switchers are not built.
- Not compared, for lack of data: real photos (the seed's `picsum.photos` addresses show the neutral block), more than one destination per trip.
