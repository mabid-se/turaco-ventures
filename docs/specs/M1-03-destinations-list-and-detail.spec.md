# M1-03 Destinations list and detail

Status: approved
Repo: web
Related spec: API `M1-01-public-destinations` and `M1-08-public-listing-and-quote-parity` (both done; `GET /api/v1/public/destinations`, `GET /api/v1/public/destinations/{slug}`, `GET /api/v1/public/trips?destinationSlug=`). Builds on web M0-02 (format helpers), M0-03 (API client), M0-04 (layout shells), M0-05 (shared components), M0-16 (requirements alignment), M1-01 (server loaders, `TripCard`, `RemotePhoto`, `RetryErrorState`, the shadcn Carousel) and M1-02 (`Breadcrumb`), and on the approved mockups `m1-02-destinations-list.html` and `m1-03-destination-detail.html` (M0-11).
Drafted: November 13th, 2026. Owner answers: November 13th, 2026 (Decisions 1 to 4).
Approved: November 13th, 2026 (owner in chat). Questions and answers: `docs/specs/M1-03-destinations-list-and-detail-notes.md`.

## Goal

Build `/destinations` and `/destinations/[slug]` from the approved mockups. The list lets a visitor find a destination by name or region; the detail page shows the photos, the description, the attractions in staff order, travel tips, the best season, the map location, the trips that go there and the linked hotels on the shared hotel card, and leads to a quote request or WhatsApp.

## Non-goals

- No quote-request dialog (bottom sheet) on the hotel cards: it belongs to `M1-05-transport-and-hotels-listings`, which also sends the hotel quote request (`submissionKey`, 409 and 429). Here "Get a quote" is a link to the quote form (Decision 1); M1-05 must replace that link with the dialog on every hotel card, this page's included.
- No `/hotels` and `/trips` pages, and no reading of their URL filters: the "All hotels in <name>" link and the trip card links 404 until M1-04 and M1-05, like the landing page's links.
- No `/request-quote` form: the quote links carry `need` and `destination` for M1-06 to read.
- No map tiles, embeds or map package: the map is the mockup's placeholder with the coordinates and an "Open in Google Maps" link. The mockup's district line ("Mansehra District") is dropped (M0-16).
- No Open Graph image, sitemap, robots or JSON-LD (M1-07). This slice sets the title, description and canonical URL only.
- No analytics events, no API change, no change to `docs/design/mockups` (where the app differs, the mockups stay as they are).
- The mockups' "Mockup only" state switches are not built. The "Group trip / Private trip" label on trip cards is not built (M0-16); the shared `TripCard` is used as it is.
- No paging controls on the list: M1 has few destinations (see Data and transaction behavior).

## Acceptance criteria

AC-1 (List page header and metadata)
Given `/destinations`,
When it renders,
Then it shows the photo band of `m1-02` under the overlay header (breadcrumb Home / Destinations, eyebrow "Where we go", h1 "Destinations across Pakistan", the intro line), then the raised "Find a destination" filter card, the results section (h2 "Destinations") and the "Somewhere else in mind?" call to action with "Request a quote" (`/request-quote`) and "Ask on WhatsApp" (`WHATSAPP_LINK`). The page exports the title "Destinations | Turaco Ventures", the mockup's meta description and the canonical URL `/destinations`, and is indexable. `/destinations` is in `OVERLAY_HEADER_ROUTES`.

AC-2 (Destination cards)
Given the API returns published destinations,
When the list renders,
Then each destination is a card, in the chosen sort order (AC-3), with: the cover photo through `RemotePhoto` (the neutral block when it is null or on an unknown host); a region badge with the full region name (`REGION_NAMES`, for example "Khyber Pakhtunkhwa"); the departure badge (calendar icon and the `scheduleLabel`, for example "Every Thursday") when one of the destination's trips has one (Data and transaction behavior); the name as an h3 link to `/destinations/<slug>` that covers the card; the summary; and the facts "Best season" (`bestSeason`, or "Ask us" when null) and "Trips" ("1 trip", "3 trips", or "On request" for 0); and, when the destination's trips give them (Decision 3), "From" with `MoneyText` of the lowest trip price and the line "Next: <date>" (`formatCalendarDate`, for example "Next: December 3rd, 2026"), so the price and date sorts can be seen on the cards.

