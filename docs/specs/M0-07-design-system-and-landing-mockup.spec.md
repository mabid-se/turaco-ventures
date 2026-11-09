# M0-07 Design system and landing mockup

Status: implemented
Repo: web
Related spec: none
Approved: October 24th, 2026 (owner in chat: "approve the specs")
Owner sign-off: October 24th, 2026 (owner in chat: "I would like to approve M0-07"), design system and landing mockup approved
Owner sign-off of AC-13 (revised) and AC-15: October 24th, 2026 (owner in chat: "the logo that you have created for dark is good enough to move ahead. Trip categories are also confirmed")

## Goal

Give Turaco Ventures an approved visual language before any M1 screen is built: a design system (`DESIGN.md` plus `mockup.css` tokens, light and dark) and one proof screen, the landing page, as a responsive HTML mockup that the owner can review in a browser.

## Non-goals

- No other M1 screens (trips, destinations, hotels, transport, quote form, contact, about). They follow in later mockup batches, two or three per chat.
- No change to `src/` (the `globals.css` mirror happens after approval, per skill `design-system` step 8).
- No new logo artwork. The supplied logo is used as is; only a single-colour rendering of it is made for dark surfaces, and an SVG redraw is listed as an owner action.
- No npm packages. No hotlinked images or fonts.

## Acceptance criteria

AC-1 (Direction chosen)
Given three written design directions,
When the owner picks one,
Then `DESIGN.md` names the chosen direction and every token follows it.

AC-2 (Tokens, light and dark)
Given `docs/design/mockups/mockup.css`,
When it is read,
Then it defines every shadcn token already in `src/app/globals.css` (with `-foreground` pairs), plus `--success`, `--warning` and `--info`, in `oklch()`, for light and dark, and the base styles for button, input, card, badge, table and tabs use tokens only.

AC-3 (Contrast)
Given the token pairs,
When contrast is checked,
Then body text pairs reach 4.5:1 and large text and UI borders 3:1 in both themes, and the checked pairs are recorded in `DESIGN.md`.

AC-4 (Design document)
Given `docs/design/DESIGN.md`,
When it is read,
Then it covers palette (name, token, value, use), typography scale, spacing, radius, shadows, tone of voice, logo usage on light and dark, the component list mapped to shadcn/ui names, and do and don't examples.

AC-5 (Landing mockup content)
Given `docs/design/mockups/m1-01-landing.html`,
When it opens directly from disk,
Then it shows the M1 landing sections: header, hero with one primary action (Request a quote), trip categories (school, college, university, family, honeymoon, corporate), featured destinations, featured trips, how it works, testimonials placeholder, contact strip with phone, WhatsApp, Facebook and Instagram, footer and a floating WhatsApp button.

AC-6 (Responsive)
Given the landing mockup,
When it is viewed at 375 px, 768 px and 1280 px,
Then there is no sideways scrolling, the mobile menu opens and closes, and tap targets are at least 44 px.

AC-7 (Theme toggle)
Given the landing mockup,
When the theme toggle is pressed,
Then the page switches between light and dark using only token changes, and the logo stays legible in both.

AC-8 (Repo mockup rules)
Given the screen file,
When it is reviewed,
Then it has the header comment (screen, route `/`, milestone M1, audience visitor), uses Tailwind classes and tokens only, has no `style` attribute, no `<style>` block and no hex colours, and its script only flips `aria-*` and `data-*` attributes.

AC-9 (States and data)
Given the featured trips section,
When its state toggle is used,
Then loading, empty and error versions are shown, and sample data uses Pakistani destinations, `PKR 45,000` style amounts and `May 12th, 2026` style dates.

AC-10 (Index and status)
Given `docs/design/mockups/index.html` and `README.md`,
When they are opened,
Then they link the design system and the landing screen, with status "needs review".

