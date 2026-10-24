# M0-11 Remaining batch 1 mockups (M1 public screens)

Status: approved
Repo: web
Related spec: M0-07-design-system-and-landing-mockup
Approved: October 24th, 2026 (owner in chat: "approve the specs and start round 1")

## Goal

Give the owner a reviewable HTML mockup for every M1 public screen that is not mocked up yet, in the approved "Basecamp" design system, so the M1 web slices can be built from approved screens. The screens come in five rounds of two, in the order the API builds the public endpoints, and the owner approves each round before the next starts.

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
Then hotels are listed with photo, name, destination, short facts and price or "Price on request", filterable by destination; vehicles are listed with photo, type (car, Hiace, Coaster, bus), seats, facts and price or "Price on request"; and every item has a "Request a quote" button whose link carries the item to the quote form.

AC-4 (Round 4: request quote, two steps)
Given `m1-08-request-quote.html` (route `/request-quote`),
When the visitor fills it,
Then step 1 asks for trip details (destination and number of days and adults required; children, trip category from the final seven, departure city and chosen hotels and vehicles optional, the last shown as removable chips when prefilled) and step 2 asks for contact details (name and phone required; preferred contact, email and notes optional), with required fields marked, a step indicator, Back and Continue, labelled inputs, inline error versions (`aria-invalid`), a submitting state on the button, an error toast version, the honeypot field and the Turnstile placeholder.

AC-5 (Phone with country-code picker and preferred contact)
Given the phone field on the quote and contact forms,
When it is used,
Then it is a country-code picker shaped like a shadcn Select or Combobox (Pakistan +92 preselected, then the Gulf, UK, Europe and North America countries where overseas Pakistanis live, then the rest) next to a number input with an example placeholder, followed by a "How should we contact you?" choice of WhatsApp or call (a shadcn RadioGroup or ToggleGroup, WhatsApp preselected), and an invalid phone shows an inline message.

AC-6 (Round 4: thank you)
Given `m1-09-quote-thank-you.html` (route `/request-quote/thank-you`),
When it is opened,
Then it confirms the request, says "We will contact you on WhatsApp or by phone", shows no price, offers the primary WhatsApp number as a WhatsApp action, and links back to trips and home.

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

`docs/design/mockups/` only: new `m1-02-destinations-list.html`, `m1-03-destination-detail.html`, `m1-04-trips-list.html`, `m1-05-trip-detail.html`, `m1-06-hotels.html`, `m1-07-transport.html`, `m1-08-request-quote.html`, `m1-09-quote-thank-you.html`, `m1-10-contact.html`, `m1-11-about.html`; edits to `index.html`, `README.md` and `mockup.js` (only if a new toggle is needed: accordion, step switch, filter sheet, country picker), and the `href` values in `m1-01-landing.html` and earlier-round screens (links only, approved by the owner on October 24th, 2026). Also `docs/PROGRESS.md` and this spec. Already done with this spec: preferred contact added to `docs/milestones/M1-public-website-and-lead-capture.md` and `docs/requirements-full.md` here, and to the API repo's `docs/requirements-full.md`, `docs/reference/database.md` and `docs/milestones/M1-public-api-and-lead-capture.md`.

## API contract

Not applicable: static mockups, no data. Fields follow the API docs (`turaco-ventures-api/docs/milestones/M1-public-api-and-lead-capture.md` and the `lead` entity in `docs/reference/database.md`):

| Screen | Future endpoint |
| --- | --- |
| Destinations list and detail | `GET /public/destinations`, `GET /public/destinations/:slug` |
| Trips list and detail | `GET /public/trips`, `GET /public/trips/:slug` |
| Hotels, transport | `GET /public/hotels`, `GET /public/vehicles` (price only when `is_price_public`) |
| Request quote | `POST /public/quote-requests` (requires name, phone, destination, days, adults) |
| Contact | `POST /public/contact` (creates a lead; requires name, phone) |

Both forms send `preferred_contact` (`whatsapp` or `call`, default `whatsapp`), a lead field added to the API docs with this spec.

## Data and transaction behavior

Not applicable: sample data is hard-coded. Prefill from destination, trip, hotel and transport pages is shown as a query string on the link (for example `m1-08-request-quote.html?trip=naran-3-day`) and as a prefilled sample state on the form; the mockup does not read the query string.

## Authorization behavior

Not applicable: public screens, visitor audience. Later all these routes are public and indexed, and both forms accept guests.