AC-3 (Search, region filter and sort)
Given the loaded list,
When the visitor types in "Search destinations", presses a region chip or picks a "Sort by" option,
Then the cards are filtered and sorted at once on the page, without a new API call. Sort by (Decision 3) offers "Popularity" (the default: the API's order, which staff set), "Price: low to high" (the lowest trip price) and "Next departure" (the earliest upcoming departure); destinations without a price or a departure go after the others, in the API's order, and ties keep the API's order. Filtering: the search matches the name, the summary and the region name, ignoring case and spaces at the ends; the chips are "All" plus every region that has at least one destination, each with its count from the whole list (for example "Gilgit-Baltistan 3"), and the pressed chip has `aria-pressed="true"`. The search, region and sort are kept in the URL (`/destinations?q=hunza&region=gilgit_baltistan&sort=price`, API enum values for the region; `sort` is `price` or `departure` and left out for Popularity) with `window.history.replaceState`, so a shared link opens with the same filter and order; an unknown `region` value is treated as "All" and an unknown `sort` as Popularity. The mockup's line "Sorted by popularity. Prices are on each trip." is replaced by the "Sort by" select (shadcn Select, label linked to it). A polite status line tells screen readers how many destinations are shown ("3 destinations").

AC-4 (List states)
Given the list page,
When the data is loading, empty, unmatched or failed,
Then:
- Loading (the first, uncached visit): the results area shows three card skeletons with `aria-busy="true"` and the status text "Loading destinations"; the header and the call to action show at once.
- No match for the search and region: the `EmptyState` "No destinations match your search" with "Try another name or region. If the place you have in mind is not listed, we can still plan a custom trip there.", "Clear filters" (empties the search, selects "All", focuses the search input) and "Plan a custom trip" (`/request-quote?need=trip&category=custom`).
- Nothing published: the `EmptyState` "Destinations are on their way" with "Request a custom trip" (`/request-quote?need=trip&category=custom`); the filter card is hidden.
- The API fails or cannot be reached: the alert "We could not load destinations" with "Check your connection and try again. You can also ask us on WhatsApp where we travel this month." and "Try again" (reloads the server data); the filter card is hidden.

AC-5 (Detail header and photos)
Given `/destinations/<slug>` for a published destination,
When it renders,
Then it shows the band of `m1-03` under the overlay header: the first photo as the background (the navy band when there are no photos), the breadcrumb Home / Destinations / <name>, the region badge, the h1 name, the summary, "Request a quote" (`/request-quote?need=trip&destination=<slug>`), "Ask on WhatsApp", and the chips "Best <best months>" (for example "Best May to September"), the departure chip (the `scheduleLabel`, for example "Every Thursday") and "<n> partner hotels", each only when it has a value. The "Photos" section shows the photos in the API's order: one large tile and two (phone) or three (from `sm`) more; the last visible tile carries "+<rest> Show all photos" when more exist. Each tile is a button named "Open photo <n> of <total>: <caption or name>" that opens the photo viewer (AC-9) at that photo. The section is hidden when there are no photos.

AC-6 (About, attractions and tips)
Given the destination detail,
When it renders,
Then the main column shows "About" with the h2 "About <name>" and the description split into paragraphs at blank lines (plain text, M1 note); "What to see" / "Attractions" with each attraction in the API's order (its name as an h3 and its description; its photo through `RemotePhoto` when it has one, otherwise the mockup's icon); and "Good to know" / "Travel tips" with each tip as a list item. The attractions and tips sections are hidden when their lists are empty.

AC-7 (Planning card and map)
Given the destination detail,
When it renders,
Then the aside "Plan your trip" (sticky beside the content from `lg`) shows:
- the h2 "Plan your <name> trip";
- "Best time to go" with a sentence built from the twelve `seasonMonths` (for example "Best from May to September. Possible in April and October. Most hotels are closed from November to March."; a single month reads "in April", ranges may run over the new year, a state with no months is left out), the twelve-month strip (initials J to D, `data-season` = `best`, `possible` or `closed`, `aria-hidden` because the sentence carries the meaning) and its legend; the block is hidden unless the API sends exactly twelve months;
- the facts Region (full name), Trips ("3 trips", from the trips call), Trips from (`MoneyText` of the lowest `startingPrice` among those trips) and Hotels ("3 partners"), each only when it has a value;
- "Request a quote" (as in AC-5), "WhatsApp" (`WHATSAPP_LINK`) and "We reply on WhatsApp or by phone.";
- the map placeholder when `latitude` and `longitude` are both set: the name, the coordinates as "34.91° N, 73.65° E" and "Open in Google Maps" (`https://www.google.com/maps/search/?api=1&query=<lat>%2C<lng>`, new tab, `rel="noopener"`, its name says it opens in a new tab).

