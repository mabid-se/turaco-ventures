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

Planned for later batch 1 rounds: trips list and detail, destinations list and detail, hotels and transport, request quote (two steps) and thank you, contact and about.

## Files

| Path | What |
| --- | --- |
| `mockup.css` | Design tokens (light and dark), fonts and the `ui-*` base components |
| `mockup.js` | Theme bridge for Tailwind plus toggles; only flips `aria-*` and `data-*` attributes |
| `assets/logo/` | Owner logo files (unchanged) and `logo-on-dark.png`, the dark variant generated from `Logo.png` (rules in `../DESIGN.md`) |
| `assets/fonts/` | Fraunces and Barlow `.woff2` with their OFL licence files |
| `assets/images/` | Owner photo library (originals, unchanged) |
| `assets/images/web/` | Web-size placeholder copies used by the screens; replace file for file with final photos. Internet photos and their licences: `CREDITS.md` |
| `assets/patterns/topo.svg` | Contour lines for navy bands |
| `assets/trip ad creatives/` | Reference only, not used on pages |
