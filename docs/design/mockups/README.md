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
| Destination detail (sample: Naran & Kaghan) | `m1-03-destination-detail.html` | `/destinations/[slug]` | M1 | approved (October 25th, 2026; layout only, content comes from the API); gallery "+N" and slides viewer added the same day at the owner's request |
| Trips list | `m1-04-trips-list.html` | `/trips` | M1 | approved (October 25th, 2026, with open decisions); filter design open: A card, B dropdowns, C tabs |
| Trip detail (sample: Naran, Kaghan & Babusar Top) | `m1-05-trip-detail.html` | `/trips/[slug]` | M1 | approved (October 25th, 2026, with open decisions); photo viewer: slides (chosen); itinerary open: A accordion, B timeline, C day tabs |
| Hotels | `m1-06-hotels.html` | `/hotels` | M1 | approved (October 25th, 2026, filter design open); quick-quote dialog per item; filter design open: A card, B dropdowns, C tabs |
| Transport | `m1-07-transport.html` | `/transport` | M1 | approved (October 25th, 2026, filter design open); quick-quote dialog per item; filter design open: A card, B dropdowns, C tabs |
| Request a quote (two steps) | `m1-08-request-quote.html` | `/request-quote` | M1 | needs review (M0-11 round 4) |
| Quote request sent | `m1-09-quote-thank-you.html` | `/request-quote/thank-you` | M1 | needs review (M0-11 round 4) |

Planned for later batch 1 rounds (spec `docs/specs/M0-11-m1-mockups.spec.md`): contact and about (round 5).

## Files

| Path | What |
| --- | --- |
| `mockup.css` | Design tokens (light and dark), fonts and the `ui-*` base components |
| `mockup.js` | Theme bridge for Tailwind plus toggles and a list filter (search and toggle buttons); only flips `aria-*` and `data-*` attributes |
| `assets/logo/` | Owner logo files (unchanged) and `logo-on-dark.png`, the dark variant generated from `Logo.png` (rules in `../DESIGN.md`) |
| `assets/fonts/` | Fraunces and Barlow `.woff2` with their OFL licence files |
| `assets/images/` | Owner photo library (originals, unchanged) |
| `assets/images/web/` | Web-size placeholder copies used by the screens; replace file for file with final photos. Internet photos and their licences: `CREDITS.md` |
| `assets/patterns/topo.svg` | Contour lines for navy bands |
| `assets/trip ad creatives/` | Reference only, not used on pages |
