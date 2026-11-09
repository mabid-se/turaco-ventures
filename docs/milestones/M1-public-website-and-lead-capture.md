# M1 - Public website and lead capture (GO-LIVE #1)

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M0 |
| Counterpart | `turaco-api` milestone M1 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/roles-and-routes.md`, `docs/reference/cross-cutting.md`, `docs/reference/mockup-brief.md` (batch 1) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M1-01-landing-page`: build from the approved mockup `docs/design/mockups/m1-01-landing.html`
- `M1-02-about-and-contact-pages`: includes the contact form
- `M1-03-destinations-list-and-detail` (waits for API `M1-08`: captions, season months, tips list, attraction order, hotel cards)
- `M1-04-trips-list-and-detail`: itinerary, inclusions, departures display (waits for API `M1-08`: timed stops, captions, `both` filter, next-departure sort)
- `M1-05-transport-and-hotels-listings`: with "Request a quote" prefill (waits for API `M1-08`: `images[]`, room types)
- `M1-06-request-quote-form`: two steps, guest allowed, spam protection, thank-you message on the same page, duplicate and too-many-requests messages (waits for API `M1-08`: optional room type)
- `M1-07-seo-and-legal-pages`: metadata, sitemap, robots, structured data, privacy and terms

---

**Goal:** A professional public website that turns visitors into leads.

**Features covered**
- Landing page (mockup approved in M0-07): hero with a destination photo slideshow (pause button, no autoplay with reduced motion), "Who we travel with" tiles for the seven trip categories (see Notes), featured trips, featured destinations, transport and hotels, how it works, testimonials placeholder, contact strip. Featured trips and destinations are the ones staff mark as featured
- About page
- Contact page with a contact form (name, phone, preferred contact WhatsApp or call, email, city, message) and the company's phone, WhatsApp, Facebook and Instagram links
- Destinations list (search, filter by region) and destination detail page (photos with captions, description, attractions in the order staff set, linked hotels with the shared hotel card, trips to this destination, map location, travel tips as a list, best season with a 12-month strip of best, possible and closed months; owner, November 9th, 2026)
- Trips list (filter by category, fixed or flexible dates; a trip of type `both` shows under both; fixed departures first, by next date) and trip detail page (photos with captions, start city, schedule such as "Every Thursday", highlights, day-by-day itinerary timeline with timed stops, meals, night stop and travel time, inclusions, exclusions, price, upcoming departures if scheduled)
- Transport page (listed vehicles) and Hotels page (listed hotels). Every hotel and vehicle card shows a photo carousel (previous and next, dots and a counter such as "2 / 4", swipe on phones, no autoplay) and a "View photos" button that opens a full-screen gallery of that item's photos with their captions; the same hotel card and vehicle card are used on every page that lists them (for example the destination page's hotels; owner, October 25th, 2026). Every hotel and vehicle has a "Get a quote" button that opens a quote-request dialog (a bottom sheet on phones): the item summary, then for hotels the room type (optional, "Let us choose" by default; the hotel card carries its room types), rooms and check-in and check-out dates, for vehicles the number of vehicles, pickup city, start date and days, then adults, children, name, phone, preferred contact and notes. It sends a hotel or transport quote request to the same endpoint as the quote form
- **Quote request form** (guest allowed): what the visitor needs (trip, hotel or transport, preset from the page they came from), name, phone (Pakistani or international, because Meta ads will also target overseas Pakistanis and foreign visitors; "Other countries" opens a country code input), preferred contact (WhatsApp or call), email, city, destination or chosen trip, travel dates (optional for trips: "not decided yet"; check-in and check-out for hotels), number of days, adults, children, trip category, starting city (trip) or pickup city (transport), optional chosen hotels/vehicles, notes
- Thank-you message on the same page after submission (no separate thank-you page; owner, October 25th, 2026): the form is replaced by "Thank you, we have your request" with focus on the heading, "We will contact you on WhatsApp or by phone", a summary of what was sent, no price, a WhatsApp action, "Send another request" (clears the form) and "Browse trips". If no hotels and no vehicles were selected, show the API's plain note (`addOnNote`) that these are optional add-ons. The analytics event `quote_request_sent` fires at that moment
- Duplicate requests (owner, October 25th, 2026): when the API answers 409 (the same phone already has an open request for the same trip or destination, hotel or vehicle on the same start date), the form and the quote-request dialogs show "We already have this request" with WhatsApp and "Change details"; nothing new is saved. Each form fill sends one `submission_key`, so a retry after a dropped connection never creates a second request
- Too many requests: when the API answers 429 (more than five forms an hour from one connection), the form keeps the visitor's details and asks them to try again later or send the request on WhatsApp
- SEO: page titles, meta descriptions, Open Graph images, sitemap, robots, structured data for trips
- Spam protection on forms (honeypot field + Cloudflare Turnstile or similar)
- Responsive design, accessible forms, fast image loading (next/image)

