# M8 - Interactive experience

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M7 |
| Counterpart | None: web only, the API needs no change |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/design/DESIGN.md` ("Premium, modern and enjoyable", "Motion"), spec `docs/specs/M2-12-premium-ux-direction.spec.md` and the M2-12 mockups |

> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice. Screens get an approved mockup first (skill `html-mockup`).

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M8-01-interactive-motion-direction`: DESIGN.md rules for richer scroll motion (how much, where, speed limits, phones, reduced motion, performance budget) and the landing page mockup in two or three options to choose from (Tests: n/a, design docs and mockups). Decides whether a motion library is needed (a new dependency, owner approval)
- `M8-02-motion-on-built-screens` (moved from M2-14; owner, November 28th, 2026; decision 37): the M2-12 motion on every screen built before the motion rules (public pages, sign-in pages, admin shell, dashboard, 403, the M2-13 dropdown and phone fields): state fades, card lift, button press, dropdown chevrons, section fade-up and hero parallax, built the way M8-01 decides; `scroll-reveal` and `scroll-parallax` move from `mockup.js` into `globals.css` (strict TDD)
- `M8-03-landing-scroll-story`: the landing page as the first full example: a layered hero (sky, mountains and text moving at different speeds), cards that ease in row by row, figures that count up when they come into view, a destinations strip that moves with the scroll
- `M8-04-detail-pages-scroll`: destination and trip pages: a photo that stays while its captions change as you scroll, an itinerary line that fills day by day, a gallery that eases in
- `M8-05-listings-and-forms-delight`: listing pages and the quote form: the grid rearranges smoothly when a filter changes, cards ease in by row (never one by one in a long list), a small celebration when a quote request is sent
- `M8-06-admin-and-account-motion`: dashboard numbers count up, charts draw in (with `M4-08-dashboard-insights` and the M6 reports), rows slide in and out when added or removed; calmer than the public pages
- `M8-07-motion-performance-and-device-check`: frame rate, layout shift and the Lighthouse score on a mid-range Android phone and a slow network, against the M7 baseline; the reduced-motion check on every page
- `M8-08-large-screen-scale` (owner, December 2nd, 2026): on QHD and wider screens (2560 px and up) the fonts and spaces look too big; reduce the large-display scale slightly (today 125% from 2200 px and 137.5% on ultrawide, DESIGN.md "Large displays scale up") and check every screen at 2560 and 3440 px. Mockups and the app change together (`mockup.css` and `globals.css`). Needs its approved spec first
- `M8-09-admin-forms-phone-tablet-mockups` (owner, December 2nd, 2026): mockups of the M3 admin forms (vendor, destination, hotel, vehicle, trip) for phones and tablets, below 1280 px, in a few options (Tests: n/a, mockup). The M3-08 mockups are confirmed for PC only; until this slice the forms use the interim phone layout 2 (a list of sections that open full screen)
- `M8-10-admin-forms-phone-tablet-build`: build the phone and tablet layout the owner approves in M8-09 into the M3 admin forms (strict TDD). Waits for `M8-09-admin-forms-phone-tablet-mockups`
- `M8-11-leads-board-drag` (owner, December 6th, 2026, M4-01 Q2): drag a lead card to another column on the `M4-01` leads board, besides its "Move to" menu. Needs a new package (`@dnd-kit/core` proposed, owner approval in its spec) and its approved spec first. Waits for `M4-01-leads-tracker-list`

---

**Goal:** Pages feel alive while people scroll and click: parallax, moving content and scroll-linked storytelling, enough to enjoy and never so much that it shakes, distracts or slows the site.

**Why (owner, November 28th, 2026):** "usually when we open a site, we see the interactive contents on scrolling parallax etc. the moving content. My intent was to add such interactiveness, obviously not too much and too shaky but to some extent." M2-12 sets the calm base in DESIGN.md and the mockups (short fades, a light hero parallax, sections that fade up); M8 brings it into the app and goes further once the product is live.

**Features covered**
- The M2-12 motion on the screens built before it (M8-02)
- Scroll-linked motion on the public pages (landing first, then destination and trip pages), from the options the owner approves in M8-01
- Delight details on listings, the quote form, the customer account and the admin dashboard
- A motion performance and device check
- A slightly smaller scale on QHD and wider screens (M8-08)
- The M3 admin forms redesigned for phones and tablets (M8-09 mockups, M8-10 build)

**Notes**
- Order: after M7, so launch never waits for it and every effect is measured against the M7 performance baseline. It builds on the M2-12 rules and mockups. Screens built from M2-05 on already carry their motion (decision 37); M8-02 brings the older screens up to the same base first.
- Limits (owner): some movement, not too much, never shaky. Effects move only with transform and opacity, run smoothly (60 frames a second) on a mid-range phone, cause no layout shift, and stop completely with reduced motion. Phones get the lighter version.
- CSS scroll-driven animations come first (no script, as in M2-12). A motion library (for example Motion or GSAP ScrollTrigger) is a new dependency and needs the owner's approval in M8-01.

**Acceptance criteria**
- The landing, destination and trip pages have the scroll motion the owner approved in M8-01
- With reduced motion, nothing moves on any page
- No sideways scroll and no layout shift from motion (CLS stays below 0.1); the mobile Lighthouse performance score drops no more than 5 points from the M7 baseline
- A mid-range Android phone scrolls every page without stutter
