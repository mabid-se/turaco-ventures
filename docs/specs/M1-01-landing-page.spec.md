# M1-01 Landing page

Status: implemented
Repo: web
Related spec: API `M1-01-public-destinations`, `M1-02-public-trips`, `M1-07-public-card-fields-and-types` (all done). Builds on web M0-03, M0-04, M0-05 and the approved mockup of M0-07. Revises M0-04 AC-7 (footer phone links).
Drafted: November 9th, 2026. Owner answers: November 9th, 2026 (see Decisions; questions and answers in `docs/specs/M1-01-landing-page-notes.md`).
Approved: November 9th, 2026 (owner in chat; the approval accepts Decision 2).
Implemented: December 16th, 2026 (owner's checks: trip seasons are typed short in the admin, for example "Sep–Nov", and fit on phone and laptop; "View trip" is 44 px on touch screens since M7-01; the flow passes in CI).

## Goal

The home page `/` becomes the approved landing page from `docs/design/mockups/m1-01-landing.html`: a photo hero under a transparent header, the seven "Who we travel with" tiles, featured trips and featured destinations from the API, transport and hotels, how it works, sample reviews and the contact strip. Every section leads the visitor to a quote request or WhatsApp. The footer and contact strip use each company number the way the owner decided (WhatsApp only, or calls).

## Non-goals

- No trips, destinations, hotels, transport or quote pages. The landing links to `/trips`, `/trips/<slug>`, `/destinations`, `/destinations/<slug>`, `/hotels`, `/transport` and `/request-quote`; they 404 until M1-03 to M1-06.
- No real customer reviews: the two reviews are samples, marked "Sample reviews", until M5.
- No Open Graph image, sitemap, robots or JSON-LD (M1-07). This slice sets only the page title, description and canonical URL.
- No analytics events (no analytics tool chosen yet).
- No background video in the hero (DESIGN.md: a later option).
- No hotel or vehicle card carousels and no photo gallery (M1-05); they will reuse the Carousel primitive added here.
- No changes to `docs/design/mockups`. Where the app differs from the mockup (API enum values in links, full office address, phone links), the mockup stays as it is; the fixes are listed in the mockup follow-up in `docs/PROGRESS.md`.
- No API change from this repo. The seed photo request (Decision 2) is an API task.

## Acceptance criteria

AC-1 (Overlay header on the home page)
Given `OVERLAY_HEADER_ROUTES` in `src/lib/constants.ts`,
When `/` renders,
Then the list contains `/`, the header has `data-overlay="true"` and `data-solid="false"` at the top of the page and turns solid after 8 px of scrolling (M0-04 AC-6). Every other public route keeps the solid header.

AC-2 (Hero content)
Given the hero section (named "Destination photos", `aria-roledescription="carousel"`),
When it renders,
Then it shows the eyebrow "Explore", the page's only `h1` "The mountains are calling you", the intro paragraph, a "Request a quote" link to `/request-quote`, a "Chat on WhatsApp" link to `WHATSAPP_LINK` and the three highlights "Departures every Thursday", "Pickup from Islamabad" and "Guide and first aid on every trip".

AC-3 (Hero slideshow on the Carousel primitive)
Given the hero photos listed once in `HERO_SLIDES` (today four: Hunza Valley, Saif-ul-Malook Lake, Fairy Meadows, forest valley; each with alt text, a location caption and a short name),
When the page loads without reduced motion,
Then the shadcn Carousel (Embla with the fade and autoplay plugins) shows photo 1 and its caption ("Hunza Valley, Gilgit-Baltistan"), one slide button per photo ("Show photo 1: Hunza Valley" and so on) marks the current one with `aria-current="true"`, the slideshow cross-fades to the next photo every 7 seconds and wraps after the last, and a slide button jumps to its photo. The "Pause slideshow" button (`aria-pressed="false"`) stops it and turns into "Play slideshow" (`aria-pressed="true"`). With `prefers-reduced-motion: reduce` it starts paused. Adding, removing or reordering a photo is a change to `HERO_SLIDES` only. Only the first photo loads eagerly (`loading="eager"`, `fetchPriority="high"`; Next 16 deprecated `priority`); the others load lazily.

AC-4 (Next group departure card)
Given the featured trips from AC-6,
When at least one of them has a `nextDeparture`,
Then the hero shows the card "Next group departure" for the trip with the earliest `nextDeparture.startDate`: its `scheduleLabel` as a badge, the title as an `h2`, "Departs" with the date through `formatCalendarDate` ("October 29th, 2026"), "Duration" as "3 days, 2 nights" (nights are days minus one; a one-day trip shows "1 day"), "Per person" with `nextDeparture.price` through `MoneyText` ("PKR 16,500", or "Price on request" for `null`) and a "View trip" link to `/trips/<slug>`. When no featured trip has a next departure, or the trips request failed, the card is not shown and the hero still renders.

AC-5 (Who we travel with)
Given the section "Trips for every kind of traveller",
When it renders,
Then it lists seven photo tiles in the mockup's order, each a link with the visible name and line: Students, Families, Honeymoon, Friends and solo, Corporate teams and Visitors from abroad link to `/trips?category=<API value>` (`students`, `families`, `honeymoon`, `friends_and_solo`, `corporate`, `visitors_from_abroad`); the wide "Custom trip" tile ("Plan my trip") links to `/request-quote?need=trip&category=custom`.

AC-6 (Featured trips, loaded)
Given `GET /api/v1/public/trips?featured=true&pageSize=4` returns trips,
When the "Featured trips" section renders,
Then each trip is a card (`article`) with: the cover photo (alt from the trip title; the neutral block of the Error behavior section when there is none), a badge with `scheduleLabel` or "Flexible dates" for a `flexible` trip without one, the price `startingPrice` through `MoneyText` followed by "/ person" (or "Price on request"), the place "<primary destination name>, <region label>", the title as an `h3` link to `/trips/<slug>` covering the card, the facts Days (`durationDays`), From (`startCity`) and Best (`bestSeason`, omitted when `null`), and one footer line: "Save PKR 500" with "was PKR 17,000" (`savings`, `defaultPrice`) when `savings` is set, else "Next: October 29th, 2026" (`nextDeparture.startDate`, in a `<time>`), else `cardNote`, else nothing. A "See all trips" link to `/trips` follows the list in every state.

AC-7 (Featured trips: loading, empty, error)
Given the featured trips request,
When it is still running, returns no trips, or fails,
Then the section shows, in turn: a skeleton of four cards with `aria-busy="true"` and a `role="status"` text "Loading trips"; the empty state "No group departures right now" with the mockup's line and a "Request a custom trip" link to `/request-quote?need=trip&category=custom`; or an alert "We could not load trips" with "Check your connection and try again. You can also message us on WhatsApp for this week's departures." and a "Try again" button that reloads the page's data (`router.refresh()`). One failing section never breaks the rest of the page.

AC-8 (Featured destinations)
Given `GET /api/v1/public/destinations?featured=true&pageSize=5`,
When the "Featured destinations" section renders,
Then each destination is a photo tile linking to `/destinations/<slug>` with its name and "<region label> · <tripCount> trips" ("1 trip" for one); the first tile is the large one and also shows "Best <bestSeason>" when `bestSeason` is set. An "All destinations" link goes to `/destinations` in every state. Loading shows a five-tile skeleton with `role="status"` "Loading destinations"; no destinations shows the empty state "Destinations are coming soon" with "We are adding new places every week. Tell us where you want to go and we will plan it." and a "Request a quote" link to `/request-quote`; a failed request shows the alert "We could not load destinations" with "Check your connection and try again." and "Try again" (as in AC-7).

AC-9 (Static sections)
Given the rest of the mockup,
When the page renders,
Then it shows, in order after the destinations: "Transport and hotels, booked for you" with two cards ("Vehicles with drivers": "View vehicles" to `/transport` and "Get a quote for transport" to `/request-quote?need=transport`; "Hotel bookings": "View hotels" to `/hotels` and "Get a quote for hotels" to `/request-quote?need=hotel`), "From first message to the mountains in three steps" (steps 01 to 03, the five "Included on every group trip" items and "Start your quote" to `/request-quote`), the reviews section with the badge "Sample reviews", the photo with its caption and two reviews, each with "5 out of 5 stars", the quote, the name and "<role> · <trip>, <date>" (dates through `formatCalendarDate`: "June 12th, 2026", "August 6th, 2026"), and the contact strip "Plan your trip with a real person" with "Request a quote" and the four links of AC-10.

AC-10 (Company numbers: WhatsApp only or calls)
Given +92 305 3554532 takes WhatsApp only and +92 330 5978097 takes calls and WhatsApp (owner, November 9th, 2026),
When the contact strip and the footer render,
Then the contact strip links "WhatsApp +92 305 3554532" to `https://wa.me/923053554532`, "Call or WhatsApp +92 330 5978097" to `tel:+923305978097`, then Facebook and Instagram; the footer's "Contact" column links +92 305 3554532 (WhatsApp icon) to `https://wa.me/923053554532` and +92 330 5978097 (phone icon) to `tel:+923305978097`. No `tel:` link anywhere in `src/` uses +92 305 3554532. Both lists come from one constant in `src/lib/constants.ts` (replaces `PHONE_NUMBERS`). The floating button and mobile menu keep +92 305 3554532 (M0-04 AC-4, AC-8 unchanged).

AC-11 (Metadata)
Given the `/` route,
When its metadata is generated,
Then the title is "Turaco Ventures | Group and custom trips across Pakistan", the description is the mockup's meta description, the canonical URL is `/` (on `NEXT_PUBLIC_SITE_URL`) and the page is indexable (no `noindex`).

AC-12 (Visual match, E2E and repo checks)
Given `npm run dev` with the local API seeded,
When `/` is screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`),
Then it matches `m1-01-landing.html` (overlay and scrolled header, every section; phone links as in AC-10), with no sideways scroll, tap targets of at least 44 px and no console errors or hydration warnings. The Maestro smoke flow `.maestro/01_home/hm01_home_smoke.yaml` asserts the new home page instead of the placeholder text, and `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, with no hand-written file over 200 lines. The only `package.json` changes are the three Embla packages (Decision 4).

## Affected modules

- `openapi/openapi.json`, `src/lib/api/generated/schema.d.ts`, `src/types/schemas.ts`: regenerated with `npm run generate:type` (skill `api-client-sync`; generated, not hand-edited). Today they hold only `/api/v1/health`.
- Route: `src/app/(public)/page.tsx` (metadata, `revalidate = 300`, the sections in order, `Suspense` around the two featured sections).
- Route components, new, in `src/app/(public)/_components/`:
  - `Hero.tsx` (server: copy, actions, highlights, next departure card slot) and `HeroSlideshow.tsx` (client: the Carousel, captions, slide buttons, pause), with the play, pause and reduced-motion state in `src/hooks/use-slideshow.ts` (works on the Embla API the Carousel hands over).
  - `NextDepartureCard.tsx`, `AudienceTiles.tsx`, `FeaturedTrips.tsx` (async server component: data, then loaded, empty or error), `FeaturedTripsSkeleton.tsx`, `FeaturedDestinations.tsx` (same pattern, skeleton in the same file if it fits), `ServicesSection.tsx`, `HowItWorks.tsx`, `SampleReviews.tsx`, `ContactStrip.tsx`, `RetryErrorState.tsx` (client: `ErrorState` plus `router.refresh()`).
- Shared components, new, in `src/app/_components/shared/`: `TripCard.tsx`, `DestinationTile.tsx` (M1-03 and M1-04 show the same cards) and `RemotePhoto.tsx` (an API photo through `next/image`, or the neutral block for `null` or a host that is not allowed). Props in, JSX out.
- `src/app/_components/ui/carousel.tsx`: the shadcn Carousel primitive (`npx shadcn add carousel`), restyled to the tokens and trimmed to the Tailwind rules like the other primitives; used again by M1-05.
- `src/app/_components/layout/SiteFooter.tsx` and its test: the phone links of AC-10.
- `src/lib/api/public.ts` (new): `getFeaturedTrips()` and `getFeaturedDestinations()` on the generated client through `apiRequest`, wrapped in React `cache()` so the hero card and the trips section share one request. Later public pages add their calls here.
- `src/lib/constants.ts`: `/` in `OVERLAY_HEADER_ROUTES`; `CONTACT_NUMBERS` (replaces `PHONE_NUMBERS`: label, display, link, icon kind); `HERO_SLIDES`; `TRIP_CATEGORY_ITEMS` (API value, name, line, link) and `REGION_LABELS` (`gilgit_baltistan` "Gilgit-Baltistan", `khyber_pakhtunkhwa` "KPK", `azad_kashmir` "Azad Kashmir", `punjab` "Punjab"), because the trips filter, the quote form and the destination pages reuse them; `IMAGE_HOSTS` (Decision 2), read by `next.config.ts` and `RemotePhoto`.
- `src/lib/utils.ts`: `formatDuration(days)` ("3 days, 2 nights", "1 day") and `isAllowedImageUrl(url)`, with tests in `utils.test.ts`.
- `next.config.ts`: `images.remotePatterns` from `IMAGE_HOSTS`.
- `src/test/setup.ts`: jsdom stubs Embla needs (`IntersectionObserver`, `ResizeObserver`, `matchMedia`), so tests use the real Carousel and mock only time.
- `public/images/web/`: the mockup photos copied from `docs/design/mockups/assets/images/web/` (all of them, about 8 MB, so the API seed and M1-03 to M1-05 can use them) (credits stay in `docs/design/mockups/assets/images/web/CREDITS.md`; a raw markdown file is not served from `public/`); placeholders until the owner's final photos replace them file for file.
- `package.json`, `package-lock.json`: `embla-carousel-react`, `embla-carousel-fade`, `embla-carousel-autoplay` (Decision 4).
- `.maestro/01_home/hm01_home_smoke.yaml`: the last check asserts the hero heading instead of "Domestic tourism in Pakistan.".
- `src/test/handlers` (MSW): featured trips and destinations handlers with the real response shapes (`data`, `meta`).
- `src/app/globals.css` and `src/app/globals.test.ts`: the section padding token `--spacing-section` (`py-section`, the mockup's `ui-section`), mirrored in `docs/design/mockups/mockup.js`; the `bg-topo` utility (the mockup's `ui-topo` contour lines on navy bands) with the pattern copied to `public/patterns/topo.svg`. Both listed in DESIGN.md (added during implementation, November 9th, 2026).
- `docs/design/DESIGN.md` (Hero slideshow row: Embla fade and autoplay plugins; the two new names) and `docs/PROGRESS.md`.

## API contract

Generated client operations (after `npm run generate:type`); no hand-written types or URLs.

| Operation | Request | Response used |
| --- | --- | --- |
| `listPublicTrips` `GET /api/v1/public/trips` | `featured=true`, `pageSize=4` | `PublicTripListResponseDto`: `data[]` with `slug`, `title`, `type`, `durationDays`, `startCity`, `scheduleLabel`, `coverImageUrl`, `defaultPrice`, `startingPrice`, `primaryDestination` (`name`, `region`), `bestSeason`, `nextDeparture` (`startDate`, `price`), `savings`, `cardNote`; `meta` unused |
| `listPublicDestinations` `GET /api/v1/public/destinations` | `featured=true`, `pageSize=5` | `PublicDestinationListResponseDto`: `data[]` with `slug`, `name`, `region`, `coverImageUrl`, `bestSeason`, `tripCount`; `meta` unused |

- Order is the API's (`sortOrder`, then title or name). The web does not sort or filter the lists, except picking the earliest `nextDeparture.startDate` among the four featured trips for the hero card (AC-4).
- Prices are shown as sent (`startingPrice`, `defaultPrice`, `savings`, `nextDeparture.price`); the web computes no price. The night count in "3 days, 2 nights" is display text only.
- `startDate` is a calendar date (`YYYY-MM-DD`) and goes through `formatCalendarDate`.

## Data and transaction behavior

- Server-side fetching in server components (skill `new-public-page`; Decision 1); no TanStack Query on this page and no client fetching. The page revalidates every five minutes (`export const revalidate = 300`), so visitors get a prerendered page and never wait for the API to wake up (Render free plan). A trip marked as featured at 10:00 shows by about 10:05.
- `getFeaturedTrips` and `getFeaturedDestinations` are cached per render with React `cache()`; the hero card and the trips section share the trips call.
- Each featured section is its own async component inside `Suspense`, so one slow or failed call does not hold up or break the others. A failed call renders that section's error state; it is not thrown to the route error boundary. A cached error page lasts at most one revalidation period.
- At build time (CI and Vercel) the API may be unreachable; the build must still pass and prerender `/` with the error states.
- The slideshow state (current photo, playing or paused) is client state only; it is not kept in the URL or storage.
- No mutations and no forms, so no double-submit concerns.
- Links use the API's enum values (`?category=friends_and_solo`), no mapping (M1 milestone note of November 9th, 2026).

## Authorization behavior

Not applicable: a public, indexed page. Every visitor, guest or signed in, sees the same content; the API endpoints are public.

## Error behavior

- Featured trips: loading, empty and error states as in AC-7. Featured destinations: AC-8.
- The error states show the web's own visitor-friendly wording from the mockup, not the API's message (no form here, so no field errors). The underlying `ApiError` is not shown.
- Network failure, 5xx and 429 from these GET endpoints all show the section's error state.
- A trip or destination photo that is `null`, or whose host is not in `IMAGE_HOSTS` (today's seed uses `cdn.example.com`), shows a neutral muted block with a mountain icon (`aria-hidden`). It never reaches `next/image`, so an unknown host cannot crash the page.
- The hero card (AC-4) silently hides on error; the trips section shows the error.
- 401, 403, 404 and 409: not applicable (public list endpoints).

## Observability behavior

- No analytics events in this slice.
- Server-side failures of the two calls are logged once with the operation name and status (no personal data; the API returns none here).
- No console errors or hydration warnings on `/` (checked in AC-12). Autoplay starts only after hydration, so server and client HTML match.

## Mockup reference

- `docs/design/mockups/m1-01-landing.html`: hero and slideshow (lines 356 to 479), audience tiles (481 to 626), featured trips with states (628 to 871; the "Mockup only" state switcher is not built), featured destinations (873 to 954), services (956 to 1036), how it works (1038 to 1097), reviews (1099 to 1153), contact strip (1155 to 1197; phone links differ, AC-10). Slideshow behaviour: `docs/design/mockups/mockup.js` `initSlideshow`.
- `docs/design/DESIGN.md` "Hero slideshow" and the card, badge, skeleton and empty-state components.

## Decisions (owner, November 9th, 2026)

1. Data loading: server fetching with a five-minute revalidation (recommended option).
2. API photos (recommended; accepted with the spec approval): the web allows image hosts from one list, `IMAGE_HOSTS`, starting with the live site `turacoventures.vercel.app`, and serves the placeholder photos from `public/images/web/`. The API's starter seed then points its photo URLs at them (for example `https://turacoventures.vercel.app/images/web/trip-naran.jpg`), so `next/image` resizes them and the landing looks like the mockup. Photos with no URL or another host show the neutral block (Error behavior). When M3 chooses Supabase Storage or Cloudflare R2, that host joins `IMAGE_HOSTS` and real uploads replace the seed photos. The seed change is a small API task.
3. Hero card duration: "3 days, 2 nights".
4. Embla now: the hotel and vehicle cards (M1-05) need swipeable carousels and the hero photos will change, so the app uses one approach everywhere, the shadcn Carousel on Embla. New dependencies: `embla-carousel-react`, `embla-carousel-fade` and `embla-carousel-autoplay`, all 8.6.0, MIT, React 19 supported.
5. Contact numbers: +92 305 3554532 takes WhatsApp only and stays the main WhatsApp number; +92 330 5978097 takes calls and WhatsApp. A `tel:` link never uses +92 305 3554532. Recorded in the M1 milestone, `requirements-full.md`, `docs/PROGRESS.md` (decision and mockup follow-up) and notes in specs M0-04 and M0-07.
6. Featured destinations with nothing to show: "Destinations are coming soon" (recommended option); errors follow the trips pattern.

## Assumptions

- Four featured trips and five featured destinations, as in the mockup grids. Fewer still render; the destination grid keeps the first tile large.
- Section copy (headings, lines, steps, included items, review texts, service bullets) is static and lives in the section component that shows it; only values reused across pages go to `src/lib/constants.ts`.
- The hero highlights ("Departures every Thursday" and the others) are static copy, not API data.
- The trip card's place line is "<destination>, <region label>" for every trip (the mockup sometimes shows the region only); with no `primaryDestination` it is left out.
- Region labels on cards use the mockup's short "KPK"; the destinations filter (M1-03) may use the long name.
- The trip card has no "From" before the price, as in the mockup ("PKR 16,500 / person").
- Hero photos are local files (`public/images/web/`), not API data.
- The empty-state line for destinations is new copy (the mockup has none); the owner may change the wording.

## Open questions

None. Follow-up for the API repo (Decision 2): a small seed change pointing photo URLs at `https://turacoventures.vercel.app/images/web/...`, after this slice is deployed so the files exist.

## Implementation notes (November 9th, 2026)

- Files as built, where they differ from the plan above: `LandingSection.tsx` (the section frame: eyebrow, h2, aside, `py-section`, muted tone, `aria-busy`) is shared by the landing sections. `FeaturedTrips.tsx` and `FeaturedDestinations.tsx` render the whole section (the "See all" links show in every state) and export their frame for the skeletons; `FeaturedDestinationsSkeleton.tsx` is its own file. Each skeleton is the page's `Suspense` fallback.
- `src/lib/constants.ts` also has `CALL_NUMBER`, `CALL_LINK`, `CUSTOM_TRIP_ITEM` (the seventh category, for leads only), `tripDetailLink`, `destinationDetailLink` and the `Region` and `TripCategory` types, inferred from the generated zod schemas (shared components may not import `@/lib/api`).
- `src/app/_components/ui/carousel.tsx`: `CarouselContent` takes `viewportClassName`; the scroll state is read from Embla while rendering and refreshed on its events (the CLI version set state inside an effect, which ESLint `react-hooks/set-state-in-effect` rejects).
- Link names that join visible and screen-reader text ("WhatsApp +92 305 3554532", "Get a quote for transport") use `aria-label`: the accessibility tree trims the space at the edge of a hidden span.
- `src/types/schemas.test.ts` (M0-03): the endpoint list test now compares in one format and order, because the generator writes `:slug` and sorts by path; with health as the only endpoint the difference did not show.
- `.maestro/01_home/hm01_home_smoke.yaml`: the footer is found by its year line, because the hero also shows "Explore".

## Test evidence

Plan, then results:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL) | `src/app/_components/layout/SiteHeader/index.test.tsx` | `uses the overlay header on the home page and turns solid after scrolling`, `keeps the solid header on other routes` |
| AC-2 | Component (RTL) | `src/app/(public)/_components/Hero.test.tsx` | `shows the heading, intro, quote and WhatsApp links and three highlights` |
| AC-3 | Hook (renderHook on a real Embla carousel, fake timers) | `src/hooks/use-slideshow.test.tsx` | `plays every 7 seconds and wraps after the last slide`, `jumps to a chosen slide`, `stops while paused and plays again`, `starts paused with reduced motion` |
| AC-3 | Component (RTL, fake timers) | `src/app/(public)/_components/HeroSlideshow.test.tsx` | `renders one slide button per HERO_SLIDES photo and marks the current one`, `jumps to a chosen photo and shows its caption`, `toggles Pause slideshow and Play slideshow with aria-pressed`, `loads only the first photo eagerly` |
| AC-4 | Unit (Vitest) | `src/lib/utils.test.ts` | `formatDuration: 3 days, 2 nights; 1 day` |
| AC-4 | Component (RTL) | `src/app/(public)/_components/NextDepartureCard.test.tsx` | `shows the trip with the earliest next departure`, `shows Price on request for a hidden price`, `renders nothing without a next departure` |
| AC-5 | Component (RTL) | `src/app/(public)/_components/AudienceTiles.test.tsx` | `lists seven tiles in order with API category links`, `links the custom trip tile to the quote form` |
| AC-6 | Component (RTL) | `src/app/_components/shared/TripCard.test.tsx` | `shows price per person, place, facts and title link`, `shows Flexible dates and Price on request`, `prefers savings, then next departure, then the card note` |
| AC-6 | Unit + component | `src/lib/utils.test.ts`, `src/app/_components/shared/RemotePhoto.test.tsx` | `isAllowedImageUrl accepts listed hosts only`, `shows the neutral block for null or an unknown host` |
| AC-6, AC-7 | Component (RTL + MSW) | `src/app/(public)/_components/FeaturedTrips.test.tsx` | `requests featured trips and lists them`, `shows the empty state`, `shows the error alert with Try again`, `always links to all trips` |
| AC-7 | Component (RTL) | `src/app/(public)/_components/FeaturedTripsSkeleton.test.tsx` | `announces Loading trips and is busy` |
| AC-8 | Component (RTL) | `src/app/_components/shared/DestinationTile.test.tsx` | `shows name, region and trip count`, `shows the best season on the large tile`, `says 1 trip for one` |
| AC-8 | Component (RTL + MSW) | `src/app/(public)/_components/FeaturedDestinations.test.tsx` | `requests featured destinations and links each tile`, `shows Loading destinations`, `shows Destinations are coming soon`, `shows the error alert with Try again` |
| AC-9 | Component (RTL) | `ServicesSection.test.tsx`, `HowItWorks.test.tsx`, `SampleReviews.test.tsx`, `ContactStrip.test.tsx` in `src/app/(public)/_components/` | links and texts per section; reviews marked as samples with formatted dates |
| AC-10 | Component (RTL) | `src/app/(public)/_components/ContactStrip.test.tsx`, `src/app/_components/layout/SiteFooter.test.tsx` | `links the WhatsApp-only number to wa.me and the call number to tel:` (footer test changed first, red) |
| AC-11 | Unit (Vitest, node) | `src/app/(public)/page.test.tsx` | `exports the landing title, description and canonical URL`, `revalidates the featured content every five minutes` (the section order is checked in the visual check and the Maestro flow: async server components do not render in jsdom) |
| AC-12 | Visual (Playwright MCP), E2E (Maestro), repo checks | `.maestro/01_home/hm01_home_smoke.yaml`, skill `visual-check` | 375 and 1280 px in light and dark; smoke flow green locally and in CI; lint, format, typecheck, test, build |

Red (each test seen failing for the missing behaviour; new components first as stubs that render nothing):

- Batch 1 (helpers, tokens, footer, header): 8 failed, 29 passed. `formatDuration is not a function`, `isAllowedImageUrl is not a function`, `--spacing-section: expected undefined`, `bg-topo ... expected undefined`, footer `Unable to find ... link "WhatsApp +92 305 3554532"`, header `data-overlay ... "true"`.
- Batch 2 (TripCard, DestinationTile, RemotePhoto): 8 failed, 2 passed (the "nothing shown" cases pass on an empty stub).
- Batch 3 (use-slideshow, HeroSlideshow): 10 failed.
- Batch 4 (Hero, NextDepartureCard, AudienceTiles, FeaturedTrips, skeletons, FeaturedDestinations, static sections, page metadata): 20 failed, 9 passed (the "renders nothing" and earlier tests).

Green (November 9th, 2026): `npm test` 55 files, 185 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` passes (`/` prerendered, revalidate 5m). Against the local API (no featured trips, five featured destinations with `picsum.photos` seed photos), `/` renders every section, the trips empty state and the destination tiles with the neutral photo block.

Not yet done (AC-12): the 375 and 1280 px screenshots (the Playwright MCP is not available in this session) and the Maestro run (the CLI is not installed on this machine; the pull request's `e2e` job runs the flow).

AC-12 visual check, November 15th, 2026 (`main` at `9693e5b`, `npm run dev` against the local API): Playwright (`playwright-core` 1.64 alpha, the build the pinned `@playwright/mcp@0.0.83` uses, headless Chromium 1248, driven by a script because the MCP tools load only at session start) took the top, scrolled and full-page screenshots of `/` and full-page screenshots of `m1-01-landing.html` at 375 x 812 and 1280 x 800 in light and dark (under the ignored `.playwright-mcp/m1-01/`).

- Pass: every section is there and in the mockup's order (hero, audience tiles, featured trips, featured destinations, transport and hotels, how it works, reviews, contact strip, footer); the layout, spacing, colours and type match at both widths in both themes.
- Pass: the header is transparent over the hero and turns solid (95 % sand in light, 95 % navy in dark) after scrolling.
- Pass: no sideways scroll (`scrollWidth` 375 and 1280); no console errors or hydration warnings in any of the four runs; `h1` in Fraunces, body in Barlow.
- Pass (AC-10): +92 305 3554532 is a WhatsApp link only (`wa.me/923053554532`), +92 330 5978097 is the only call link (`tel:+923305978097`, "Call or WhatsApp").
- Pass: every visible control is at least 44 px, except the "Skip to content" link (32 x 24), which sits off screen until a keyboard focuses it.
- Data, not a defect: the local API has no published trips, so the hero has no "Next group departure" card and featured trips shows the empty state ("No group departures right now"), which matches the mockup's Empty state; the loaded trip cards were not compared. Destination tiles show the neutral block because the API seed still uses `picsum.photos` (the open API follow-up). Re-checked the same day with seven published trips (see below).
- Expected differences: the footer line drops "Domestic" (M1-07), and the round "N" button at the bottom left is the Next.js dev indicator (development only).

AC-12 trip parts, November 15th, 2026 (after the owner reset and re-seeded `turaco_dev`; Playwright (`playwright-core` 1.64 alpha, the build the pinned `@playwright/mcp@0.0.83` uses, headless Chromium 1248, driven by a script), `/` at 375 x 812 and 1280 x 800, light and dark, under `.playwright-mcp/m1-04/`):

- Pass: the hero shows the "Next group departure" card (Naran Kaghan Family Getaway, departs December 3rd, 2026, 4 days, 3 nights, PKR 52,000, "View trip"); "Featured trips" shows three trip cards in the mockup's style (badge, price tag, region line, days, start city, best months, next date or saving); no console errors or hydration warnings.
- Difference to judge: in the four-column "Featured trips" grid the "Best" months wrap to three lines ("September / to / November"); the mockup's short form "May-Sep" fits on one.
- Minor: the hero card's "View trip" link is 36 px tall (under 44 px).
- Data shape: three featured trips and four featured destinations leave one empty slot in each grid; the mockup shows four and five.

