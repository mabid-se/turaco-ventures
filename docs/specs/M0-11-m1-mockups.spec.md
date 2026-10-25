# M0-11 Remaining batch 1 mockups (M1 public screens)

Status: implemented
Repo: web
Related spec: M0-07-design-system-and-landing-mockup
Approved: October 24th, 2026 (owner in chat: "approve the specs and start round 1")

## Goal

Give the owner a reviewable HTML mockup for every M1 public screen that is not mocked up yet, in the approved "Basecamp" design system, so the M1 web slices can be built from approved screens. The screens come in five rounds of one or two, in the order the API builds the public endpoints, and the owner approves each round before the next starts.

## Non-goals

- No change to the design system. If a token or `ui-*` base style is missing, it is raised with the owner and changed through skill `design-system`, not inside a screen file.
- No change to `src/`. Design handoff happens in the M1 slices.
- No privacy and terms pages (M1-07), no 404 or error pages (batch 7), no login or account screens (batches 2 and 5).
- No real map: the destination map is a placeholder panel with an "Open in Google Maps" link, no tiles or embeds.
- No real spam protection: the quote and contact forms show a placeholder Turnstile box and a hidden honeypot field only.
- No new photos, fonts or npm packages. Screens reuse `assets/images/web/` placeholders.
- No fields or features beyond docs/milestones/M1 and the API's M1 milestone and `lead` entity (for example no online payment, no seat counts, no reviews per trip).

## Acceptance criteria

AC-1 (Round 1: destinations list and destination detail)
Given `m1-02-destinations-list.html` (route `/destinations`) and `m1-03-destination-detail.html` (route `/destinations/[slug]`),
When they are opened,
Then the list has a search input and a region filter (Gilgit-Baltistan, Khyber Pakhtunkhwa, Azad Kashmir, Punjab) over destination cards; and the detail shows photos, description, attractions, best season, travel tips, linked hotels, trips to this destination, a map placeholder with an "Open in Google Maps" link and "Request a quote" as the primary action, linking to the quote form with the destination preselected.

AC-2 (Round 2: trips list and trip detail)
Given `m1-04-trips-list.html` (route `/trips`) and `m1-05-trip-detail.html` (route `/trips/[slug]`),
When they are opened,
Then the list has a category filter (the seven final categories plus "All", as toggle buttons with `aria-pressed`) and a scheduled or flexible filter over trip cards (photo, name, destination, duration, category badges, "From PKR 16,500 per person" or "Price on request"); and the detail shows a photo gallery, overview, day-by-day itinerary (accordion), inclusions, exclusions, price block, upcoming departure dates (scheduled trips only) and one primary action "Request a quote" that links to the quote form with the trip preselected.