AC-8 (Trips to this destination)
Given the destination detail,
When the trips are loaded with `destinationSlug`,
Then "Go with us" / "Trips to <name>" shows every returned trip on the shared `TripCard`, sorted by next departure (`sort=next_departure`). With no trips it shows the `EmptyState` "No <name> trips listed right now" with "We still go to <name> every season. Tell us your dates and group size and we will plan it with you." and "Request a custom trip" (`/request-quote?need=trip&category=custom&destination=<slug>`). When the call fails it shows the alert "We could not load trips to <name>" with "Check your connection and try again, or message us on WhatsApp for this week's departures." and "Try again"; the rest of the page still renders and the trip facts and departure chip are left out.

AC-9 (Hotels, the shared hotel card and the photo viewer)
Given the destination's `hotels`,
When the page renders,
Then "Where you stay" / "Hotels in <name>" shows each hotel on the new shared `HotelCard`: a photo carousel (shadcn Carousel on Embla: "Previous photo of <hotel>" and "Next photo of <hotel>" buttons, dots, the counter "2 / 4" in a polite live region, swipe on phones, no autoplay; no controls with one photo, the neutral block with none), "View all <n> photos of <hotel>" (opens the photo viewer), the name (h3), the address, up to three amenities as chips, "From, per night" with `MoneyText` of `startingPrice` or "Rates" / "Price on request" when it is null, and "Get a quote" (named "Get a quote for <hotel>"), a link to `/request-quote?need=hotel&destination=<slug>&hotel=<hotel id>` until M1-05 replaces it with the quote dialog (Decision 1; hotels have no slug, so the link carries the id). Below the cards, "All hotels in <name>" links to `/hotels?destination=<slug>`. With no hotels it shows the `EmptyState` "No partner hotels listed yet" with "We can still book rooms in <name> for you. Mention it in your quote request." and "Request a quote" (`/request-quote?need=hotel&destination=<slug>`). The photo viewer is a full-screen dialog named "Photos of <name or hotel>": the photo, the caption line "<n> / <total> · <caption>", previous and next buttons, arrow keys and swipe, a "Close photos" button and Escape; focus moves into it and back to the button that opened it. Photo `alt` text is the caption, or "<name>, photo <n> of <total>" without one. The page ends with the call to action "Planning <name> for your group?" with "Request a quote" and "Ask on WhatsApp".

