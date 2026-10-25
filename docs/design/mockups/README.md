# Mockups

Static HTML review material for the Turaco web app. Never deployed, never imported by the app. Rules: `docs/reference/mockup-brief.md` (section 10) and skill `html-mockup`. Design system: `docs/design/DESIGN.md`.

## How to open

Double-click `index.html`, or serve this folder (for example `python -m http.server 4173` from here) and open <http://127.0.0.1:4173/>. Screens need an internet connection only for the Tailwind browser script (`@tailwindcss/browser@4.3.3`, mockups only).

Review every screen at 375 px and 1280 px, in light and dark (the moon or sun button in the header).

## Status

| Screen | File | Route | Milestone | Status |
| --- | --- | --- | --- | --- |
| Design system (tokens, components) | `mockup.css`, `index.html`, `../DESIGN.md` | none | M0-07 | approved (October 24th, 2026) |
| Landing page | `m1-01-landing.html` | `/` | M1 | approved (October 24th, 2026) |
| Destinations list | `m1-02-destinations-list.html` | `/destinations` | M1 | approved (October 25th, 2026; layout only, content comes from the API); filter design open: A card, B dropdowns, C tabs |
| Destination detail (sample: Naran & Kaghan) | `m1-03-destination-detail.html` | `/destinations/[slug]` | M1 | approved (October 25th, 2026; layout only, content comes from the API); gallery "+N" and slides viewer added the same day at the owner's request. M0-11 revision 2 (approved October 26th, 2026): "Hotels in Naran" uses the shared hotel card (photo carousel, "View photos", "Get a quote"). |
| Trips list | `m1-04-trips-list.html` | `/trips` | M1 | approved (October 25th, 2026, with open decisions); filter design open: A card, B dropdowns, C tabs |
| Trip detail (sample: Naran, Kaghan & Babusar Top) | `m1-05-trip-detail.html` | `/trips/[slug]` | M1 | approved (October 25th, 2026, with open decisions); photo viewer: slides (chosen); itinerary open: A accordion, B timeline, C day tabs |
| Hotels | `m1-06-hotels.html` | `/hotels` | M1 | approved (October 25th, 2026, filter design open); quick-quote dialog per item; filter design open: A card, B dropdowns, C tabs. M0-11 revision 2 (approved October 26th, 2026): photo carousel and "View photos" gallery on every card. |
| Transport | `m1-07-transport.html` | `/transport` | M1 | approved (October 25th, 2026, filter design open); quick-quote dialog per item; filter design open: A card, B dropdowns, C tabs. M0-11 revision 2 (approved October 26th, 2026): photo carousel and "View photos" gallery on every card. |
| Request a quote (two steps, thank-you message on the same page) | `m1-08-request-quote.html` | `/request-quote` | M1 | approved (October 25th, 2026) |
| Contact | `m1-10-contact.html` | `/contact` | M1 | approved (October 25th, 2026) |
| About (story and figures are placeholders) | `m1-11-about.html` | `/about` | M1 | approved (October 25th, 2026; story, "why travel with us" and figures are placeholders) |

Planned later: privacy and terms (`/privacy`, `/terms`, M1-07); their links go to `index.html#planned`.

## Files

| Path | What |
| --- | --- |
| `mockup.css` | Design tokens (light and dark), fonts and the `ui-*` base components |
| `mockup.js` | Theme bridge for Tailwind, disclosures, tabs, preview state switches (with focus moves), list filters (search, toggle buttons, selects), the photo viewer and quick-quote dialog, URL prefill for links and form fields, and mockup forms that never submit; only flips `aria-*` and `data-*` attributes and form values |
| `assets/logo/` | Owner logo files (unchanged) and `logo-on-dark.png`, the dark variant generated from `Logo.png` (rules in `../DESIGN.md`) |
| `assets/fonts/` | Fraunces and Barlow `.woff2` with their OFL licence files |
| `assets/images/` | Owner photo library (originals, unchanged) |
| `assets/images/web/` | Web-size placeholder copies used by the screens; replace file for file with final photos. Internet photos and their licences: `CREDITS.md` |
| `assets/patterns/topo.svg` | Contour lines for navy bands |
| `assets/trip ad creatives/` | Reference only, not used on pages |
