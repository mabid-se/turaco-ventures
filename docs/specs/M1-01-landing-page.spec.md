# M1-01 Landing page

Status: draft
Repo: web
Related spec: none called in this slice (the page uses sample data, decisions 1 and 4). Later wiring uses API M1-01 (public destinations) and M1-02 (public trips), both implemented, once the API card fields slice and API M1-06 (seed starter content) exist. API M1-04 (quote requests, approved November 6th, 2026, in progress) defines the `requestType` and `category` values the quote links carry. Builds on web M0-03, M0-04, M0-05 and the approved mockup from M0-07.
Drafted: November 5th, 2026. Revision 1: November 6th, 2026 (owner answers, backend check). Revision 2: November 6th, 2026 (one API for card fields, sample trips, server fetching, SEO).

## Goal

Replace the placeholder home page at `/` with the approved landing page from `docs/design/mockups/m1-01-landing.html`, fully prerendered and built for search engines. The page has:
- a photo hero under the transparent header
- trip category tiles
- featured trips and featured destinations (the mockup's sample data for now)
- the static sections: services, how it works, sample reviews and the contact strip

Every section points visitors to a trip, a destination, WhatsApp or the quote form.

## Non-goals

- No API calls in this slice. Featured trips and destinations use the mockup's sample data until the API sends every card field and has content (decisions 1, 4 and 6). That wiring is a later change to this spec (Prompt C), tracked in `docs/PROGRESS.md` under "Left".
- No API client sync (`npm run generate:type`) in this slice; the wiring change does it.
- No quote form, quick-quote dialog or lead submission (web M1-05 and M1-06). The page only links to `/request-quote` with a preset (Assumptions).
- No `/trips`, `/destinations`, `/hotels`, `/transport`, `/about` or `/contact` pages. Their links show the default 404 until their slices ship.
- No real customer reviews. The two reviews stay sample reviews with the "Sample reviews" badge until M5.
- Site-wide SEO stays in M1-07: `sitemap.xml`, `robots.txt`, structured data for trips, Open Graph images for the other pages, privacy and terms. This slice does the landing page's own SEO (AC-8, AC-9).
- No analytics events (no tool chosen).
- No changes to `docs/design/mockups` and no new npm dependencies. New design tokens only if a mockup class has no app equivalent; then the AGENTS.md token rule applies.

## Acceptance criteria

AC-1 (Hero and overlay header)
Given a visitor opens `/`,
When the page renders,
Then `/` is in `OVERLAY_HEADER_ROUTES`, so the header starts in overlay mode (`data-overlay="true"`, `data-solid="false"`) and turns solid after 8 px of scrolling (M0-04 AC-6). The hero shows:
- the eyebrow "Explore" and one `h1` "The mountains are calling you"
- the intro text
- a "Request a quote" link to `/request-quote` and a "Chat on WhatsApp" link to `WHATSAPP_LINK`
- the three facts: "Departures every Thursday", "Pickup from Islamabad" and "Guide and first aid on every trip"

AC-2 (Hero slideshow)
Given the hero carousel (`aria-roledescription="carousel"`, named "Destination photos") with four photos (Hunza Valley, Saif-ul-Malook Lake, Fairy Meadows, forest valley),
When 7 seconds pass, or the visitor presses "Show photo n: <place>",
Then:
- that photo becomes active, its button has `aria-current="true"` (the others `false`), and the location caption changes to match it
- "Pause slideshow" stops the timer and becomes "Play slideshow" with `aria-pressed="true"`
- when `prefers-reduced-motion: reduce` matches, the slideshow does not advance by itself, but the buttons still work
- only the first photo loads eagerly with high priority; the others load lazily

AC-3 (Next group departure card)
Given the sample trip with the nearest `nextDeparture` (Naran, Kaghan & Babusar Top),
When the hero renders,
Then a card shows:
- "Next group departure", the trip title and the "Every Thursday" badge
- "Departs" with "December 3rd, 2026" (through `formatCalendarDate`)
- "Duration" with "3 days, 2 nights"
- "Per person" with "PKR 16,500" (through `MoneyText`)
- a "View trip" link to `/trips/naran-kaghan-babusar`

With no trip that has a `nextDeparture`, the card is not shown and the hero text keeps its layout.

AC-4 (Who we travel with)
Given the "Trips for every kind of traveller" section,
When it renders,
Then it shows seven tiles in the mockup order:
- Six link to `/trips?category=<value>` with the API's enum values: `students`, `families`, `honeymoon`, `friends_and_solo`, `corporate` and `visitors_from_abroad`.
- The wide seventh tile, "Custom trip", links to `/request-quote?need=trip&category=custom`.

Tile photos are decorative (`alt=""`), and each link's accessible name is the tile title.

AC-5 (Featured trips, sample data)
Given the four sample trips of the mockup (`SAMPLE_FEATURED_TRIPS`, see Sample data),
When the "Featured trips" section renders,
Then each trip is a `TripCard` with:
- its photo with alt text
- the schedule badge ("Every Thursday", "One-day tour" or "Flexible dates")
- the price through `MoneyText` with "/ person", or "Price on request" when the price is hidden
- the destination eyebrow
- the title as a link to `/trips/{slug}` that covers the card
- "Days", "From" and "Best"
- one footer line: "Next: <date>" when there is a next departure, else "Save PKR 500" with "was PKR 17,000" when there is a saving, else the card note ("Custom groups of 10 or more")

The footer line is chosen with a lookup or early returns, not nested ternaries. A "See all trips" link to `/trips` follows the list. `TripCard` takes its fields as props shaped like the planned API fields, so the wiring change only replaces the data source.

AC-6 (Featured destinations, sample data)
Given the five sample destinations (`SAMPLE_FEATURED_DESTINATIONS`, see Sample data),
When the "Featured destinations" section renders,
Then they show in the mockup grid: the first as the large tile with the "Best April to October" badge, the others as small tiles. Each tile shows its photo, name and "<region> · <n> trips". Each tile links to `/destinations/{slug}`, and "All destinations" links to `/destinations`. The tile view takes its items as props.

AC-7 (Static sections)
Given the page,
When it renders,
Then it shows, in the mockup order after featured destinations:
- **Transport and hotels, booked for you:** "View vehicles" (`/transport`), "Get a quote for transport" (`/request-quote?need=transport`), "View hotels" (`/hotels`) and "Get a quote for hotels" (`/request-quote?need=hotel`).
- **How it works:** three numbered steps, the "Included on every group trip" chips and a "Start your quote" link.
- **Sample reviews:** the "Sample reviews" badge, two reviews with "5 out of 5 stars" labels, and dates through `formatCalendarDate`.
- **Contact strip:** "Request a quote", both numbers as WhatsApp links, and the Facebook and Instagram links.

Contact details come from `src/lib/constants.ts`, never hard-coded in components.

AC-8 (Search metadata and structured data)
Given `/` is built,
When its HTML is read,
Then it has:
- the approved title (decision 3, Open question 2) and the approved meta description (Open question 1)
- a canonical link to the site URL: `metadataBase` is set from `SITE_URL` in the root layout, and the page sets `alternates.canonical: '/'`
- Open Graph tags: `og:title`, `og:description`, `og:url`, `og:site_name` "Turaco Ventures", `og:locale` `en_PK`, `og:type` `website`, and `og:image` from the hero photo (1200 x 630 crop with alt text)
- `twitter:card` `summary_large_image`
- one JSON-LD `TravelAgency` script (name, url, logo, image, description, both phone numbers, the office address as a `PostalAddress` in Islamabad, PK, `areaServed` Pakistan, and `sameAs` with Facebook and Instagram), escaped as the Next.js JSON-LD guide shows (`<` as `<`)
- no `noindex`

AC-9 (Search-friendly HTML and speed)
Given `npm run build`,
When the build output and the page are checked,
Then:
- `/` is a static route (prerendered, `○` in the build output), and every text and link on the page is in the first HTML; only the slideshow timer and the theme need JavaScript
- there is exactly one `h1`, each section is a `section` labelled by its `h2`, card titles are `h3`, and headings never skip a level
- every internal link is a real `<a href>` (`next/link`), and link texts say where they go (no bare "click here"; "Get a quote" links carry a screen-reader suffix)
- all photos use `next/image` with `alt` text, or `alt=""` for decorative ones; they have a `sizes` attribute that matches the grid, and fixed aspect ratios, so nothing shifts while loading
- only the first hero photo has `priority`, and the fonts stay on `next/font`
- Lighthouse on a phone profile, against `npm run build` and `npm run start`, scores performance 90 or more, SEO 100, accessibility 95 or more and best practices 95 or more

AC-10 (Responsive, visual match and checks)
Given `npm run dev`,
When `/` is screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`),
Then:
- it matches `m1-01-landing.html`, apart from the decided differences (full office address; the future sample date)
- there is no sideways scrolling, and tap targets are at least 44 px
- the Maestro smoke flow `hm01_home_smoke.yaml` checks the hero heading instead of the removed placeholder text
- `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, and no hand-written file has more than 200 lines

## Affected modules

- Route: `src/app/(public)/page.tsx`: metadata, the JSON-LD script and the section order (server component).
- Root layout: `src/app/layout.tsx`: `metadataBase: new URL(SITE_URL)` and the site-wide Open Graph defaults (`siteName`, `locale`).
- Home-only components in `src/app/(public)/_components/` (new; other public routes get their own `_components` folders):
  - `HeroSection.tsx`, `HeroSlideshow.tsx` (client: timer, pause, reduced motion) and `NextDepartureCard.tsx`
  - `AudienceTiles.tsx`
  - `FeaturedTrips.tsx` and `FeaturedDestinations.tsx` (props: their items)
  - `ServicesSection.tsx`, `HowItWorks.tsx`, `SampleReviews.tsx` and `ContactStrip.tsx`
- Shared (props in, JSX out): `src/app/_components/shared/TripCard.tsx`, with its props type `TripCardItem` as a named export. The trips list (web M1-04) and destination page (web M1-03) mockups use the same card. `MoneyText` is reused.
- `src/lib/constants.ts`:
  - `SITE_URL` (`https://turacoventures.vercel.app` until a domain is bought, decision 9)
  - add `/` to `OVERLAY_HEADER_ROUTES`
  - `HERO_SLIDES`, `TRIP_CATEGORY_TILES`, `SAMPLE_FEATURED_TRIPS`, `SAMPLE_FEATURED_DESTINATIONS`, `HOW_IT_WORKS_STEPS`, `SAMPLE_REVIEWS` and the request-quote preset links
  - the updated `SITE_DESCRIPTION`

  If the file nears a readable limit, the sample data may move to `src/lib/sample-content.ts`. One file, deleted when the API wiring lands.
- `src/app/_components/layout/SiteHeader/index.test.tsx`: the overlay mode test that M0-04 left for this slice.
- Static photos: `public/images/web/` gets copies of the mockup placeholder photos the page uses, with `CREDITS.md` (decision 2). The Open Graph image is a 1200 x 630 JPEG crop of the hero photo.
- `.maestro/01_home/hm01_home_smoke.yaml`: the last check changes from the placeholder text to the hero heading.
- `docs/PROGRESS.md`: M1-01 under Next, and the sample data under "Left".

## API contract

Not applicable in this slice: no endpoint is called (decisions 1 and 4).

For the later wiring (owner decision 4: one API decides every card field), API M1-07 (`turaco-api/docs/specs/M1-07-public-card-fields-and-types.spec.md`, draft, November 6th, 2026) adds these to the list items:

| List item | Fields to add | Shown as |
| --- | --- | --- |
| `PublicTripListItemDto` | `primaryDestination { name, slug, region }` | eyebrow "Kaghan Valley, KPK" |
| | `bestSeason` (short text) | "Best: May–Sep" |
| | `nextDeparture { startDate, price }` or null | "Next: December 3rd, 2026" and the hero card |
| | `savings` (PKR) or null, next to the existing `defaultPrice` | "Save PKR 500 / was PKR 17,000" |
| | `cardNote` or null | "Custom groups of 10 or more" |
| `PublicDestinationListItemDto` | `bestSeason`, `tripCount` | "Best April to October", "3 trips" |

The same API slice fixes the 11 wrongly typed fields in `openapi.json` (listed in API M1-07 AC-8 and under "Left" in `PROGRESS.md`). It is built before API M1-06, so the seed fills the new fields. The wiring change then calls `listPublicTrips` (`featured=true`, `pageSize=4`) and `listPublicDestinations` (`featured=true`, `pageSize=5`).

## Data and transaction behavior

- Read only, and nothing is saved. Sample data are typed constants shaped like the planned API fields.
- No query keys and no client fetching in this slice. The whole page is prerendered at build time.
- Fetching later (decision 5, option B): the wiring change fetches on the server in the page, with time-based revalidation, so the trip and destination links are in the first HTML. It keeps the last good page when the API is slow or asleep (Render free plan), and falls back to the empty state when no page was ever built. The implementation reads `node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md` first.
- Prices and dates go only through `MoneyText`, `formatPKR` and `formatCalendarDate`. "3 days, 2 nights" comes from `durationDays` (nights = days - 1; "1 day" for one-day tours). The savings amount is data, not calculated in the card.
- No URL state. Links carry the API's enum values.

## Authorization behavior

Not applicable: a public page, the same for guests and signed-in users.

## Error behavior

- No loading, empty or error states in this slice: the data is static, so nothing can fail at runtime. The mockup's four trip states (loading, empty, error) are built with the API wiring, where they apply.
- An unknown footer variant shows no footer line, never an empty element.
- Photos are local files; a missing file fails the build check (`next/image` with static imports or a test that every sample path exists in `public/`).

## Observability behavior

- No analytics events (no tool chosen). `whatsapp_click` and `quote_cta_click` are candidates for later.
- No console errors or hydration warnings on `/` in light and dark (checked in AC-10). The slideshow starts its timer only after hydration.
- No personal data. Sample reviews and sample content are marked as samples in the code (`SAMPLE_` names) and in `PROGRESS.md`.

## Mockup reference

- `docs/design/mockups/m1-01-landing.html`:
  - hero and slideshow: lines 356 to 479
  - "Who we travel with": 481 to 626
  - featured trips: 628 to 871 (only the "Loaded" state now)
  - featured destinations: 873 to 954
  - services: 956 to 1036
  - how it works: 1038 to 1097
  - sample reviews: 1099 to 1153
  - contact strip: 1155 to 1196

  The header and footer are already built (M0-04).
- The mockup's "Preview state" tabs and "Mockup only" badge are not built.
- DESIGN.md: "Components" (cards, badges, carousel), "Motion" (reduced motion) and "Imagery".

## Sample data

From the mockup. Dates moved to the future: the mockup's October 29th, 2026 has passed, so it is now Thursday, December 3rd, 2026. Slugs are proposed for the API M1-06 seed so that links keep working.

| Trip (slug) | Eyebrow | Badge | Price | Days | Best | Footer |
| --- | --- | --- | --- | --- | --- | --- |
| Naran, Kaghan & Babusar Top (`naran-kaghan-babusar`) | Kaghan Valley, KPK | Every Thursday | PKR 16,500 | 3 | May–Sep | Next: December 3rd, 2026 |
| Neelum Valley: Keran, Sharda & Arang Kel (`neelum-valley-keran-sharda`) | Azad Kashmir | Every Thursday | PKR 16,500 | 3 | May–Sep | Save PKR 500, was PKR 17,000 |
| Ayubia Pipeline & Mushkpuri Top (`ayubia-mushkpuri`) | Galyat, KPK | One-day tour | PKR 4,000 | 1 | All year | Next: December 3rd, 2026 |
| Skardu, Shigar & Deosai Plains (`skardu-shigar-deosai`) | Gilgit-Baltistan | Flexible dates | Price on request | 6 | Jun–Sep | Custom groups of 10 or more |

| Destination (slug) | Line | Tile |
| --- | --- | --- |
| Hunza Valley (`hunza-valley`) | Gilgit-Baltistan · 3 trips | large, "Best April to October" |
| Skardu (`skardu`) | Gilgit-Baltistan · 2 trips | small |
| Neelum Valley (`neelum-valley`) | Azad Kashmir · 4 trips | small |
| Swat Valley (`swat-valley`) | KPK · 3 trips | small |
| Kumrat Valley (`kumrat-valley`) | KPK · 2 trips | small |

## Decisions (owner, November 6th, 2026)

1. Featured destinations use the same dummy destinations as the mockup; the API is integrated later.
2. The photos are not final: the current placeholder photos ship (with `CREDITS.md`) and are replaced file for file later.
3. Page title "Turaco Ventures". The description is drafted by the agent and approved by the owner (Open question 1). Whether the title adds what the site offers is Open question 2.
4. One API decides every card field: the trip card is the same everywhere, and its data comes from the list endpoint alone (no extra detail calls). The API adds the missing fields (API contract).
5. Fetching, once wired: option B, on the server with revalidation.
6. Featured trips also use sample data ("Use dummy"). Every piece of sample data is tracked in `docs/PROGRESS.md` under "Left", with what replaces it and when.
7. SEO is a priority: the page must be highly search-friendly and fast (AC-8, AC-9).

## Assumptions

Status after the backend check on November 6th, 2026.

**Verified** (against the API repo's `docs/PROGRESS.md`, its specs M1-01 to M1-04, `openapi.json` on `main`, and the web mockups):
- **The API has endpoints but no content.** The only seed is system settings, and starter content is API M1-06 (not built). This is why the page uses sample data for now.
- **Quote presets** `?need=trip|hotel|transport&category=<value>` are the values the approved `m1-08-request-quote.html` lists ("The app reads the same values"). They match the API's `requestType` and `category` in API M1-04.
- **Trip category and region enum values** match the API's (listed in AC-4 and in the API M1-01 spec).
- **Prices:** `startingPrice` and `defaultPrice` are `null` when the trip's price is not public (API M1-02), which the card shows as "Price on request".
- **Departures:** only future `scheduled` departures are public (API M1-02), so the first one is the next departure.
- **CORS** allows `https://turacoventures.vercel.app` (API M0-07 live), which matters for the later wiring.

**Not verifiable yet, still assumptions:**
- The sample slugs (Sample data). Nothing is seeded, so they are proposals for API M1-06.
- The region text on the sample tiles keeps the mockup's "KPK". API data later uses a label lookup ("Khyber Pakhtunkhwa"), which web M1-03 confirms.
- The contact strip's second number (+92 330 5978097) is a WhatsApp link, as in the mockup. Please confirm the number is on WhatsApp. The footer keeps `tel:` links (M0-04).
- `SITE_URL` is `https://turacoventures.vercel.app` until a domain is bought (decision 9).
- The fixed copy (hero, facts, steps, services bullets, reviews) is the approved mockup text.

## Later decisions (owner, November 6th, 2026)

8. The card fields and the type fix are one API slice, API M1-07, aligned in the API repo (spec draft, milestone line, `PROGRESS.md`). It is built after API M1-04 and before API M1-06.
9. The domain is switched later; `SITE_URL` is one constant.
10. File storage (Cloudflare R2 or Supabase Storage) stays undecided until M3 photo uploads; M1 needs none.
11. Option B (server fetching with revalidation) also applies when the API is wired.

## Dependencies

- None to start: no API, no new package.
- For AC-9: Lighthouse runs through Chrome DevTools or a one-off `npx lighthouse` (STANDARDS 13.1 allows one-off CLIs; nothing is added to `package.json`).

## Open questions

1. **Page description:** the owner was not satisfied with the earlier options; new options are in the reply of November 6th, 2026.
2. **Title:** the `<title>` shows in the browser tab, as the headline of the Google result, in bookmarks, and as the default heading of a shared link (WhatsApp, Facebook). It is not shown on the page. Keep "Turaco Ventures", or add what the site offers (options in the same reply)?

## Test evidence

Plan (red and green results are added during implementation):

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL) | `src/app/_components/layout/SiteHeader/index.test.tsx` | `uses the overlay header on / and turns solid after scrolling` |
| AC-1 | Component (RTL) | `src/app/(public)/_components/HeroSection.test.tsx` | `shows the heading, both calls to action and the three facts` |
| AC-2 | Component (RTL, fake timers) | `src/app/(public)/_components/HeroSlideshow.test.tsx` | `advances every 7 seconds and moves aria-current and the caption`, `jumps to a photo from its button`, `pauses and resumes with aria-pressed`, `does not advance with reduced motion` |
| AC-3 | Component (RTL) | `src/app/(public)/_components/NextDepartureCard.test.tsx` | `shows the nearest departure with date, duration, price and trip link`, `renders nothing without a next departure` |
| AC-4 | Component (RTL) | `src/app/(public)/_components/AudienceTiles.test.tsx` | `links six tiles to trips by API category and the custom tile to the quote form` |
| AC-5 | Component (RTL) | `src/app/_components/shared/TripCard.test.tsx` | `shows photo, badge, price, eyebrow, days, start city and season and links to the trip`, `shows Price on request when the price is hidden`, `shows the next date, else the saving, else the note` |
| AC-5 | Component (RTL) | `src/app/(public)/_components/FeaturedTrips.test.tsx` | `lists the four sample trips and links to all trips` |
| AC-6 | Component (RTL) | `src/app/(public)/_components/FeaturedDestinations.test.tsx` | `shows the large first tile with its badge and four small tiles linked by slug` |
| AC-7 | Component (RTL) | `ServicesSection.test.tsx`, `HowItWorks.test.tsx`, `SampleReviews.test.tsx`, `ContactStrip.test.tsx` in `src/app/(public)/_components/` | links and texts per section; reviews marked as samples with formatted dates |
| AC-8 | Unit (Vitest) | `src/app/(public)/page.test.tsx` | `exports title, description, canonical, Open Graph and Twitter metadata`, `renders one escaped TravelAgency JSON-LD script` |
| AC-8 | Unit (Vitest) | `src/app/layout.test.tsx` | `sets metadataBase from SITE_URL` |
| AC-9 | Component (RTL) | `src/app/(public)/page.test.tsx` | `renders one h1 and labelled sections in mockup order without skipped heading levels`, `gives every image alt text` |
| AC-9 | Unit (Vitest) | `src/lib/constants.test.ts` (or the sample data test) | `every sample photo path exists in public/` |
| AC-9 | Manual | Lighthouse (phone profile) and the build output | scores recorded here; `/` listed as static |
| AC-10 | Manual (skill `visual-check`) | screenshots | 375 and 1280 px, light and dark |
| AC-10 | E2E (Maestro) | `.maestro/01_home/hm01_home_smoke.yaml` | home smoke checks the hero heading |
| AC-10 | Commands | n/a | lint, format:check, typecheck, test, build |
