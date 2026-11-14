# M1-07 SEO and legal pages

Status: approved
Repo: web
Related spec: none in the API (no API change). Reads the public endpoints the API built in M1-01 to M1-08 (`GET /api/v1/public/destinations`, `GET /api/v1/public/destinations/{slug}`, `GET /api/v1/public/trips`, `GET /api/v1/public/trips/{slug}`). Builds on web M0-03 (API client), M0-04 (the footer's Privacy and Terms links, the header modes), M1-01 to M1-06 (every public page's title, description and canonical URL; `src/lib/api/public.ts`; the contact page's navy title band and `ContactDetails`).
Drafted: November 15th, 2026 (Prompt A). Revised November 15th, 2026: owner answers to Q1 to Q5 (the terms come from the owner's existing terms, `docs/reference/trip-terms-original.md`); search titles and descriptions rewritten for search (owner note, AC-11); Q6 answered (notes `docs/specs/M1-07-seo-and-legal-pages-notes.md`). Approved: November 15th, 2026 (owner).

## Goal

Finish the search and sharing side of the public website: search titles and descriptions written for the words people type (tours from all over Pakistan, every kind of trip), one metadata helper that gives every public page its Open Graph and Twitter card (with a default 1200 x 630 image that WhatsApp shows), `robots.txt`, `sitemap.xml` with every published destination and trip, JSON-LD structured data for trips, destinations and the company, and the two missing public pages `/privacy` and `/terms` that the footer already links to.

## Non-goals

- No change to canonical URLs, page headings (`h1`) or page text: only the search title and description in the page metadata change (AC-11).
- No mention of international trips in titles or descriptions until the first international trip is listed (Assumption A8).
- No generated Open Graph images (`opengraph-image.tsx` with `ImageResponse` needs the `style` prop, which the code rules forbid). One static default image, and the API photo on detail pages.
- No sitemap entries for query-string views (`/trips?category=families`, `/hotels?destination=hunza-valley`): the canonical list pages cover them.
- No `lastModified`, `changeFrequency` or `priority` in the sitemap: the API sends no update time, and search engines ignore the other two.
- No structured data for hotels and vehicles (they have no detail pages), no `BreadcrumbList`, no reviews or ratings (the landing reviews are samples until M5).
- No analytics, cookie banner or consent tool (none exist until M7-03; the privacy page says so).
- No `/admin`, `/account` or `/q/[token]` pages (M2, M4, M5). Their `noindex` is set by those slices; this slice only keeps crawlers out of them in `robots.txt`.
- No mockup for the legal pages (Decision Q4): they follow the approved contact page style. No change to `docs/design/mockups`.
- No performance work beyond what the metadata needs (Open question Q5).
- No new package. `schema-dts` (JSON-LD types) is not needed: the four JSON-LD shapes are small and typed in `src/lib/seo.ts`.
- No legal advice: the agent drafts plain-English text from the facts the owner gives; the owner (ideally with a lawyer) approves it before go-live.

## Acceptance criteria

AC-1 (One metadata helper for every public page)
Given any public page (`/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/hotels`, `/transport`, `/request-quote`, `/privacy`, `/terms`),
When its metadata is built through `pageMetadata({ title, description, path, image? })` in `src/lib/seo.ts`,
Then it has the title and description of AC-11, the same canonical URL as today, plus `openGraph` (type `website`, site name "Turaco Ventures", locale `en_PK`, the page's title, description and canonical URL, and one image with width, height and alt) and `twitter` (card `summary_large_image`, same title, description and image), and no `robots` entry (indexable). `metadataBase` is set once in the root layout from `NEXT_PUBLIC_SITE_URL` and removed from the pages, so every Open Graph URL and image is absolute.

AC-2 (Default sharing image)
Given a page without its own photo (every page except the two detail pages),
When it is shared (WhatsApp, Facebook, a search result),
Then its Open Graph and Twitter image is `/images/og/turaco-default.jpg`: a 1200 x 630 JPEG under 300 KB (WhatsApp drops larger previews), cut from `public/images/web/hero-hunza.jpg`, with the alt text "Hunza Valley in the mountains of northern Pakistan, with Turaco Ventures". The size and dimensions are checked by a test.

AC-3 (Detail pages share their own photo)
Given `/trips/[slug]` or `/destinations/[slug]` with at least one photo from the API,
When its metadata is built,
Then the Open Graph and Twitter image is the first photo's URL with its caption as alt (or the trip title / destination name when there is no caption); with no photos it falls back to the default image of AC-2. An unknown slug still returns no metadata, so the 404 page keeps Next's own `noindex`.

AC-4 (`robots.txt`)
Given `src/app/robots.ts`,
When it is requested in a Vercel Production build (`VERCEL_ENV=production`),
Then it allows `/`, disallows `/admin`, `/account`, `/q/`, `/status` and `/api/`, and points to `<NEXT_PUBLIC_SITE_URL>/sitemap.xml`;
and in every other build (Vercel previews, local, CI) it disallows `/` and has no sitemap line, so preview URLs are never crawled.

AC-5 (`sitemap.xml` content)
Given `src/app/sitemap.ts` and the API returning published destinations and trips,
When `/sitemap.xml` is requested,
Then it lists, as absolute URLs on `NEXT_PUBLIC_SITE_URL`, the ten fixed public pages (`/`, `/about`, `/contact`, `/destinations`, `/trips`, `/hotels`, `/transport`, `/request-quote`, `/privacy`, `/terms`, from the page links in `constants.ts`), then `/destinations/<slug>` for every published destination and `/trips/<slug>` for every published trip (each once, in the API order), and never `/status`. The sitemap is cached and refreshed every five minutes (`revalidate = 300`), like the pages.

AC-6 (`sitemap.xml` when the API fails)
Given the destinations or the trips call fails (API down at build time or later),
When the sitemap is built,
Then it still lists the ten fixed pages and every list that did load, leaves out only the failed list's detail URLs, logs the failure once through the existing `logFailure` (operation name and status, no personal data) and does not break the build.

AC-7 (Trip structured data)
Given `/trips/[slug]`,
When the page renders,
Then it contains one `<script type="application/ld+json">` with a schema.org `TouristTrip`: `name`, `description` (the page description), `url` (canonical, absolute), `image` (the photo URLs), `touristType` (the category labels, for example "Families"), `itinerary` (an `ItemList` of `TouristDestination` with each destination's name and absolute URL, in the trip's order) and `provider` (the `TravelAgency` of AC-8 by name and URL). When the trip shows a price (`startingPrice` not null) it adds `offers`: an `Offer` with `price`, `priceCurrency` "PKR", the trip URL and `availability` InStock; when the price is hidden there is no `offers`. Every `<` in the JSON is written as `<`, so text from the API cannot close the script tag.

AC-8 (Destination and company structured data)
Given `/destinations/[slug]`,
When the page renders,
Then it contains one JSON-LD `TouristDestination` with `name`, `description` (summary), `url`, `image`, `geo` (`GeoCoordinates`) only when the API sends latitude and longitude, and `includesAttraction` (each attraction as a `TouristAttraction` by name, in staff order);
and given `/`, the page contains one JSON-LD `TravelAgency` with name, absolute URL, logo (`LOGO_LIGHT`), description (`SITE_DESCRIPTION`), telephone `+923305978097` (the call number, never the WhatsApp-only one), `email` (`CONTACT_EMAIL`), `address` (`PostalAddress`: the office street, Islamabad, PK) and `sameAs` (Facebook and Instagram).

AC-9 (`/privacy` page)
Given `/privacy`,
When it renders,
Then it shows the contact page's navy title band under the overlay header (breadcrumb Home / Privacy policy, h1 "Privacy policy", a one-line intro and "Last updated: <date>" through `formatCalendarDate` of `LEGAL_UPDATED_ON` in `constants.ts`), an "On this page" navigation linking to every section, the sections of the privacy outline below as `h2` with plain-English text drafted by the agent (Decision Q1, with the owner's facts from Q2 and Q3), and a closing "Questions?" block with the WhatsApp link, the call link (the only `tel:`), the office address and the email `CONTACT_EMAIL` as a `mailto:` link (Decision Q3). It exports the title and description of AC-11, canonical `/privacy` and is indexable. `/privacy` joins `OVERLAY_HEADER_ROUTES`.

AC-10 (`/terms` page)
Given `/terms`,
When it renders,
Then it shows the same frame as AC-9 (breadcrumb Home / Terms, h1 "Terms and conditions", "Last updated: <date>", "On this page", the sections of the terms outline below, the "Questions?" block with the same contacts), links to `/privacy` and `/request-quote` where the text names them, and exports the title and description of AC-11 and canonical `/terms`, indexable. `/terms` joins `OVERLAY_HEADER_ROUTES`. Both legal pages are static (no API call) and use one shared `LegalPage` frame.

AC-11 (Search titles and descriptions)
Given the public pages,
When their metadata is built,
Then each fixed page exports exactly the title and description in the "Search titles and descriptions" table below; every title puts the search words first and names the company: it ends with "| Turaco Ventures", or, on the home, about and contact pages, "Turaco Ventures" is part of the search words; every fixed description is 120 to 160 characters, names real places or trip types and ends with what the visitor gets (a price in PKR or a quote on WhatsApp). The trip and destination pages build theirs from API data with the rules under the table, and a built description longer than 160 characters is cut at the last whole word with no "...". `SITE_DESCRIPTION` in `constants.ts` drops "Domestic" (it also feeds the footer and the company JSON-LD).

AC-12 (Checks before the slice is done)
Given a production build with the local API and its starter content,
When the owner runs the checks,
Then: `/privacy` and `/terms` look right at 375 and 1280 px in light and dark (skill `visual-check`); the Maestro flow `09_legal/lg01_legal_smoke` opens both from the footer and passes locally and in the pull request's `e2e` job; one trip page passes the Schema Markup Validator (validator.schema.org) without errors; a shared trip link and the home link show a preview in the WhatsApp or Facebook link debugger once deployed; Lighthouse mobile SEO is 90+ on `/` and one `/trips/[slug]` (performance: Q5); and lint, format check, typecheck, tests and build pass.

### Search titles and descriptions (AC-11)

Why: Google shows about 60 characters of a title and 155 to 160 of a description, ranks on the words in them and decides clicks with them. Each page aims at a different search, so two pages never compete for the same words (the home page for the company and "tours across Pakistan", `/trips` for "tour packages", each destination for "<place> tour packages").

| Page | Title | Description |
| --- | --- | --- |
| `/` | Turaco Ventures: Tours, Hotels and Transport Across Pakistan | Tour packages and group tours to Hunza, Skardu, Naran, Swat and Neelum for travellers from all over Pakistan, plus hotels and transport. Quote on WhatsApp. |
| `/trips` | Pakistan Tour Packages and Group Tours \| Turaco Ventures | Weekly group tours and custom tour packages across Pakistan for families, couples, friends, students, companies and visitors from abroad. Prices in PKR. |
| `/destinations` | Best Places to Visit in Pakistan \| Turaco Ventures | Hunza, Skardu, Naran, Swat, Neelum, Kumrat and more: best time to visit, tour packages, hotels and transport for each place. Free quote on WhatsApp. |
| `/hotels` | Hotels in Hunza, Skardu, Naran and Swat \| Turaco Ventures | Book hotels in Hunza, Skardu, Naran, Swat and Neelum: family rooms, cottages and lake-view huts. Rates per night in PKR and a free quote on WhatsApp. |
| `/transport` | Car Rental with Driver in Pakistan \| Turaco Ventures | Rent a car, 4x4, Hiace, Coaster or bus with a driver who knows the mountain roads, from any city in Pakistan. Day rates in PKR and a free quote on WhatsApp. |
| `/about` | About Turaco Ventures: Tour Operator in Islamabad, Pakistan | Turaco Ventures is a tour operator in Islamabad that plans group tours, custom trips, hotels and transport across Pakistan for travellers from every city. |
| `/contact` | Contact Turaco Ventures: WhatsApp, Phone and Islamabad Office | Plan your trip with a real person: message Turaco Ventures on WhatsApp, call +92 330 5978097 or send a message. Office in DHA Phase II, Islamabad. |
| `/request-quote` | Get a Free Tour Quote in PKR \| Turaco Ventures | Tell us your trip, hotel or transport plans and get a free quote in PKR on WhatsApp or by phone. Two minutes, no account, no payment. |
| `/privacy` | Privacy Policy \| Turaco Ventures | How Turaco Ventures collects, uses and protects the details you send with a quote request or a message, and how to ask us to change or delete them. |
| `/terms` | Terms and Conditions \| Turaco Ventures | The terms for quotes and bookings with Turaco Ventures: payment, cancellations, changes to a trip, travellers' duties and our responsibility. |

`SITE_DESCRIPTION`: "Tours, hotels and transport across Pakistan: weekly group departures and custom trips for travellers from every city."

Built from API data (in `src/lib/seo.ts`; `buildTripDescription` in `src/lib/trips.ts` changes to match):

- Trip title: `<title> Tour, <days> Days from <start city> | Turaco Ventures`, for example "Naran Kaghan Babusar Tour, 3 Days from Islamabad | Turaco Ventures". When the trip title already contains "tour" or "trip" (any case), " Tour" is not added. One day is "1 Day".
- Trip description: `<days>-day <title> tour from <start city>[, <schedule>]. [From PKR <price> per person. ]Day-by-day plan, inclusions and next departures.`, for example "3-day Naran Kaghan Babusar tour from Islamabad, every Thursday night. From PKR 18,500 per person. Day-by-day plan, inclusions and next departures." (the price through `formatPKR`, only when the trip shows it).
- Destination title: `<name> Tour Packages and Travel Guide | Turaco Ventures`, for example "Hunza Valley Tour Packages and Travel Guide | Turaco Ventures".
- Destination description: `<summary> Plan your <name> trip: best time to visit, tour packages, hotels and transport.`, for example "Forts, apricot orchards and Attabad Lake. Plan your Hunza Valley trip: best time to visit, tour packages, hotels and transport." (a full stop is added after the summary if it has none).

Lighthouse's SEO score checks that every page has a title, a description, a crawlable status, a valid `robots.txt`, a canonical link and alt text, not which words are used; the words above are for Google's ranking and for clicks.

### Privacy policy outline (text drafted in implementation, Decisions Q1 and Q3)

1. Who we are: Turaco Ventures, the Islamabad office, how to reach us.
2. What we collect: on the site, what the quote form, the hotel and vehicle quote dialogs and the contact form ask (name, phone, preferred contact, email, city, travel details, number of travellers, notes); no card or bank details. On a trip, the signed undertaking form with a copy of the traveller's CNIC (or other ID) and thumb impression, as the terms require.
3. How we use it: to reply, prepare a quote and arrange the trip, hotel or transport; the ID copy only to know who travels and for the safety of the group; not sold or rented. Offers: we may send past enquirers news of new trips on WhatsApp; reply "STOP" and we will not message you again.
4. Who sees it: our staff; the hotel or transport partner only for a booking you confirm, and only what they need (for example the names for a hotel check-in); the police or other authorities when the law asks; the services that run the site (Vercel for the website, Render for the server, Neon for the database, Cloudflare Turnstile for the spam check); WhatsApp (Meta) and Gmail (Google) when you message or email us.
5. Cookies and spam protection: no analytics or advertising trackers today (this page changes before any are added); Turnstile checks the browser to block bots; the light or dark choice is kept in your browser only.
6. How long we keep it: requests that do not become a booking up to 2 years, then deleted; booking records and ID copies as long as our accounts and the law need them; sooner on request where the law allows.
7. Your choices: ask to see, correct or delete your details, or to stop offers, on WhatsApp, by phone or at `turacoventures@gmail.com`.
8. Children: bookings for children are made by a parent, guardian, school or college.
9. Changes to this policy: the date at the top changes.
10. Contact.

### Terms outline (Decision Q2: the owner's existing terms, `docs/reference/trip-terms-original.md`, in plain English)

The page keeps every rule of the owner's terms and their meaning; the agent only rewrites them in plain English, groups them under headings and adds the website parts (quotes, website use, law, contact). The Urdu half of the form is not published (the site is English only). The personal number printed on the form is not published; the page uses the site's contact numbers.

1. About these terms: who "we" are; they apply to every trip, hotel and transport booking made through the site, WhatsApp or by phone; please read them before you register, because they are strictly followed.
2. Quotes and prices: quotes are free and without obligation, in PKR; website prices ("From PKR ...") are a guide; the quotation states what is included.
3. Registration and the undertaking form: at the start of the trip every member signs an undertaking form with the trip details and these terms, with a thumb impression and a copy of their CNIC (or other ID); this is required to travel.
4. Our trips: every trip is privately organised by Turaco Ventures and is not run by or associated with any organisation, institute or department.
5. Cancellation by you (the owner's table, read as Decision Q6): 7 days or more before the trip, 10% of the registration fee is kept; 3 to 6 days, 30%; less than 3 days and more than 24 hours, 50%; 24 hours or less (or not showing up), 100%. Worked example: PKR 20,000 paid and cancelled 5 days before departure, PKR 14,000 is refunded.
6. Cancellation by us: we may cancel a trip for any reason we think right, even without notice; every registered member then gets a full refund.
7. Changes during a trip: with bad weather, road closures (for example Babusar Pass), landslides or traffic jams, the team may change the schedule.
8. Seats: the organisers assign the seats in the vehicles.
9. Conduct: drugs (use, sale or possession) are strictly forbidden and mean removal from the trip on the spot with no refund; violent behaviour, fights, verbal or physical abuse are forbidden; rudeness to the organisers or team is not allowed. The team may leave a member who breaks these rules at that point, the matter can go to the police, and no money is returned.
10. Care for nature: take your rubbish (tins, bottles, wrappers) with you; do not litter roads, places, rivers, lakes or waterfalls.
11. Belongings and accidents: we are not responsible for theft, loss or damage of personal belongings, or for accidents during the trip (Decision Q6: a lawyer should read this wording).
12. Photos: the team may take group photos and post them on our Facebook and Instagram; tell the guide if you do not want to appear (A7).
13. Use of this website: content may change; photos are for illustration.
14. Law: the laws of Pakistan, courts in Islamabad.
15. Contact.

## Affected modules

- `src/lib/seo.ts` (new): `PAGE_SEO` (the AC-11 table, in sitemap order), `pageMetadata`, `shareImage`, `DEFAULT_OG_IMAGE`, `tripTitle`, `destinationTitle`, `destinationDescription`, `clampDescription` (from `utils.ts`). `src/lib/seo.test.ts`.
- `src/lib/json-ld.ts` (new; split from `seo.ts` to stay under 200 lines): `tripJsonLd`, `destinationJsonLd`, `travelAgencyJsonLd`, `serializeJsonLd`. `src/lib/json-ld.test.ts`.
- `src/app/_components/shared/JsonLd.tsx` (new, presentational): renders one `<script type="application/ld+json">` from a data object, serialized with `serializeJsonLd`.
- `src/app/layout.tsx`: `metadataBase` once.
- `src/app/robots.ts`, `src/app/sitemap.ts` (new) and their tests.
- `src/lib/api/public.ts`: export the existing every-trip loader (`getAllTrips`) for the sitemap; no new call.
- Every public `page.tsx` under `src/app/(public)` (ten files) and its `page.test.tsx`: the AC-11 title and description, metadata through `pageMetadata`, `metadataBase` removed; the home, trip and destination pages render `JsonLd`.
- `src/app/(public)/_components/LegalPage.tsx` (new): title band, "On this page", sections, "Questions?" block (reuses `Breadcrumb` and the contact links in `constants.ts`).
- `src/app/(public)/privacy/page.tsx`, `src/app/(public)/terms/page.tsx` (new) with route-local `_components/PrivacySections.tsx` and `_components/TermsSections.tsx` (the text, split to stay under 200 lines).
- `src/lib/trips.ts`: `buildTripDescription` to the AC-11 rule (and its tests).
- `src/lib/constants.ts`: the new `SITE_DESCRIPTION`, `OFFICE_STREET_ADDRESS` (for the company JSON-LD), `CONTACT_EMAIL` (`turacoventures@gmail.com` for now, Decision Q3), `/privacy` and `/terms` in `OVERLAY_HEADER_ROUTES`. `LEGAL_UPDATED_ON` lives in `LegalPage.tsx` and the sitemap reads its fixed pages from `PAGE_SEO` (`constants.ts` is at the 200-line limit).
- `public/images/og/turaco-default.jpg` (new asset; made once from `hero-hunza.jpg` with the `sharp` that Next already installs; no script is committed).
- `.maestro/09_legal/lg01_legal_smoke.yaml` (new) and `.maestro/config.yaml`.
- `docs/PROGRESS.md` at the end; `docs/reference/open-items.md`: "replace `CONTACT_EMAIL` with the domain email" (Decision Q3). `docs/reference/deployment.md`: one line that `NEXT_PUBLIC_SITE_URL` must be the production URL, because the sitemap, robots and sharing images use it.
- Mockup: none for the legal pages (Decision Q4). The frame follows `m1-10-contact.html`'s title band.

## API contract

No new endpoint. Generated client operations already used by `src/lib/api/public.ts`:

| Operation | Used for | Fields read |
| --- | --- | --- |
| `GET /api/v1/public/destinations` (`page`, `pageSize`) | sitemap destination URLs | `slug` |
| `GET /api/v1/public/trips` (`page`, `pageSize`) | sitemap trip URLs | `slug` |
| `GET /api/v1/public/trips/{slug}` (`PublicTripDetailDto`) | trip metadata image, `TouristTrip` | `title`, `slug`, `images[].url`, `images[].caption`, `categories`, `destinations[].name`, `destinations[].slug`, `startingPrice` |
| `GET /api/v1/public/destinations/{slug}` (`PublicDestinationDetailDto`) | destination metadata image, `TouristDestination` | `name`, `slug`, `summary`, `images`, `latitude`, `longitude`, `attractions[].name` |

The trip and destination calls are the ones the pages already make (React `cache()`, one call per render shared by `generateMetadata` and the page). JSON-LD and sitemap shapes are typed in `src/lib/seo.ts` from `components['schemas']` / the generated zod types; no API type is hand-written.

## Data and transaction behavior

- Read only. No query keys, mutations or invalidation: everything is built on the server.
- Sitemap: `revalidate = 300`; destinations through `getDestinations()`, trips through `getAllTrips()` in parallel; each failure handled on its own (AC-6). The loaders read at most four pages of 50 (200 items), which covers M1; past that the sitemap needs a paged loader (noted for M3).
- Robots: built once per build from `VERCEL_ENV` (read through `src/env.js`, which already exposes `vercelEnv`).
- Detail-page JSON-LD and Open Graph image come from the same cached API object as the page, so the page and its metadata never disagree.
- Prices in JSON-LD are the API's `startingPrice` as sent; nothing is calculated.
- Legal pages are static; `LEGAL_UPDATED_ON` is a date-only string shown with `formatCalendarDate`.

## Authorization behavior

All of this slice is public. `robots.txt` keeps crawlers out of `/admin`, `/account`, `/q/`, `/status` and `/api/`; that is a crawl hint, not security (the API enforces roles, and those pages carry their own `noindex`, `/status` already does). Non-production builds disallow everything (AC-4).

## Error behavior

- Sitemap: a failed list is left out and logged; the fixed pages always show (AC-6). The build never needs the API.
- Detail pages: an unknown slug keeps the M1-03 / M1-04 404 page (metadata `{}`, Next adds `noindex`); a failed API call keeps the existing error page or the last good cached page. A trip or destination without photos uses the default sharing image (AC-3); without coordinates the destination JSON-LD has no `geo`; with a hidden price the trip JSON-LD has no `offers`.
- JSON-LD text from the API is escaped (`<` as `<`) so it cannot break out of the script tag (AC-7).
- Legal pages have no loading, empty or error state: they are static text.
- 401, 403, 409, 429: not applicable (no form, no protected call).

## Observability behavior

- Sitemap failures log one line through `logFailure` (`[api] listPublicTrips failed (status 503)`); no personal data, no URL with query strings.
- No analytics events in this slice (none exist until M7-03).
- No console errors or hydration warnings on the new pages (checked in AC-12).

## Mockup reference

No mockup exists for `/privacy` and `/terms` (the mockup README lists them as "planned later"). Decision Q4: build them from the approved `m1-10-contact.html` title band and the design tokens, with a single readable text column (`max-w-3xl`, `text-base`, `h2` at `text-h3`). No mockup.

## Dependencies

- No new package. `sharp` (already installed by Next) is used once by hand to make the default image.
- `NEXT_PUBLIC_SITE_URL` on Vercel Production must be the real site URL (`https://turacoventures.vercel.app`, later the domain), or the sitemap, robots and sharing images point to the wrong host.

## Assumptions

- A1: Canonical paths stay; titles and descriptions change to the AC-11 table, and the existing page tests are updated to the new text before the code (spec first, then tests). Open Graph, Twitter and `metadataBase` move into the helper (AC-1).
- A2: Vercel already sends `X-Robots-Tag: noindex` on preview URLs; the non-production `robots.txt` (AC-4) is a second guard and also covers local and CI builds.
- A3: API photos keep their own size. WhatsApp may skip a preview for a large API photo; M3's upload should store a resized copy (noted for M3, image-upload skill).
- A4: `TouristTrip`, `TouristDestination` and `TravelAgency` are valid schema.org types but not Google rich-result types; they help search engines and AI read the pages, and are checked with the Schema Markup Validator, not the Rich Results Test.
- A5: The category labels in `touristType` are the same labels the trips page chips use (`constants.ts`).
- A6: The office address is split for `PostalAddress` as street "D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II", locality "Islamabad", country "PK".
- A7: Photos: unless Q2 says otherwise, the terms say we may take group photos on trips and post them on our social media, and a traveller who does not want to appear can tell the guide.
- A8: International trips (owner, November 15th, 2026: coming soon): titles and descriptions say "Pakistan" until the first international trip is listed; then the home, `/trips` and `/destinations` titles and `SITE_DESCRIPTION` change in a small follow-up (for example "Tours in Pakistan and Abroad"). Promising trips that are not on the site yet would send visitors to pages without them.

## Decisions (owner, November 15th, 2026)

- Q1 (who writes the legal text): the agent drafts plain-English text from the outlines above and the facts in the docs; the owner reads it (ideally a lawyer checks it) and `LEGAL_UPDATED_ON` is set to the day the owner approves it.
- Q2 (terms): the terms page is the owner's existing terms (`docs/reference/trip-terms-original.md`) in plain English, with the website parts added (Terms outline above). Photos as A7 (accepted with the approval).
- Q3 (privacy): the email is `turacoventures@gmail.com` for now, kept once in `CONTACT_EMAIL` in `constants.ts`. When the domain email exists, that constant, this spec's text, the privacy page's "Last updated" date and `docs/reference/open-items.md` change together (an entry is added there in implementation). The agent's recommendations for keeping requests (up to 2 years) and WhatsApp offers (with "STOP") are in the privacy outline; accepted with the approval.
- Q4 (design): no mockup; `/privacy` and `/terms` follow the approved contact page style (title band, text column).
- Q5 (Lighthouse): this slice gates mobile SEO 90+ on `/` and one trip page and records the performance score; under 90, a follow-up slice fixes it.
- Q6 (two points in the existing terms): (a) the cancellation table is read as 7 days or more before the trip, 10% kept; 3 to 6 days, 30%; under 3 days down to 24 hours, 50%; 24 hours or less or no-show, 100% (the form's rows leave 48 to 72 hours uncovered and overlap above 3 days); it applies to group trips, custom trips, hotels and transport unless the quotation says otherwise. (b) The "not responsible for accidents" and "theft or loss" lines are published with their meaning unchanged; a lawyer should read them before go-live.
- Owner note: titles and descriptions rewritten for search, for travellers from all over Pakistan and every kind of trip (AC-11); international trips are coming soon (A8).

Questions, answers and the owner's words: `docs/specs/M1-07-seo-and-legal-pages-notes.md`.

## Open questions

None.

## Implementation notes (November 15th, 2026)

- The JSON-LD builders moved from `seo.ts` to `src/lib/json-ld.ts` (with their tests) to keep both files under 200 lines; `LEGAL_UPDATED_ON` moved to `LegalPage.tsx`, its only reader, and the sitemap takes its ten fixed pages from `PAGE_SEO`, because `constants.ts` reached its 200-line limit. Behaviour is as specified.
- AC-11's title rule was reworded on implementation day to match the spec's own table: the home, about and contact titles name the company inside the search words instead of ending with "| Turaco Ventures".
- The trip description follows the trip title rule: when the title already says tour or trip, no second "tour" is added; a built description longer than 160 characters is cut after the last whole word.
- The legal pages' text styles are plain class constants (`LEGAL_LINK`, `LEGAL_LIST` in `LegalPage.tsx`), because arbitrary selector variants (`[&_a]:`) are not allowed.
- The default sharing image was made from `hero-hunza.jpg` with `sharp` (`fit: cover`, `position: attention`, mozjpeg quality 80): 1200 x 630, 153 KB.
- `.maestro/README.md` lists no flows, so it needed no change.

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Unit (Vitest, node) | `src/lib/seo.test.ts`, the ten public `page.test.tsx`, `src/app/layout.test.tsx` | `builds title, description, canonical, Open Graph and Twitter from one call`, `exports Open Graph and Twitter with the default image` (per page), `sets metadataBase once from NEXT_PUBLIC_SITE_URL` |
| AC-2 | Unit (Vitest, node) | `src/lib/seo.test.ts` | `default image is a 1200 x 630 JPEG under 300 KB with alt text` |
| AC-3 | Unit (Vitest + MSW) | `src/app/(public)/trips/[slug]/page.test.tsx`, `src/app/(public)/destinations/[slug]/page.test.tsx` | `shares the first photo with its caption`, `uses the name when the photo has no caption`, `falls back to the default image without photos`, `returns no metadata for an unknown slug` |
| AC-4 | Unit (Vitest, node) | `src/app/robots.test.ts` | `allows the site and lists the sitemap in production`, `disallows everything outside production` |
| AC-5 | Unit (Vitest + MSW) | `src/app/sitemap.test.ts` | `lists the ten fixed pages as absolute URLs`, `adds every published destination and trip once`, `never lists /status`, `revalidates every five minutes` |
| AC-6 | Unit (Vitest + MSW) | `src/app/sitemap.test.ts` | `keeps the fixed pages and the trips when destinations fail`, `keeps the fixed pages when both lists fail`, `logs the failure without personal data` |
| AC-7 | Unit + component (RTL + MSW) | `src/lib/json-ld.test.ts`, `src/app/_components/shared/JsonLd.test.tsx`, `src/app/(public)/trips/[slug]/page.test.tsx` | `builds a TouristTrip with itinerary and provider`, `adds a PKR offer only when the price shows`, `escapes < in API text`, `renders one ld+json script on the trip page` |
| AC-8 | Unit + component (RTL + MSW) | `src/lib/json-ld.test.ts`, `src/app/(public)/destinations/[slug]/page.test.tsx`, `src/app/(public)/page.test.tsx` | `builds a TouristDestination with attractions in order`, `adds geo only with coordinates`, `builds the TravelAgency with the call number, email, address and social links`, `renders the TravelAgency on the home page` |
| AC-9 | Component (RTL) | `src/app/(public)/_components/LegalPage.test.tsx`, `src/app/(public)/privacy/page.test.tsx`, `src/app/_components/layout/SiteHeader/*.test.tsx` | `shows the band with breadcrumb, h1 and the last updated date`, `links On this page to every section`, `shows the Questions block with WhatsApp, the only tel: link and the email`, `renders every privacy section heading`, `exports the privacy metadata`, `uses the overlay header on /privacy and /terms` |
| AC-10 | Component (RTL) | `src/app/(public)/terms/page.test.tsx` | `renders every terms section heading`, `shows the four cancellation rows`, `links to the privacy page and the quote form`, `exports the terms metadata` |
| AC-11 | Unit (Vitest, node) | `src/lib/seo.test.ts`, `src/lib/trips.test.ts`, the ten public `page.test.tsx` | `exports the AC-11 title and description` (per page), `builds the trip title without a second Tour`, `builds the trip description with and without a price`, `builds the destination title and description`, `cuts a long description at a whole word`, `keeps every fixed description between 120 and 160 characters` |
| AC-12 | Visual (Playwright MCP), E2E (Maestro), manual, repo checks | `.maestro/09_legal/lg01_legal_smoke.yaml`, skill `visual-check`, validator.schema.org, Lighthouse, WhatsApp / Facebook link preview | 375 and 1280 px in light and dark; flow green locally and in CI; no schema errors on one trip; SEO 90+ on `/` and one trip; lint, format, typecheck, test, build |

Red (each new module first as a stub that returns nothing, so every test failed on behaviour, not on an import):

- Batch 1 (`src/lib`): `seo.test.ts` 13 failed, for example `expected {} to deeply equal { …(5) }` (pageMetadata), `expected '' to be 'Naran, Kaghan & Babusar Top Tour, 3 D…'`, `expected '' to contain '</script>'`; `trips.test.ts` 3 failed (`expected 'A 3-day trip from Lahore…' to be '3-day Naran, Kaghan & Babusar Top tour…'`). "adds geo only with coordinates" passed against the stub (an empty object has no `geo`); it guards the builder once written.
- Batch 2 (routes, pages, components), full run: 60 failed, 627 passed (687), batch 1 included. For example robots `expected { rules: {} } to deeply equal …`, sitemap `expected [] to deeply equal [ 'http://localhost:3000/', … ]`, home `expected [] to deeply equal [ {} ]` (no JSON-LD; the page rendered fine with its async sections suspended), header `data-overlay … "false"` on `/privacy` and `/terms`, layout `metadataBase` undefined, every fixed page's old title (`expected 'Turaco Ventures | Group and custom tr…' to be 'Turaco Ventures: Tours, Hotels and Tr…'`), LegalPage, privacy and terms `Unable to find … role "region"`.
- Not seen failing: "returns no metadata for an unknown slug" on both detail pages (existing M1-03 / M1-04 behaviour, kept as a guard).

Green (November 15th, 2026): `npm test` 128 files, 687 tests passed (the AC-7 and AC-8 builder tests moved to `json-ld.test.ts` in the refactor); `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` passes with `/privacy`, `/terms` and `/robots.txt` static and `/sitemap.xml` refreshed every five minutes. The local build (no `VERCEL_ENV`) serves `Disallow: /` and lists the fixed pages, then the local API's destinations and trips; `/privacy` carries absolute `og:` tags with the 1200 x 630 image, and `/` the `TravelAgency` JSON-LD.

Not yet done (AC-12): the owner's reading of the legal text, the 375 and 1280 px screenshots in light and dark, the Maestro flow locally and in the pull request's `e2e` job, the Schema Markup Validator on one trip, a WhatsApp or Facebook link preview after deploy, and Lighthouse on `/` and one trip. The spec stays `approved` until the owner confirms these.
