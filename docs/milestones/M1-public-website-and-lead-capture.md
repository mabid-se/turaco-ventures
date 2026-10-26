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
- `M1-03-destinations-list-and-detail`
- `M1-04-trips-list-and-detail`: itinerary, inclusions, departures display
- `M1-05-transport-and-hotels-listings`: with "Request a quote" prefill
- `M1-06-request-quote-form`: two steps, guest allowed, spam protection, thank-you message on the same page, duplicate request message
- `M1-07-seo-and-legal-pages`: metadata, sitemap, robots, structured data, privacy and terms

---

**Goal:** A professional public website that turns visitors into leads.

**Features covered**
- Landing page (mockup approved in M0-07): hero with a destination photo slideshow (pause button, no autoplay with reduced motion), "Who we travel with" tiles for the seven trip categories (see Notes), featured trips, featured destinations, transport and hotels, how it works, testimonials placeholder, contact strip. Featured trips and destinations are the ones staff mark as featured
- About page
- Contact page with a contact form (name, phone, preferred contact WhatsApp or call, email, city, message) and the company's phone, WhatsApp, Facebook and Instagram links
- Destinations list (search, filter by region) and destination detail page (photos, description, attractions, linked hotels, trips to this destination, map location, travel tips, best season)
- Trips list (filter by category, scheduled vs flexible) and trip detail page (photos, start city, schedule such as "Every Thursday", highlights, day-by-day itinerary with meals, night stop and travel time, inclusions, exclusions, price, upcoming departures if scheduled)
- Transport page (listed vehicles) and Hotels page (listed hotels). Every hotel and vehicle card shows a photo carousel (previous and next, dots and a counter such as "2 / 4", swipe on phones, no autoplay) and a "View photos" button that opens a full-screen gallery of that item's photos; the same hotel card and vehicle card are used on every page that lists them (for example the destination page's hotels; owner, October 25th, 2026). Every hotel and vehicle has a "Get a quote" button that opens a quick-quote dialog (a bottom sheet on phones): the item summary, then for hotels the room type, rooms and check-in and check-out dates, for vehicles the number of vehicles, pickup city, start date and days, then adults, children, name, phone, preferred contact and notes. It sends a hotel or transport quote request to the same endpoint as the quote form
- **Quote request form** (guest allowed): what the visitor needs (trip, hotel or transport, preset from the page they came from), name, phone (Pakistani or international, because Meta ads will also target overseas Pakistanis and foreign visitors), preferred contact (WhatsApp or call), email, city, destination or chosen trip, travel dates (optional for trips: "not decided yet"; check-in and check-out for hotels), number of days, adults, children, trip category, starting city (trip) or pickup city (transport), optional chosen hotels/vehicles, notes
- Thank-you message on the same page after submission (no separate thank-you page; owner, October 25th, 2026): the form is replaced by "Thank you, we have your request" with focus on the heading, "We will contact you on WhatsApp or by phone", a summary of what was sent, no price, a WhatsApp action, "Send another request" (clears the form) and "Browse trips". The analytics event `quote_request_sent` fires at that moment
- Duplicate requests (owner, October 25th, 2026): when the API answers 409 (the same phone already has an open request for the same trip or destination, hotel or vehicle on the same start date), the form and the quick-quote dialogs show "We already have this request" with WhatsApp and "Change details"; nothing new is saved. Each form fill sends one `submission_key`, so a retry after a dropped connection never creates a second request
- SEO: page titles, meta descriptions, Open Graph images, sitemap, robots, structured data for trips
- Spam protection on forms (honeypot field + Cloudflare Turnstile or similar)
- Responsive design, accessible forms, fast image loading (next/image)

**Routes**
`/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/privacy`, `/terms`

**Notes**
- Until M3, destinations, trips, hotels and vehicles are loaded into the database with a seed script or database studio, by the developer. This is a known trade-off of going public first.
- Until M2, new leads are read in the database studio. Consider forwarding to a shared inbox as a temporary bridge.
- Prices on public pages are optional per item (the API sends a flag for trips, hotels and vehicles; the UI shows "From PKR X" or "Price on request").
- Filters and links use the API's enum values (for example `?category=friends_and_solo`, `visitors_from_abroad`, vehicle type `van`, region `gilgit_baltistan`). The mockups use shorter sample values (`friends`, `abroad`, `hiace`, `gb`); the app follows the API.
- The landing page testimonials stay sample reviews (marked as such) until customer reviews arrive in M5.
- Trip categories (owner, October 24th, 2026): students (school, college and university), families, honeymoon, friends and solo, corporate teams, visitors from abroad (overseas Pakistanis and international guests), custom trip. They replace the earlier six (school, college, university, family, honeymoon, corporate) in the landing tiles, the trips filter, the quote form and the M3 trip form. A listed trip can fit more than one category (the weekly Naran departure suits friends, families and visitors from abroad). Decided October 25th, 2026: a trip has a list of categories and a lead has one; "custom trip" is for leads only. The API docs were aligned the same day, together with travel dates, the three quote types (trip, hotel, transport; quick and detailed) and 4x4 vehicles.

**Acceptance criteria**
- A visitor on a phone can find a destination, open a trip and submit a quote request in under two minutes
- Submitted requests appear in the database with all fields
- Sending the same request again (same phone, item and start date) shows "We already have this request" and creates no second lead
- Lighthouse scores: performance and SEO both 90+ on landing and trip detail pages (mobile)
- Forms reject bad input with clear messages; bots are blocked