**Routes**
`/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/privacy`, `/terms`

**Notes**
- Until M3, destinations, trips, hotels and vehicles are loaded into the database with a seed script or database studio, by the developer. This is a known trade-off of going public first.
- Until M2, new leads are read in the database studio. Consider forwarding to a shared inbox as a temporary bridge.
- Prices on public pages are optional per item (the API sends a flag for trips, hotels and vehicles; the UI shows "From PKR X" or "Price on request").
- Filters and links use the API's enum values (for example `?category=friends_and_solo`, `visitors_from_abroad`, vehicle type `van`, region `gilgit_baltistan`). The mockups use shorter sample values (`friends`, `abroad`, `hiace`, `gb`); the app follows the API and needs no mapping, because the mockup values were never live (November 9th, 2026).
- The landing page testimonials stay sample reviews (marked as such) until customer reviews arrive in M5.
- Contact numbers (owner, November 9th, 2026): +92 305 3554532 takes WhatsApp only (no calls); it stays the main WhatsApp number (floating button, menus, "Chat on WhatsApp"). +92 330 5978097 takes both calls and WhatsApp and is the number for calls. A `tel:` link never uses +92 305 3554532.
- Trip categories (owner, October 24th, 2026): students (school, college and university), families, honeymoon, friends and solo, corporate teams, visitors from abroad (overseas Pakistanis and international guests), custom trip. They replace the earlier six (school, college, university, family, honeymoon, corporate) in the landing tiles, the trips filter, the quote form and the M3 trip form. A listed trip can fit more than one category (the weekly Naran departure suits friends, families and visitors from abroad). Decided October 25th, 2026: a trip has a list of categories and a lead has one; "custom trip" is for leads only. The API docs were aligned the same day, together with travel dates, the three quote types (trip, hotel, transport; quick and detailed) and 4x4 vehicles.
- Departure prefill (API decision, November 8th, 2026): links carry the trip slug and the departure date (`?trip=naran-kaghan-babusar&departure=2026-10-29`). The quote form reads the trip, resolves the date to the matching departure and sends `tripId` and `departureId`; without a match it sends `travelStartDate` and shows a short hint.
- Mockup details settled on November 9th, 2026 (spec `M0-16`): chip counts on the list filters ("Students 3") are counted on the web from the list, which is small in M1; a destination card's "Every Thursday" badge comes from its trips; the "Group trip / Private trip" label, the map's district line and departure notes ("Last of 2026") are dropped. Date-only values from the API (`2026-05-12`) are shown with `formatCalendarDate`. Descriptions are plain text until M3 decides the rich text format; blank lines separate paragraphs.
- API `M1-08-public-listing-and-quote-parity` must be built before `M1-03` to `M1-06`: hotel and vehicle `images[]`, destination hotels with the full card, room types, image captions, timed itinerary stops, season months, travel tips as a list, ordered attractions, the `both` type filter and the next-departure sort.

**Acceptance criteria**
- A visitor on a phone can find a destination, open a trip and submit a quote request in under two minutes
- Submitted requests appear in the database with all fields
- Sending the same request again (same phone, item and start date) shows "We already have this request" and creates no second lead
- Lighthouse scores: performance and SEO both 90+ on landing and trip detail pages (mobile)
- Forms reject bad input with clear messages; bots are blocked