## Error behavior

Not applicable at runtime. The mockups show loading, empty and error versions of every list (AC-9), and inline field errors, submitting and failure versions of the quote and contact forms (AC-4, AC-7). Field error messages follow the API's error shape (one message per field).

## Observability behavior

Not applicable: no runtime code. Every screen must open with no console errors.

## Rounds

Order follows the API M1 slices (destinations, trips, hotels and vehicles, then quote request and contact), so each mockup is approved just before its endpoint and web slice are built. Each round ends with screenshots and an owner review; feedback for a screen comes in one message (mockup brief 10.1).

| Round | Screens | Files | API slice |
| --- | --- | --- | --- |
| 1 | Destinations list, destination detail | `m1-02`, `m1-03` | M1-01 public destinations |
| 2 | Trips list, trip detail | `m1-04`, `m1-05` | M1-02 public trips |
| 3 | Hotels, transport | `m1-06`, `m1-07` | M1-03 public hotels and vehicles |
| 4 | Request quote (two steps), thank you | `m1-08`, `m1-09` | M1-04 quote request and contact |
| 5 | Contact, about | `m1-10`, `m1-11` | M1-04 (contact); about is static |

## Assumptions

- One spec covers all five rounds; it is approved once and each screen gets its own owner sign-off in `README.md`. The spec becomes `implemented` when all ten screens are approved.
- Header, footer and floating WhatsApp button are copied from the landing page into each file (no build step, so no shared include).
- Trip categories are the owner's final seven (October 24th, 2026). A trip can show more than one category badge, because the API decision (one category or a list per trip) is still open; the filter works either way. The API repo still lists the old six and needs its own task.
- Regions for the destinations filter: Gilgit-Baltistan, Khyber Pakhtunkhwa, Azad Kashmir and Punjab (Murree and Galyat).
- Prices are optional per item: "From PKR X" when the price is public, otherwise "Price on request".
- Quote form order: trip details first, contact details second, so the visitor commits before giving a phone number. Required and optional fields follow the API rule (name, phone, destination, days, adults required).
- Phone (owner, October 24th, 2026): a country-code picker. In the app this likely needs a country list and phone validation (for example `libphonenumber-js`); that dependency needs owner approval at M1 handoff and is not used in the mockup.
- Contact form (owner, October 24th, 2026: follow the API docs): the API saves it as a `lead`, so it uses lead fields: name, phone, preferred contact, email, city, and the message stored as `notes`. No subject field.
- Preferred contact (owner, October 24th, 2026): WhatsApp or call, on both the contact and the quote form, because it is a lead field. WhatsApp is the default, since most leads arrive from Meta ads on WhatsApp. The API docs were aligned in the same change; building it is the API's M1-04 slice.
- About page figures (owner, October 24th, 2026): dummy values, marked as placeholders in the header comment and `README.md`; the owner replaces them later.
- Office address stays "Islamabad, Pakistan" until the owner supplies it.
- About page text is written by the agent from what is known (domestic group and custom trips across Pakistan, the seven audiences, Islamabad base) and is placeholder copy for the owner to edit.

- Links (owner, October 24th, 2026): as soon as a screen file exists, every link to it is updated, including in the approved landing page. Only `href` values change, nothing visual.

## Open questions

None.

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 px and 1280 px in light and dark (plus 2560 px for one screen per round), saved under `.playwright-mcp/m0-11/` (gitignored), and the mockup acceptance checklist in `docs/reference/mockup-brief.md` section 10.5.

| AC | Check | Evidence |
| --- | --- | --- |
| AC-1 | Search and region filter present; detail sections present; map placeholder links out; quote link carries the destination | Screenshots (round 1) |
| AC-2 | Trip filters flip `aria-pressed`; itinerary accordion opens and closes; quote link carries the trip | Scripted browser check and screenshots (round 2) |
| AC-3 | Hotel and vehicle cards; destination filter; quote links carry the item | Screenshots (round 3) |
| AC-4 | Step 1 to step 2 and back; required marks; error, submitting and toast versions; honeypot hidden from users and screen readers | Scripted browser check and screenshots (round 4) |
| AC-5 | Country picker opens, Pakistan +92 preselected, keyboard operable; WhatsApp or call choice flips `aria-checked`, WhatsApp preselected; invalid version shows a message | Scripted browser check (rounds 4 and 5) |
| AC-6 | Thank-you copy, no price, WhatsApp action and links | Screenshots (round 4) |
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