AC-10 (Detail metadata, 404 and failure)
Given `/destinations/<slug>`,
When it renders,
Then it exports the title "<name> | Turaco Ventures", the summary as the description and the canonical URL `/destinations/<slug>`; destination detail routes use the overlay header (the header's route check also matches `/destinations/<slug>`). When the API answers 404, the route's not-found page shows "We could not find this destination" with "All destinations" (`/destinations`) and WhatsApp, with HTTP status 404 and `noindex`. When the API fails otherwise, the error is thrown, so a cached page stays in place (see Data and transaction behavior); with no cached page, the route's error page shows "We could not load this destination" with "Try again" and WhatsApp.

AC-11 (Visual match, E2E and repo checks)
Given `npm run dev` with the local API and its starter content,
When `/destinations` and one destination page are screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`),
Then both match their mockups (with the differences under Non-goals and Assumptions), with no sideways scroll and no console errors or hydration warnings. The Maestro smoke flow `.maestro/04_destinations/ds01_destinations_smoke.yaml` (the h1, the search input, then either a destination card or "We could not load destinations", then "Somewhere else in mind?") passes locally and in CI (which has no API). `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, and no hand-written file is over 200 lines.

## Affected modules

- Routes, new:
  - `src/app/(public)/destinations/page.tsx` (metadata, `revalidate = 300`, header band, `Suspense` around the results, call to action).
  - `src/app/(public)/destinations/[slug]/page.tsx` (`generateMetadata`, `generateStaticParams` returning `[]`, `revalidate = 300`, sections in order), `loading.tsx` (band and section skeletons), `not-found.tsx`, `error.tsx` (client).
- Route components, new:
  - `src/app/(public)/destinations/_components/`: `DestinationsHeader.tsx`, `DestinationResults.tsx` (server: loads, picks the state), `DestinationFilter.tsx` (client: search, chips, the "Sort by" select, URL state, filtered and sorted grid, no-match state), `DestinationCard.tsx`, `DestinationsSkeleton.tsx`, `CustomTripCta.tsx`.
  - `src/app/(public)/destinations/[slug]/_components/`: `DestinationHero.tsx`, `PhotoGallery.tsx` (client: tiles and the viewer), `DestinationAbout.tsx` (about, attractions, tips), `PlanningCard.tsx`, `SeasonStrip.tsx`, `MapCard.tsx`, `DestinationTrips.tsx`, `DestinationHotels.tsx`, `DestinationCta.tsx`.
- Shared components, new, in `src/app/_components/shared/` (props in, JSX out; M1-05 reuses them): `HotelCard.tsx` (with its carousel), `PhotoViewer.tsx` (client dialog).
- Reused without change: `TripCard`, `RemotePhoto`, `Breadcrumb`, `EmptyState`, `ErrorState`, `MoneyText`, `src/app/(public)/_components/RetryErrorState.tsx`, `src/app/_components/ui/carousel.tsx`, `badge.tsx`, `button.tsx`, `skeleton.tsx`, `input.tsx`, `select.tsx`, `src/app/_components/shared/form/SelectField.tsx` (for "Sort by", if it fits the filter card).
- Primitive, new: `src/app/_components/ui/dialog.tsx` (`npx shadcn add dialog`, restyled to the tokens and trimmed to the Tailwind rules like the other primitives; it uses the `radix-ui` package already installed, so no new npm package).
- Layout: `src/app/_components/layout/SiteHeader/index.tsx` (the overlay check also matches destination detail routes).
- Loaders: `src/lib/api/public.ts` gains `getDestinations()` (all pages of the list), `getDestination(slug)` (`cache()`, shared by `generateMetadata` and the page; returns null on 404, throws otherwise) and `getDestinationTrips(slug)` and `getTripSummaries()` (every page of the trips list, reduced to badge, lowest price and next departure per destination slug; both null on failure, as in M1-01).
- `src/lib/constants.ts`: `/destinations` in `OVERLAY_HEADER_ROUTES` (plus the detail prefix), `REGION_NAMES` (full names), `quoteForDestinationLink(slug, need)`, `hotelsForDestinationLink(slug)`, `googleMapsLink(lat, lng)`.
- `src/lib/utils.ts`: `describeSeason(seasonMonths)` (the best months phrase and the "Best time to go" sentence), `formatCoordinates(lat, lng)`, `splitParagraphs(text)`, `matchesDestination(destination, query)`, `sortDestinations(destinations, summaries, sort)`.
- `src/test/handlers/public.ts` (MSW): the destinations list (several pages), detail (200 and 404), trips by `destinationSlug`, and failures.
- `.maestro/04_destinations/ds01_destinations_smoke.yaml`, `.maestro/config.yaml`.
- `docs/PROGRESS.md`; `docs/design/DESIGN.md` (rows for the photo viewer and the hotel card if missing, and any new token or utility).
- Mockups (reference only): `docs/design/mockups/m1-02-destinations-list.html`, `docs/design/mockups/m1-03-destination-detail.html`.

## API contract

Generated client operations (already in `openapi/openapi.json`, checked November 12th, 2026); no hand-written types or URLs.

| Operation | Request | Response used |
| --- | --- | --- |
| `listPublicDestinations` `GET /api/v1/public/destinations` | `page`, `pageSize` (50, the maximum); no `q` or `region` (the web filters, Decision 2) | 200 `PublicDestinationListResponseDto`: `data[]` (`id`, `name`, `slug`, `region`, `summary`, `coverImageUrl`, `bestSeason`, `tripCount`), `meta` (`page`, `pageSize`, `total`); 400 |
| `getPublicDestinationBySlug` `GET /api/v1/public/destinations/{slug}` | `slug` | 200 `PublicDestinationDetailResponseDto`: `name`, `slug`, `region`, `summary`, `description`, `seasonMonths[12]` (`best`, `possible`, `closed`, from January), `travelTips[]`, `latitude`, `longitude`, `images[]` (`url`, `sortOrder`, `caption`), `attractions[]` (staff order: `name`, `description`, `imageUrl`), `hotels[]` (`PublicHotelListItemDto`: `id`, `name`, `address`, `amenities`, `startingPrice`, `images[]`, `roomTypes[]`); 404 |
| `listPublicTrips` `GET /api/v1/public/trips` | detail: `destinationSlug`, `sort=next_departure`, `pageSize=50`; list (badge, price and departure per destination): `sort=next_departure`, `pageSize=50`, every page | 200 `PublicTripListResponseDto` (`TripCard` fields, `scheduleLabel`, `startingPrice`, `nextDeparture.startDate`, `primaryDestination.slug`, `meta.total`) |

- Prices come from the API as it sends them; "Trips from" picks the lowest `startingPrice` for display only and is never saved.
- The API returns only published destinations, hotels and trips; the web filters nothing out.

## Data and transaction behavior

- Server-side fetching in server components with a five-minute revalidation (`revalidate = 300`), as decided for M1-01 (Decision 1): visitors get a prerendered page and never wait for the API to wake up. No TanStack Query and no client fetching.
- List: `getDestinations()` reads page 1 with `pageSize=50` and, while more exist (`meta.total`), the next pages (at most four calls); the whole list goes to the client filter, which also counts the chips (M0-16: chip counts are counted on the web). The departure badge (M0-16), the "From" price and the next departure come from the destination's trips: `getTripSummaries()` reads `listPublicTrips` (`sort=next_departure`, every page) and, for each destination, takes from the trips whose `primaryDestination.slug` matches (Decision 4) the first `scheduleLabel`, the lowest `startingPrice` and the earliest `nextDeparture.startDate`. If that call fails, the cards show without badge, price and date, and the price and departure sorts fall back to the API's order. The sort works on these display values only; nothing is saved.
- Detail: `generateStaticParams` returns `[]`, so each destination page is rendered on its first visit and then cached and refreshed every five minutes; the build needs no API (CI has none). `getDestination(slug)` is wrapped in `cache()` so `generateMetadata` and the page make one call. The destination and its trips load in parallel.
- 404 calls `notFound()`. Any other failure of the destination call is thrown: Next keeps serving the last good page when a refresh fails, and shows the route's error page only when nothing is cached (AC-10). The trips call returns null on failure, so only that section shows its error (AC-8), as in M1-01.
- URL state: `q`, `region` and `sort` on `/destinations`, written with `window.history.replaceState` (no history entry per key press, no scroll jump, no server round trip; Next keeps `useSearchParams` in step with it). No other URL or local storage state. The carousel index and the viewer's open photo are client state only.
- No mutations and no forms, so no double-submit concerns.
- Links use the API's values (`region=gilgit_baltistan`, `category=custom`) and slugs, no mapping (M1 milestone note).

## Authorization behavior

Not applicable: two public, indexed routes. Guests and signed-in visitors see the same content; the endpoints are public and need no session.

## Error behavior

- List: loading, no-match, empty and error states as in AC-4. Detail: the trips section's states as in AC-8, the hotels' empty state as in AC-9 (the hotels come with the destination, so they have no loading or error state of their own), the page's loading skeleton (`loading.tsx`), 404 and failure as in AC-10.
- The states use the web's own visitor-friendly wording from the mockups, not the API's message. Network failure, 5xx and 429 from these GET endpoints all count as a failure.
- A photo that is null or on a host outside `IMAGE_HOSTS` shows the neutral block (M1-01), never a broken image.
- Optional data that is missing hides its piece instead of showing an empty frame (photos, attractions, tips, season, map, facts, chips; AC-5 to AC-7).
- 401, 403 and 409: not applicable.

## Observability behavior

- No analytics events in this slice.
- Server-side failures are logged once with the operation name and status (no personal data; these endpoints return none).
- No console errors or hydration warnings on either route (AC-11). The filter reads the URL on the client inside `Suspense`, so the prerendered HTML and the first client render match.

## Mockup reference

- `docs/design/mockups/m1-02-destinations-list.html`: photo band, filter card (search input and region chips), results with the loaded, no-match, loading, empty and error states, the custom trip call to action.
- `docs/design/mockups/m1-03-destination-detail.html`: band with chips, photo gallery, about, attractions, tips, the planning card with the season strip and the map placeholder, trips and hotels with their states, the call to action, the photo viewer (`#viewer-slides`, `#photo-viewer`). The quote dialog (`#quote-dialog`) is M1-05.
- `docs/design/DESIGN.md`: cards, badges, chips, skeleton, empty state, alert, carousel and button variants (`inverse`, `outline-inverse`, `whatsapp`).

## Dependencies

None new. The Carousel (Embla) came with M1-01; the dialog primitive is added with the shadcn CLI on the `radix-ui` package already in `package.json`.

## Assumptions

- Headings that the mockup writes by hand for Naran use the destination's full name from the API: "About Naran & Kaghan Valley" (the mockup's "Lakes, meadows and the Babusar road" has no API field), "Plan your Naran & Kaghan Valley trip", "Trips to …", "Hotels in …", "Planning … for your group?". The mockup's extra hero line ("Our most popular weekly group trip.") has no API field; the hero shows the summary only.
- The list, filter chips, card badges and the region fact use the full region names (new `REGION_NAMES`); the landing tiles keep the short "KPK" (`REGION_LABELS`), as M1-01 assumed.
- New copy where the mockup has no case: "Ask us" for a missing best season, "On request" for 0 trips, and the not-found and error page lines in AC-10. The owner may change the wording.
- The "Trips from" fact replaces the mockup's "Group trip from", because the "Group trip / Private trip" label was dropped (M0-16).
- The departure chip and badge show the `scheduleLabel` as the API sends it ("Every Thursday"), not reworded to "Group departures every Thursday".
- "Popularity" means the order staff set in the API (`sortOrder`, then name); there is no measured popularity (views or bookings) in M1.
- The "From" price and "Next:" line on the list cards are new (the mockup's cards show only best season and trips); they make the price and date sorts visible. "Clear filters" also resets the sort to Popularity.
- The hotel card shows up to three amenities, no star rating (the mockup shows none). The hotel card's room types are carried for M1-05's dialog and not shown.
- The "+N Show all photos" count is worked out for each breakpoint (two more tiles on phones, three from `sm`), as in the mockup.
- With one photo the gallery still shows (as one tile), so the photo viewer and its caption stay reachable.

## Decisions (owner, November 13th, 2026)

1. "Get a quote" on the hotel cards: a link to `/request-quote?need=hotel&destination=<slug>&hotel=<hotel id>` in this slice (recommended option). `M1-05-transport-and-hotels-listings` must replace it with the quote dialog on every hotel card, this page's included; the follow-up is recorded in `docs/PROGRESS.md` (M1-05 item).
2. List filtering: the whole list is loaded once and filtered on the page, with the filter in the URL (recommended option).
3. Sorting the list: a "Sort by" control with Popularity (default), Price (lowest trip price, low to high) and Next departure (earliest upcoming date), instead of the fixed line "Sorted by popularity" (AC-3).
4. The list's price and next departure (raised by Decision 3): the web works them out from the trips list, using each trip's first destination (`primaryDestination`), as the departure badge does (M0-16; recommended option). Known limit: a trip counts only for its first destination, so "Naran, Babusar & Fairy Meadows" gives Fairy Meadows no price or date. A later API slice may add `fromPrice` and `nextDepartureDate` to the destination list item, counting every trip that visits it; the page can then switch without changing its look.

## Open questions

None. Questions and answers: `docs/specs/M1-03-destinations-list-and-detail-notes.md`.

## Implementation notes (November 13th, 2026)

- Corrected during implementation (spec text above updated): the URL is written with `window.history.replaceState`, not `router.replace`, because `router.replace` would ask the server for the page again on every key press; the Next 16 docs say `replaceState` keeps `useSearchParams` in step. The gallery's wider layout starts at `sm`, as in the mockup (the draft said "desktop").
- Files as built, where they differ from the plan above:
  - `src/app/(public)/destinations/_components/DestinationFilterCard.tsx` (the search, chips and "Sort by" view) is split from `DestinationFilter.tsx` (state, results, no-match state), and `src/hooks/use-destination-filter.ts` holds the filter state and the URL write. `DestinationsSkeleton.tsx` also exports the results section frame and the card grid classes.
  - `DestinationResults.tsx` renders `DestinationFilterFromUrl` (reads `useSearchParams`) inside `Suspense` whose fallback is the same filter with no URL values, so the prerendered HTML holds every card (the docs: `useSearchParams` makes the tree up to the nearest `Suspense` render on the client).
  - `src/app/(public)/destinations/[slug]/_components/DestinationMessage.tsx`: the navy band shared by `not-found.tsx` and `error.tsx`. `PlanningCard.tsx` renders the aside with `SeasonStrip` and `MapCard`.
  - `src/lib/utils.ts` also has `countLabel`, `isOverlayRoute`, `summarizeTrips`, `summarizeTripsByDestination` and `parseDestinationSort`; `src/lib/constants.ts` has `REGION_NAMES`, `OVERLAY_HEADER_PREFIXES`, `DESTINATION_SORT_OPTIONS`, `quoteLink(prefill)` (one helper for every quote link), `hotelsForDestinationLink` and `googleMapsLink`.
  - `src/lib/api/public.ts`: `loadAllPages` reads up to four pages of 50; `getTripSummaries` replaces the planned `getScheduledTrips` (all trips by next departure, Decision 4).
  - Test fixtures in `src/test/handlers/destinations.ts`; the destination detail handler (Naran, 404 for any other slug) joins the default handlers.
- As in the mockup: the "Best time to go" sentence is screen-reader text beside the visible strip and legend; the viewer has a thumbnail row (`aria-current`); the hotel card shows its destination as a badge. The hero chips list is named "At a glance" (the breadcrumb is also a list).
- New copy (owner may change): not-found "It may have moved or is not listed yet. See where we travel, or ask us on WhatsApp."; error "Check your connection and try again. You can also ask us on WhatsApp about this place."
- Radix Dialog returns focus only to its own `Trigger`; the viewer's openers are tiles and card buttons outside it, so `PhotoViewer` remembers the focused element on open and focuses it on close.
- `src/app/_components/ui/dialog.tsx` (`npx shadcn add dialog`; the CLI's offer to overwrite `button.tsx` was declined): the arbitrary width and the descendant link variant were removed for the Tailwind rules. No new npm package.
- Checked with `next start` and no API: `/destinations` answers 200 with the error state; `/destinations/<slug>` answers 500 with the route's error page (nothing cached), as AC-10 plans.

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL), unit | `src/app/(public)/destinations/page.test.tsx`, `_components/DestinationsHeader.test.tsx`, `_components/CustomTripCta.test.tsx` | `shows the band with breadcrumb, eyebrow and h1`, `exports the title, description and canonical URL`, `links the call to action to the quote form and WhatsApp`, `uses the overlay header on /destinations` |
| AC-2 | Component (RTL) | `_components/DestinationCard.test.tsx` | `links the name to the detail page`, `shows the full region name`, `shows the departure badge only with a schedule`, `shows best season and trip count with their fallbacks`, `shows the From price and next departure only when known`, `shows the neutral block without a photo` |
| AC-3 | Component (RTL), unit | `_components/DestinationFilter.test.tsx`, `src/lib/utils.test.ts` | `filters by name, summary and region as the visitor types`, `counts each region from the whole list`, `presses one chip at a time`, `writes q, region and sort to the URL`, `opens with the filter and sort from the URL`, `treats an unknown region as All and an unknown sort as Popularity`, `announces the number shown`, `matchesDestination ignores case and outer spaces`, `sortDestinations: Popularity keeps the API order`, `sortDestinations: price low to high, unpriced last`, `sortDestinations: next departure first, undated last`, `sortDestinations: falls back to the API order without trip summaries`, `getTripSummaries: badge, lowest price and earliest departure per destination` |
| AC-4 | Component (RTL + MSW) | `_components/DestinationResults.test.tsx`, `DestinationFilter.test.tsx`, `DestinationsSkeleton.test.tsx` | `shows three skeleton cards while loading`, `shows no match with Clear filters, which resets and focuses the search`, `shows the empty state and hides the filter`, `shows the error with Try again and hides the filter`, `loads every page of the list` |
| AC-5 | Component (RTL) | `[slug]/_components/DestinationHero.test.tsx`, `PhotoGallery.test.tsx`, `src/lib/utils.test.ts` | `shows the breadcrumb, region, h1, summary and quote link`, `shows only the chips that have a value`, `uses the navy band without photos`, `names each tile and shows the rest count`, `opens the viewer at the chosen photo`, `hides the gallery without photos` |
| AC-6 | Component (RTL) | `[slug]/_components/DestinationAbout.test.tsx`, `src/lib/utils.test.ts` | `splits the description at blank lines`, `lists attractions in the API order`, `lists the travel tips`, `hides empty attractions and tips` |
| AC-7 | Unit, component (RTL) | `src/lib/utils.test.ts`, `[slug]/_components/PlanningCard.test.tsx`, `SeasonStrip.test.tsx`, `MapCard.test.tsx` | `describeSeason: single months, ranges, a range over the new year, a missing state, all year`, `marks each month with its season`, `hides the season without twelve months`, `shows the lowest trip price and hides empty facts`, `formats coordinates with N, S, E and W`, `links Google Maps in a new tab`, `hides the map without coordinates` |
| AC-8 | Component (RTL + MSW) | `[slug]/_components/DestinationTrips.test.tsx` | `shows the trips sorted by next departure`, `shows the empty state with a custom trip link`, `shows the error with Try again` |
| AC-9 | Component (RTL) | `src/app/_components/shared/HotelCard.test.tsx`, `PhotoViewer.test.tsx`, `[slug]/_components/DestinationHotels.test.tsx` | `steps through photos and updates the counter`, `hides the controls with one photo`, `shows the price or Price on request`, `names Get a quote after the hotel`, `opens all photos in the viewer`, `viewer: shows the caption line, steps with buttons and arrow keys, closes with Escape and returns focus`, `uses the caption or a numbered alt text`, `shows the empty state and the All hotels link` |
| AC-10 | Unit, component (RTL + MSW) | `[slug]/page.test.tsx`, `not-found.test.tsx`, `error.test.tsx`, `src/app/_components/layout/SiteHeader/*.test.tsx`, `src/lib/api/public.test.ts` | `exports the title, summary and canonical URL`, `calls notFound on 404`, `throws on other failures`, `shows the not-found page with All destinations`, `shows the error page with Try again`, `uses the overlay header on a destination page` |
| AC-11 | Visual (Playwright MCP), E2E (Maestro), repo checks | `.maestro/04_destinations/ds01_destinations_smoke.yaml`, skill `visual-check` | 375 and 1280 px in light and dark for both routes; the flow green locally and in CI; lint, format, typecheck, test, build |

Red (each test seen failing for the missing behaviour; new modules first as stubs that return nothing):

- Helpers (`src/lib/utils.test.ts`): 19 failed, 6 passed (the five earlier tests and "returns null unless there are exactly twelve months", which the stub already met). For example `expected null to deeply equal { bestMonths: 'May to September', … }`.
- Header (`SiteHeader/index.test.tsx`): 1 failed, 8 passed (`/destinations/naran-kaghan-valley`; `/destinations` had just joined `OVERLAY_HEADER_ROUTES`).
- Loaders (`src/lib/api/public.test.ts`): 6 failed, 3 passed (the null-on-failure cases, which the stubs met). For example `expected '' to be '?sort=next_departure&page=1&pageSize=50'`, `promise resolved "null" instead of rejecting`.
- List page (`destinations/page.test.tsx`, `_components/*.test.tsx`): 25 failed.
- Shared (`HotelCard.test.tsx`, `PhotoViewer.test.tsx`): 12 failed, 2 passed ("is closed until opened", "no photo buttons without photos"). Then 1 failed after the first viewer version: focus did not return to the opener (fixed as noted above).
- Detail page (`destinations/[slug]/**/*.test.tsx`): 35 failed, 3 passed (the "hidden when empty" cases). Then 1 failed after implementation: the chips query found two lists (the breadcrumb too); the chips list got its name.

Green (November 13th, 2026): `npm test` 87 files, 351 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` passes (`/destinations` static, revalidated every 5 minutes; `/destinations/[slug]` rendered on first visit).

Maestro (local, CLI 2.12.0, headless 1280x800, production build on port 3100, no API): `ds01_destinations_smoke` passes (the error path, as in CI). Playwright at 375 and 1280 px (light, no API): band, error state and call to action as in the mockup, no sideways scroll, no hydration warnings; the only console errors are prefetch 404s for `/trips`, `/hotels`, `/transport` and `/request-quote`, which do not exist yet.

Not yet done (AC-11): the 375 and 1280 px check in light and dark with the local API and its starter content (the API was not running), so the cards, filter, sort and the destination page were not seen against real data; the flow in the pull request's `e2e` job. The spec stays `approved` until the owner confirms these.

AC-11 visual check, November 15th, 2026 (`main` at `9693e5b`, `npm run dev` against the local API with nine published destinations, no published trips, no destination photos): Playwright (`playwright-core` 1.64 alpha, the build the pinned `@playwright/mcp@0.0.83` uses, headless Chromium 1248, driven by a script) took full-page screenshots of `/destinations`, `/destinations/hunza-valley`, `m1-02-destinations-list.html` and `m1-03-destination-detail.html` at 375 x 812 and 1280 x 800 in light and dark (under the ignored `.playwright-mcp/m1-03/`).

- Pass: both pages show every section in the mockups' order at both widths in both themes: photo band, filter card, nine cards with region chips, call to action; navy band (no cover photo), gallery tiles, about, attractions, tips, the sticky planning card with the season strip and the map card, the trips empty state ("No Hunza Valley trips listed right now"), the hotel card, the call to action.
- Pass: no sideways scroll; no console errors or hydration warnings, except one run (375 px, dark) where the server's call to the local API failed once ("status 0") and the page showed its error state; three re-runs loaded cleanly.
- Pass: tap targets. Each card's link covers the whole card (343 x 440 at 375 px), and "Sort by" is a 309 x 44 button over a hidden native select. Only the breadcrumb "Home" (36 x 44) and the off-screen "Skip to content" are smaller.
- Expected differences: the "Sort by" select replaces the "Sorted by popularity" line (Decision 3); the mockup's state switchers are not built.
- Difference to judge: the filter card puts "Region" alone on the first row with an empty block to its left, and "Search destinations" and "Sort by" on the second row; the mockup has search and region side by side in one row.
- Difference to judge (data shape): with two gallery photos the tiles fill about two thirds of the row and leave the right third empty; the mockup shows five photos.
- Not compared, for lack of data: real photos (the API seed still uses `picsum.photos`, so cards, gallery and hotel show the neutral block), trip cards, "From" prices, trip counts, the departure badge and the next date.