AC-3 (Round 3: hotels and transport)
Given `m1-06-hotels.html` (route `/hotels`) and `m1-07-transport.html` (route `/transport`),
When they are opened,
Then hotels are listed with photo, name, destination, short facts and price or "Price on request", filterable by destination; vehicles are listed with photo, type (car, Hiace van, 4x4 jeep, Coaster, bus), seats, facts and price or "Price on request"; and every item has a "Get a quote" button that opens a quick-quote dialog (a bottom sheet on phones) with the item summary and a short form (hotels: room type, rooms, check-in and check-out; vehicles: number of vehicles, pickup city, start date, days; then adults, children, name, phone with the country picker, preferred contact, email and notes), with error, sending, sent and failed versions. (Changed October 25th, 2026 at the owner's request; it was a link to the quote form.)

AC-4 (Round 4: request quote, two steps)
Given `m1-08-request-quote.html` (route `/request-quote`),
When the visitor fills it,
Then step 1 asks what the visitor needs (trip, hotel or transport, preset from the page they came from) and the details (destination or chosen trip, travel dates with a "not decided yet" option for trips, and number of days and adults required; children, trip category from the final seven, departure city and an added hotel or vehicle optional; hotel and transport requests ask for the hotel or vehicle, dates and people instead; links from other screens preset the fields through the URL) and step 2 asks for contact details (name and phone required; preferred contact, email and notes optional), with required fields marked, a step indicator, Back and Continue, labelled inputs, inline error versions (`aria-invalid`), a submitting state on the button, an error toast version, the honeypot field and the Turnstile placeholder.

AC-5 (Phone with country-code picker and preferred contact)
Given the phone field on the quote and contact forms,
When it is used,
Then it is a country-code picker shaped like a shadcn Select or Combobox (Pakistan +92 preselected, then the Gulf, UK, Europe and North America countries where overseas Pakistanis live, then the rest) next to a number input with an example placeholder, followed by a "How should we contact you?" choice of WhatsApp or call (a shadcn RadioGroup or ToggleGroup, WhatsApp preselected), and an invalid phone shows an inline message.

AC-6 (Round 4: sent and already requested; revised October 25th, 2026)
Given `m1-08-request-quote.html` after "Send request" (there is no separate thank-you page),
When the request is accepted,
Then the form is replaced in place by "Thank you, we have your request" with focus on the heading, says it will contact the visitor on WhatsApp or by phone, shows a summary of what was sent and no price, and offers a WhatsApp action, "Send another request" and "Browse trips";
and when the API refuses a repeat of an open request (409: same phone, same trip or destination, hotel or vehicle, same start date), an "Already requested" version says "We already have this request", repeats only what the visitor typed, and offers WhatsApp, "Change details" and "Browse trips". The hotel and transport quick-quote dialogs have the same "Already requested" version.

AC-7 (Round 5: contact and about)
Given `m1-10-contact.html` (route `/contact`) and `m1-11-about.html` (route `/about`),
When they are opened,
Then contact shows both phone numbers (WhatsApp and call), Facebook, Instagram, the office address and a contact form (name and phone required; preferred contact, email, city and message optional) with inline error, submitting, success and error versions; and about shows the company story, a row of figures (year founded, trips run, travellers, destinations) filled with dummy values marked as placeholders, what Turaco offers, who it travels with (the seven categories), why travel with us and a "Request a quote" call to action.

AC-8 (Shared shell, theme and responsive)
Given any new screen at 375 px, 768 px and 1280 px (and 2560 px for large-display scaling),
When it is viewed in light and dark,
Then it has the landing page's header (mobile menu, theme toggle, logo variants per M0-07 AC-15), footer and floating WhatsApp button, the theme switches through token changes only, there is no sideways scrolling, filters wrap or move into a sheet on a phone, tap targets are at least 44 px, focus is visible and every input has a label.

AC-9 (States and data)
Given each list section (destinations, trips, hotels, vehicles, departures, linked hotels and trips),
When its "Preview state" control is used,
Then loaded, loading, empty and error versions are shown (as on the landing page), and sample data uses Pakistani destinations, `PKR 45,000` style amounts and `May 12th, 2026` style dates.

AC-10 (Repo mockup rules, index and links)
Given the new screen files,
When they are reviewed,
Then each has the header comment (screen, route, milestone M1, audience visitor, spec M0-11), has no `style` attribute, no `<style>` block and no hex colours, and its script only flips `aria-*` and `data-*` attributes; each screen is listed in `index.html` and `README.md` as "needs review"; and every link to a screen that now exists points at its real file, including the links in `m1-01-landing.html` and in screens from earlier rounds; links to screens not yet created keep pointing at `index.html#planned`.

## Affected modules

`docs/design/mockups/` only: new `m1-02-destinations-list.html`, `m1-03-destination-detail.html`, `m1-04-trips-list.html`, `m1-05-trip-detail.html`, `m1-06-hotels.html`, `m1-07-transport.html`, `m1-08-request-quote.html`, `m1-10-contact.html`, `m1-11-about.html`; edits to `index.html`, `README.md` and `mockup.js` (only if a new toggle is needed: accordion, step switch, filter sheet, country picker), and the `href` values in `m1-01-landing.html` and earlier-round screens (links only, approved by the owner on October 24th, 2026). Also `docs/PROGRESS.md` and this spec. Already done with this spec: preferred contact added to `docs/milestones/M1-public-website-and-lead-capture.md` and `docs/requirements-full.md` here, and to the API repo's `docs/requirements-full.md`, `docs/reference/database.md` and `docs/milestones/M1-public-api-and-lead-capture.md`.

## API contract

Not applicable: static mockups, no data. Fields follow the API docs (`turaco-ventures-api/docs/milestones/M1-public-api-and-lead-capture.md` and the `lead` entity in `docs/reference/database.md`):

| Screen | Future endpoint |
| --- | --- |
| Destinations list and detail | `GET /public/destinations`, `GET /public/destinations/:slug` |
| Trips list and detail | `GET /public/trips`, `GET /public/trips/:slug` |
| Hotels, transport | `GET /public/hotels`, `GET /public/vehicles` (price only when `is_price_public`); the quick-quote dialog sends `POST /public/quote-requests` with `request_type` `hotel` or `transport`, travel dates and the chosen item |
| Request quote | `POST /public/quote-requests` (requires name, phone and adults, plus the fields of the request type: a destination or trip and days or dates for a trip, a hotel and both dates for a hotel, a vehicle and a start date for transport; sends a `submission_key` per form fill; 409 when the same phone already has an open request for the same item and start date) |
| Contact | `POST /public/contact` (creates a lead; requires name, phone) |

Both forms send `preferred_contact` (`whatsapp` or `call`, default `whatsapp`), a lead field added to the API docs with this spec.

## Data and transaction behavior

Not applicable: sample data is hard-coded. Links from destination, trip, hotel and transport pages carry a query string (for example `m1-08-request-quote.html?need=trip&trip=naran-kaghan-babusar&departure=2026-10-29`); `mockup.js` reads it and fills the matching fields, the same values the app will read. Mockup forms never submit; the submit button shows the result state instead.

## Authorization behavior

Not applicable: public screens, visitor audience. Later all these routes are public and indexed, and both forms accept guests.

## Error behavior

Not applicable at runtime. The mockups show loading, empty and error versions of every list (AC-9), and inline field errors, submitting and failure versions of the quote and contact forms (AC-4, AC-7), and the "Already requested" (409) version of the quote form and the quick-quote dialogs (AC-6). Field error messages follow the API's error shape (one message per field).

## Observability behavior

Not applicable: no runtime code. Every screen must open with no console errors.

## Rounds

Order follows the API M1 slices (destinations, trips, hotels and vehicles, then quote request and contact), so each mockup is approved just before its endpoint and web slice are built. Each round ends with screenshots and an owner review; feedback for a screen comes in one message (mockup brief 10.1).

| Round | Screens | Files | API slice |
| --- | --- | --- | --- |
| 1 | Destinations list, destination detail | `m1-02`, `m1-03` | M1-01 public destinations |
| 2 | Trips list, trip detail | `m1-04`, `m1-05` | M1-02 public trips |
| 3 | Hotels, transport | `m1-06`, `m1-07` | M1-03 public hotels and vehicles |
| 4 | Request quote (two steps, thank-you message on the same page) | `m1-08` | M1-04 quote request and contact |
| 5 | Contact, about | `m1-10`, `m1-11` | M1-04 (contact); about is static |

## Assumptions

- One spec covers all five rounds; it is approved once and each screen gets its own owner sign-off in `README.md`. The spec becomes `implemented` when all nine screens are approved (`m1-02` to `m1-08`, `m1-10`, `m1-11`; `m1-09` was dropped when the thank-you message moved onto the quote page).
- Header, footer and floating WhatsApp button are copied from the landing page into each file (no build step, so no shared include).
- Trip categories are the owner's final seven (October 24th, 2026). A trip can show more than one category badge: decided October 25th, 2026, a trip has a list of categories and a lead has one, and the API docs were aligned the same day.
- Regions for the destinations filter: Gilgit-Baltistan, Khyber Pakhtunkhwa, Azad Kashmir and Punjab (Murree and Galyat).
- Prices are optional per item: "From PKR X" when the price is public, otherwise "Price on request".
- Quote form order: trip details first, contact details second, so the visitor commits before giving a phone number. Required and optional fields follow the API rules for each request type (see API contract).
- Phone (owner, October 24th, 2026): a country-code picker. In the app this likely needs a country list and phone validation (for example `libphonenumber-js`); that dependency needs owner approval at M1 handoff and is not used in the mockup.
- Contact form (owner, October 24th, 2026: follow the API docs): the API saves it as a `lead`, so it uses lead fields: name, phone, preferred contact, email, city, and the message stored as `notes`. No subject field.
- Preferred contact (owner, October 24th, 2026): WhatsApp or call, on both the contact and the quote form, because it is a lead field. WhatsApp is the default, since most leads arrive from Meta ads on WhatsApp. The API docs were aligned in the same change; building it is the API's M1-04 slice.
- About page figures (owner, October 24th, 2026): dummy values, marked as placeholders in the header comment and `README.md`; the owner replaces them later.
- Office address stays "Islamabad, Pakistan" until the owner supplies it.
- About page text is written by the agent from what is known (domestic group and custom trips across Pakistan, the seven audiences, Islamabad base) and is placeholder copy for the owner to edit.
- Links (owner, October 24th, 2026): as soon as a screen file exists, every link to it is updated, including in the approved landing page. Only `href` values change, nothing visual.

## Open questions

Deferred by the owner (October 25th, 2026), to be decided later and not blocking the M1 slices that do not use them:

- Filter design for the four list pages (`m1-02`, `m1-04`, `m1-06`, `m1-07`): A card, B dropdowns or C tabs. All three stay in the mockups until then; the chosen one is kept and the others removed.
- Itinerary layout on the trip detail page (`m1-05`): A accordion, B timeline or C day tabs. Same rule.

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 px and 1280 px in light and dark (plus 2560 px for one screen per round), saved under `.playwright-mcp/m0-11/` (gitignored), and the mockup acceptance checklist in `docs/reference/mockup-brief.md` section 10.5.

| AC | Check | Evidence |
| --- | --- | --- |
| AC-1 | Search and region filter present; detail sections present; map placeholder links out; quote link carries the destination | Screenshots (round 1) |
| AC-2 | Trip filters flip `aria-pressed`; itinerary accordion opens and closes; quote link carries the trip | Scripted browser check and screenshots (round 2) |
| AC-3 | Hotel and vehicle cards; destination filter; quote links carry the item | Screenshots (round 3) |
| AC-4 | Step 1 to step 2 and back; required marks; error, submitting and toast versions; honeypot hidden from users and screen readers | Scripted browser check and screenshots (round 4) |
| AC-5 | Country picker opens, Pakistan +92 preselected, keyboard operable; WhatsApp or call choice flips `aria-checked`, WhatsApp preselected; invalid version shows a message | Scripted browser check (rounds 4 and 5) |
| AC-6 | Sent version replaces the form and takes focus; summary, no price, WhatsApp action and links; "Already requested" version on the form and both dialogs | Scripted browser check and screenshots (round 4) |
| AC-7 | Contact details and form states; about sections with placeholder figures | Screenshots (round 5) |
| AC-8 | Header, footer and WhatsApp button match the landing; theme toggle persists; `scrollWidth == innerWidth` at 375, 768, 1280 and 2560; tap targets 44 px or more; labels present | Scripted browser check and screenshots (every round) |
| AC-9 | Preview state control shows loaded, loading, empty and error per list | Scripted browser check (every round) |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours; header comments; `index.html` and `README.md` entries; no `index.html#planned` link left for a screen that exists | grep checks (every round) |

Repo checks after each round: `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`.

### Round 1 results (October 24th, 2026)

Checked in headless Chrome over the DevTools protocol (scratch Node script, no packages; the Playwright MCP is not available in the session). Screenshots: `.playwright-mcp/m0-11/` (gitignored).

| AC | Check | Result |
| --- | --- | --- |
| AC-1 | List: search, region toggles (`aria-pressed`), 9 cards; KPK shows 4; "Babusar" finds Naran only; no-match state with "Clear filters" (native form reset) back to 9; Enter does not reload. Detail: photos, about, five attractions, month bar with a text alternative, five tips, three trips, three hotels, map placeholder with "Open in Google Maps" (new tab), sticky planning card on desktop | Pass |
| AC-8 | Landing header, footer and WhatsApp button; mobile menu opens and closes with Escape; `scrollWidth == innerWidth` at 375, 768, 1280 and 2560 in light and dark (root 20 px at 2560); every input labelled; no console errors or broken images. Tap targets: all controls 44 px or more, except the mockup-only preview tabs (40 px, as on the approved landing) and card titles, whose link covers the whole card | Pass |
| AC-9 | Preview state on destinations, trips and hotels: loaded, loading, empty, error, and "Try again" back to loaded | Pass |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours; header comments; both screens in `index.html` and `README.md` as "needs review"; landing "Destinations" links (header, mobile menu, footer, "All destinations") go to m1-02 and its five destination tiles to m1-03 | Pass |

Additions: `mockup.js` gained a list filter that only flips `aria-pressed`, `data-match` and `data-results`. Two placeholder photos were copied (not resized) from the owner's library: `dest-cholistan.jpg` (Punjab had no photo; it carries a photographer watermark) and `dest-naran-jalkhad.jpg`, noted in `CREDITS.md`. Repo checks: lint, typecheck, format check pass; `npm test` 33 of 33.

Owner review of round 1 (October 25th, 2026): approved for layout; content was not reviewed because it comes from the API.

### Round 2 results (October 25th, 2026)

Same headless Chrome check as round 1.

| AC | Check | Result |
| --- | --- | --- |
| AC-2 | List: "Who is travelling" toggles (All plus the seven categories, `aria-pressed`) and a "Dates" segmented control (All, Fixed dates, Flexible dates), one pressed button per group; Families shows 5 trips plus the custom tile, Families with fixed dates shows 4; Honeymoon with fixed dates shows the no-match state; "Clear filters" resets; `?category=students` preselects (landing audience tiles use it); on phones the filters sit behind a "Filters" button with an active dot. Cards show photo, schedule, price or "Price on request", destination, category badges, days, start city and best season. Detail: title band, gallery, overview, three-day itinerary accordion (native `details`, day 1 open), included and not included, four upcoming departures with "Choose this date", sticky price card with a public price and "Price on request" preview, link to the destination, one primary action "Request a quote" | Pass |
| AC-8 | No sideways scroll at 375, 768, 1280 and 2560, light and dark; labels present; no console errors. The "Dates" buttons were 40 px and now have `min-h-11`, and on phones the control fills the card width (it overflowed with the label "Fixed departures", now "Fixed dates") | Pass |
| AC-9 | Preview state on trips and departures: loaded, loading, empty, error | Pass |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours; both screens listed as "needs review"; landing "Trips" links, "See all trips", "View trip", trip card titles and six audience tiles (with `?category=`) and the round 1 screens' trip links point at m1-04 and m1-05 | Pass |

`mockup.js`: the filter now supports several `[data-filter-group]` blocks, sets `data-active` on the form, and presses `?name=value` from the URL on load. Repo checks: lint, typecheck, format check pass; `npm test` 33 of 33.

### Round 2 owner feedback (October 25th, 2026): options to choose from

The owner asked for a "+N / show more" entry to a photo viewer below the trip header, and for two more itinerary layouts, and will pick one of each. `m1-05-trip-detail.html` now has a "Mockup only" switch above each:

- Photo viewer: the gallery shows 4 photos (3 on phones) of 7, the last tile says "+3" ("+4" on phones), and every photo opens the viewer at that photo. Option A "Slides": full-screen Dialog with one photo at a time, previous and next, arrow keys, a "3 / 7" counter with caption and a thumbnail strip (Carousel; swipe from Embla in the app). Option B "All photos": full-screen sheet with all 7 photos in a scrolling grid with captions, opened at the clicked photo, "Back to the trip" to close. Both close with Escape, return focus to the tile and lock page scroll.
- Itinerary: option A "Accordion" (the current one), option B "Timeline" (every day open on a vertical line, timed stops, meals and night), option C "Day tabs" (route strip, one tab per day with a photo, timed stops, meals and night; phones show "Day 1 / 2 / 3" tabs).

Checked in headless Chrome: 24 of 24 interaction checks pass (viewer open at the clicked photo, next, arrow keys, thumbnails with `aria-current`, wrap-around, Escape and focus return, sheet scrolled to the photo, all three itinerary options, day tabs with arrow keys, "+4" on phones), no sideways scroll at 375, 768, 1280 and 2560, no console errors. Three placeholder photos were added from the owner's `shogran/` folder (resized to 1600 px, credited in `CREDITS.md`). After the choice, the unused options are removed and the chosen viewer is also applied to the destination detail gallery (m1-03).

### Owner feedback on filters (October 25th, 2026): options to choose from

The owner found the filter buttons on the destinations and trips lists too big and asked for two cleaner designs. Both pages now have a "Mockup only" filter switch; switching clears every filter:

- A "Card" (the current one): raised card over the photo band with chip buttons (trips: segmented dates, a "Filters" panel on phones).
- B "Dropdowns": one slim row below the photo band. Destinations: search plus a region dropdown with counts. Trips: "All travellers" and "Any dates" dropdowns side by side (also on phones). "Clear" appears when a filter is on.
- C "Tabs": a light text row with an ink underline on the selected item (amber would fail the 3:1 contrast for a thin line on sand), plus a compact search (destinations) or a dates dropdown (trips) on the right. On phones the tab row scrolls sideways under the search or dropdown.

All tap areas stay 44 px. Dropdowns are native `select` elements styled like the shadcn Select trigger in the mockup; the app uses shadcn Select. Checked in headless Chrome: 45 of 45 interaction checks pass on both pages (A, B and C filtering, combinations, Clear, no-match, switching resets, no sideways scroll on phones), no console errors. `mockup.js` gained dropdown support in the filter, `[data-filter-reset]` and a reset when the filter design changes. After the choice, the unused designs are removed from both pages.

### Owner decisions (October 25th, 2026)

- Photo viewer: option A "Slides" chosen. Option B and its switch were removed from `m1-05`; `m1-03` got the same gallery (4 of 7 photos, "+3" on desktop and "+4" on phones, every photo opens the viewer) and the same slides viewer. `mockup.js` keeps only the slides viewer (`data-viewer-gallery="#viewer"`). Checked: 79 of 79 interaction checks pass on m1-02 to m1-05, no sideways scroll, no console errors.
- Filters: all three designs (A card, B dropdowns, C tabs) stay on both list pages until the owner decides.
- Itinerary: all three layouts (A accordion, B timeline, C day tabs) stay on the trip page until the owner decides.

Owner review of round 2 (October 25th, 2026): approved with open decisions (filter design, itinerary layout).

### Round 3 results (October 25th, 2026)

| AC | Check | Result |
| --- | --- | --- |
| AC-3 | Hotels: 8 sample hotels (photo or "Photos coming soon" placeholder, destination badge, name, location, three facts, "From PKR X per night" or "Price on request", "Get a quote" with the hotel name for screen readers), filter by destination (Naran 3, Hunza 2, Swat 1, Skardu 1, Neelum 1); `?destination=naran` preselects it (the destination page's hotel links use it). Transport: 6 sample vehicles (car, 4x4, Hiace, two Coasters, bus) with type badge, seats, facts and a day rate or "Price on request", filter by type. Both pages offer the same three filter designs as the other lists (A card, B dropdown, C tabs), because that decision is still open | Pass |
| AC-8 | No sideways scroll at 375, 768, 1280 and 2560 in light and dark; labels present; no console errors; all real controls 44 px or more | Pass |
| AC-9 | Preview state: loaded, loading, empty, error on both lists | Pass |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours in all seven screens; both screens listed as "needs review"; header, mobile menu and footer "Hotels" and "Transport" links on every screen, the landing "View hotels" and "View vehicles" buttons and the destination page's hotel links point at m1-06 and m1-07 | Pass |

Full regression across m1-01 to m1-07: 100 of 100 interaction checks pass. Nine placeholder photos were added from the owner's library (hotel buildings, rooms and lawn, a Coaster with a group, a Prado 4x4), credited in `CREDITS.md`; the hotels shown are not the sample hotels named on the page. There are no car, Hiace or bus photos, so those cards show the "Photos coming soon" placeholder, which is also the app's fallback for items without images. Repo checks: lint, typecheck, format check pass; `npm test` 33 of 33.

### Owner decisions on quotes, dates and vehicles (October 25th, 2026)

The owner asked for a per-item action on hotels and transport that opens the item with booking fields, and set four rules. Checked against the API docs and aligned in both repos:

- Quick-quote dialog per hotel and vehicle, mocked up now in round 3 (the M1 screen). In M1 it is a quote request, because the API has only list endpoints for hotels and vehicles and booking requests are for logged-in customers in M5; in M5 the same dialog becomes "Request booking" (mocked up in batch 5).
- Travel dates: leads get optional `travel_start_date` and `travel_end_date` (check-in and check-out for hotels); booking requests use the same fields.
- Three quote types: trip (quick quote made automatically for a listed trip, detailed quote built by staff), hotel and transport. Leads get `request_type` (trip, hotel, transport, general), `trip_id`, `departure_id` and `lead_item` rows for chosen hotels and vehicles; quotations get `type` and `level` (quick, detailed) instead of `is_auto_generated`; section 10 prices trip lines and uses the travel start date for rates.
- Vehicle types: car, van (Hiace), jeep (4x4), coaster, bus.
- Trip categories: the new seven; a trip has a list, a lead has one, and "custom" is for leads only.

Files changed. API repo: `docs/requirements-full.md` (decision 12, sections 6.2 to 6.6, M1, M4, section 10), `docs/reference/database.md`, `docs/reference/quotation-pricing.md`, `docs/reference/overview-and-decisions.md`, the M1 and M4 milestones (M1-05 is now `M1-05-quick-quotes`) and a note in `docs/PROGRESS.md`. Web repo: `docs/requirements-full.md`, the M1, M3, M4 and M5 milestones and `docs/PROGRESS.md`.

Round 3 dialog results: `m1-06` and `m1-07` open the dialog from every "Get a quote" (8 hotels, 6 vehicles) with that item's summary; 43 of 43 checks pass (right item, labelled fields, errors, sending, failed, "Request sent" without a page reload, Escape and backdrop close with focus back on the button, reopening on the form, bottom sheet on phones with no sideways scroll, light and dark). `mockup.js`: the photo viewer script now serves both dialogs (`data-state-initial` resets the dialog state on open; arrow keys only move photos) and mockup forms (`data-mock-form`) never submit.

Owner review of round 3 (October 25th, 2026): approved, including the quick-quote dialog; the filter design (A, B or C) is still open.

### Round 4 results (October 25th, 2026)

| AC | Check | Result |
| --- | --- | --- |
| AC-4 | Step 1 "What do you need?" (trip, hotel, transport cards; the fields swap with CSS only). Trip: destination, optional trip, departure dates when the chosen trip has them, start date with "Not decided yet", days, adults, children, who is travelling, starting city, optional hotel and transport. Hotel: hotel, room type, rooms, check-in, check-out, people. Transport: vehicle, number of vehicles, pickup city, start date, days, people. Step 2: name, phone with country code, WhatsApp or call, email, city, notes, honeypot, Turnstile placeholder. Step indicator, Continue and Back (focus moves to the step heading), required marks, error versions for both steps, sending, failed toast; "Send request" opens the thank-you page. URL presets work: trip and departure (from "Choose this date"), destination, hotel, transport, custom category | Pass |
| AC-5 | Phone: country-code picker (Pakistan +92 first) and number input with a hint; "How should we contact you?" WhatsApp or call, WhatsApp preselected; error version | Pass |
| AC-6 | Thank you (separate page `m1-09`): confirmation, "We will contact you on WhatsApp or by phone", no price, WhatsApp +92 305 3554532 and call actions, "What happens next", links to trips and home; `noindex` | Pass (superseded by the revision below) |
| AC-8 | No sideways scroll at 375, 768, 1280 and 2560 in light and dark, on both steps; every field labelled; no console errors | Pass |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours; both screens in `index.html` and `README.md`; every "Request a quote", "Get a quote" (landing services), "Choose this date", custom-trip tile and CTA on m1-01 to m1-07 opens m1-08 with the matching preset; only About, Privacy and Terms still go to `index.html#planned` | Pass |

`mockup.js`: `?name=value` now also fills form fields marked `data-prefill`, and `data-focus` moves focus after a state change. The "Request sent" text in the hotel and transport dialogs no longer promises a same-day reply (not confirmed by the owner).

### Owner decisions on round 4 (October 25th, 2026)

1. No separate thank-you page: the quote page shows the thank-you message in place of the form. `m1-09-quote-thank-you.html` and the `/request-quote/thank-you` route are removed; conversions are counted with the analytics event `quote_request_sent`.
2. Duplicate quote requests are blocked by the API: 409 when an open website lead (`new` to `negotiating`) has the same phone (stored as E.164), the same request type, the same trip or destination, hotel or vehicle and the same start date. Nothing new is saved; the open lead gets a system note. A `submission_key` per form fill makes a retry after a dropped connection return the first response. The message only repeats what the visitor typed.

Docs aligned the same day. Web: `docs/requirements-full.md`, the M1 milestone (thank-you message, duplicate message, routes, acceptance criterion, slice `M1-06`), `docs/PROGRESS.md`. API: `docs/requirements-full.md` (decision 21, section 6.4, M1 rules and acceptance criteria), the M1 milestone (slice `M1-04`), `docs/reference/database.md` (phone in E.164, `submission_key`, system notes, open statuses), `docs/reference/overview-and-decisions.md` and `docs/PROGRESS.md`.

### Round 4 revision results (October 25th, 2026)

| AC | Check | Result |
| --- | --- | --- |
| AC-6 | `m1-08`: "Send request" shows "Thank you, we have your request" in place of the form (step indicator and form hidden, focus on the heading), with the request summary (request, trip, start date, people, contact), no price, WhatsApp, "Send another request" (back to step 1) and "Browse trips"; "Already requested" version with WhatsApp, "Change details" (back to step 1) and "Browse trips". `m1-06` and `m1-07` dialogs: "Already requested" version with WhatsApp, "Change details" (back to the form, focus on the first field) and Close | Pass |
| AC-8 | No sideways scroll at 375, 768, 1280 and 2560 in light and dark in the new states; no console errors | Pass |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours; `m1-09` removed from `index.html` and `README.md`; no link to `m1-09` left | Pass |

Also removed: a copy of the hotel quick-quote dialog that round 4 had left at the end of `m1-08` (nothing opened it, and it still had the unconfirmed "usually the same day" text).

Owner review of round 4 (October 25th, 2026): approved, with the thank-you message on the same page and the duplicate state.

### Round 5 results (October 25th, 2026)

| AC | Check | Result |
| --- | --- | --- |
| AC-5 | Contact phone: country-code picker (Pakistan +92 first) and number input with a hint; "How should we contact you?" WhatsApp or call, WhatsApp preselected; error version | Pass |
| AC-7 | Contact (`m1-10`, `/contact`): both numbers, each with WhatsApp and Call; Facebook and Instagram; office "Islamabad, Pakistan"; form with name and phone required, preferred contact, email, city and message optional, honeypot and Turnstile placeholder; errors, sending, failed (toast) and sent versions (the thank-you message replaces the form, focus on its heading, "Send another message"); a "Looking for a price?" card that opens the quote form. About (`m1-11`, `/about`): photo hero, story (marked "Draft text"), four figures (founded 2019, 250+ trips, 6,000+ travellers, 20+ destinations; marked "Placeholder numbers"), what we offer (group trips, custom trips, hotels, transport), the landing's seven "Who we travel with" tiles, six "Why travel with us" points, and a "Request a quote" and WhatsApp call to action | Pass |
| AC-8 | Header, footer and WhatsApp button match; the current page is marked in the header; no sideways scroll at 375, 768, 1280 and 2560 in light and dark; every field labelled; no console errors | Pass |
| AC-10 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours; both screens in `index.html` and `README.md`; every About and Contact link on m1-01 to m1-08 opens `m1-11` and `m1-10`; only Privacy and Terms still go to `index.html#planned` | Pass |

182 scripted checks pass across the ten screens. The story, the "Why travel with us" points and the figures are placeholders for the owner to replace.

Owner review of round 5 (October 25th, 2026): approved. Every screen in this spec is approved, so the spec is implemented. The filter design and the itinerary layout are deferred (see Open questions); all their options stay in the mockups until the owner chooses.