AC-11 (Large displays, added October 24th, 2026 at the owner's request)
Given a viewport wider than FHD (2K at 2560 px, ultrawide QHD at 3440 px),
When the landing mockup is viewed,
Then the page scales up proportionally (root size 125% from 2200 px, 137.5% with an 80rem container from 3000 px), layout at 1920 px and below is unchanged, and the hero photo stays sharp (a larger source through `srcset`).

AC-12 (Hero slideshow, added October 24th, 2026 at the owner's request)
Given the landing hero,
When it is shown,
Then it cross-fades between four destination photos about every 7 seconds with a visible location caption, slide buttons and a pause button; with `prefers-reduced-motion` it shows the first photo without autoplay; the headline and actions stay fixed.

AC-13 (Who we travel with, redesigned; revised October 24th, 2026 with the owner's final categories)
Given the audience section,
When it is shown,
Then it is a grid of seven photo tiles: students (school, college and university together), families, honeymoon, friends and solo, corporate teams, visitors from abroad (overseas Pakistanis and international guests together) and a wide custom trip tile with a "Plan my trip" call to action; each links to its trips or the quote form, and the grid has no gaps at 375 px and 1280 px.

AC-14 (Transport and hotels)
Given the landing page,
When the visitor scrolls past destinations,
Then a services section shows transport and hotels, each with a short description, sample facts and links to the listing and the quote form.

AC-15 (Logo dark variant, added October 24th, 2026 at the owner's request)
Given `assets/logo/logo-on-dark.png`, generated from `Logo.png` (navy shapes turned cream, white gaps cut out, sun, wave, amber brush and the navy script kept),
When the logo sits on navy, a photo or the dark theme,
Then the dark variant is shown without the cream tile: in the footer, in the header over the hero and in the dark-theme header; the original shows only on the solid light header; `index.html` shows both variants.

## Affected modules

`docs/design/DESIGN.md`, `docs/design/mockups/mockup.css`, `docs/design/mockups/m1-01-landing.html`, `docs/design/mockups/index.html`, `docs/design/mockups/README.md`, `docs/design/mockups/assets/` (new: `images/web/` resized photo copies, `fonts/` OFL font files and licence; existing originals untouched), `docs/PROGRESS.md`.

## API contract

Not applicable: static mockup, no data.

## Data and transaction behavior

Not applicable: sample data is hard-coded in the mockup.

## Authorization behavior

Not applicable: public screen, visitor audience. Later the route `/` is public and indexed.

## Error behavior

Not applicable at runtime. The mockup shows the loading, empty and error states of the featured trips section for review (AC-9).

## Observability behavior

Not applicable: no runtime code. The mockup must open with no console errors.

## Assumptions

- Tailwind's v4 browser CDN script is allowed in mockups only (mockup brief 10.2). Production uses compiled Tailwind.
- Dark mode is in scope because the owner asked for it; the mockup uses `data-theme` on `<html>`, mapped to the app's `.dark` variant at handoff.
- Allessa and Rotterland (the logo fonts) stay inside the logo image and are not used as web fonts, unless the owner confirms a web-embedding licence.
- Direction: B "Basecamp", carried in the style of the owner's social ad creatives (dark mountain photo panels, amber prices and highlights, heavy serif headlines in Fraunces, one script accent word, WhatsApp "Book now" pill), with A's warm sand paper for light mode.
- Contact: both numbers have WhatsApp. +92 305 3554532 is primary (Meta ad leads go there) and is used for the floating WhatsApp button and every "Book now" action; +92 330 5978097 is shown as the second number. (Corrected November 9th, 2026, owner: +92 305 3554532 takes WhatsApp only, no calls; +92 330 5978097 takes calls and WhatsApp. Spec M1-01.) The office address is shown as "Islamabad, Pakistan" until the owner supplies the full address.
- Photos are placeholders: some are not the owner's. The owner sends high-quality trip photos after the mockup review, and they replace the placeholders file for file. Photos that are clearly stock or not from Pakistan are not used.
- Photo source: `docs/design/mockups/assets/images`. The mockup uses web-size copies (about 1600 px wide, renamed without spaces) in `assets/images/web/`; the originals are not changed. Reference creatives are in `assets/trip ad creatives` and are not used on the page.
- Sample trips and prices follow the ad creatives, for example "Naran 3-day trip, PKR 16,500 per person, departs every Thursday" and "Galyat one-day tour from Islamabad, PKR 4,000".
- AC-13 changes the trip-category list in docs/milestones/M1 (school, college, university, family, honeymoon, corporate). The API enum and the quote form field follow the owner's final list. This is recorded here and in PROGRESS.md; the milestone file is not edited in this mockup task.
- Final trip categories (owner, October 24th, 2026, confirmed): students (school, college and university), families, honeymoon, friends and solo, corporate teams, visitors from abroad (overseas Pakistanis and international guests merged) and custom trip. "Friends and solo" was the agent's proposal and the owner accepted it.
- The logo dark variant is a raster recolour of the supplied PNG. The owner accepted it for now; a vector redesign of both variants (or a full new logo) may replace it later, and the owner has briefing prompts for another tool or designer. `Logo - Cup.png` is not used on the web: it carries its own background and the number 0349 5358858, which is not one of the two current numbers.
- Internet placeholder photos are free-licence (Openverse: Creative Commons or public domain) and credited in `assets/images/web/CREDITS.md`. They are never shipped; the owner replaces them.
- Fonts (both SIL Open Font Licence, self-hosted as `.woff2` in `assets/fonts/` with their licence files, plus system fallbacks):
  - Fraunces for headings, subheadings and large display prices on public pages, with the WONK axis off and SOFT at medium. In admin it appears only on page titles.
  - Barlow for body text, labels, buttons, forms, badges, uppercase eyebrows and every table or stat number (tabular figures).

## Test evidence

Tests: n/a (mockup). Evidence is browser screenshots at 375 px and 1280 px in light and dark, saved under `.playwright-mcp/`, plus the mockup acceptance checklist in `docs/reference/mockup-brief.md` section 10.5.

The Playwright MCP was not approved for this project during the session, so checks ran in headless Microsoft Edge driven over the Chrome DevTools Protocol (a scratch Node script, no packages). Screenshots are in `.playwright-mcp/m0-07/` (gitignored). Results, October 24th, 2026:

| AC | Check | Result |
| --- | --- | --- |
| AC-1 | `DESIGN.md` names the direction; tokens follow it | Pass |
| AC-2 | Every shadcn token in `globals.css` plus success, warning, info (and inverse, whatsapp, logo-tile) in oklch, light and dark; ui-* base styles use tokens only | Pass |
| AC-3 | Contrast computed for 24 pairs per theme (table in `DESIGN.md`) | Pass, all at AA |
| AC-4 | `DESIGN.md` sections: palette, type, spacing, radius, shadows, tone, logo, component map, do and don't | Pass |
| AC-5 | Landing sections present; opens from `file://` with fonts, Tailwind and images loaded | Pass |
| AC-6 | `scrollWidth == innerWidth` at 375, 768 and 1280; mobile menu opens, closes on link and on Escape; tap targets 44 px or more | Pass |
| AC-7 | Theme toggle flips `data-theme` and `aria-pressed`, persists across a reload, follows system preference by default; logo on cream tile | Pass |
| AC-8 | Header comment; 0 `style` attributes, 0 `<style>` blocks, 0 hex colours in screen files; script flips only `aria-*` and `data-*` | Pass |
| AC-9 | Trip states: loaded, loading, empty, error, and "Try again" back to loaded | Pass |
| AC-10 | `index.html` and `README.md` list the design system and landing as "needs review" | Pass |
| AC-12 | Slides start on photo 1; a slide button moves to photo 2 (caption and `aria-current` follow); paused for 7.6 s stays put; resumed advances after 7 s; with reduced motion no autoplay and the button shows play | Pass |
| AC-13 | (first version) Eight photo tiles in 2 columns (phone) and 4 (desktop), legible over scrims in light and dark | Pass |
| AC-14 | Transport and hotels cards with facts, "View" and "Get a quote" links (with screen-reader context) | Pass |
| AC-13 (revised) | Seven tiles; at 1280 px rows of 4 and 2 + wide (the wide tile matches the row height, 568 × 345 px); at 375 px three rows of 2 and the wide tile (343 × 214 px); no sideways scroll | Pass |
| AC-15 | Header logo: over the hero the dark variant (light and dark theme); scrolled or menu open, the original in light and the dark variant in dark; footer uses the dark variant; `index.html` logo specimens on cream, navy and a photo; no sideways scroll at 375 and 1280 | Pass |
| AC-11 | Root size 16 / 20 / 22 px and container 1216 / 1520 / 1848 px (with gutters) at 1920 / 2560 / 3440 px; no sideways scroll; hero loads `hero-hunza-2830.jpg` above FHD; 375 px unchanged | Pass |

Console: no errors (apart from Edge's tracking-prevention notice for the Tailwind CDN, which is browser-specific). Repo checks: `npm run lint` pass, `npm run typecheck` pass, `npm test` 26 of 26 pass, `npm run format:check` pass.

The owner approved the design system and the landing mockup on October 24th, 2026, so the status is `implemented` and `index.html`, `README.md` and `DESIGN.md` show "approved". AC-10 checked "needs review" before sign-off.

Regression found October 25th, 2026 (owner testing): the featured destinations tiles lost their styling and their photos covered the hero, because a round 1 link update for spec M0-11 wrote a control character into the five tile links. The approved design does not change; the fix and its checks are task T1 in `docs/specs/M0-11-m1-mockups.spec.md` (revision 2).
