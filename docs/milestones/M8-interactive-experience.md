# M8 - Interactive experience

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M7 |
| Counterpart | None: web only, the API needs no change |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/design/DESIGN.md` ("Premium, modern and enjoyable", "Motion"), spec `docs/specs/M2-12-premium-ux-direction.spec.md`, spec `M2-14-motion-on-built-screens` |

> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice. Screens get an approved mockup first (skill `html-mockup`).

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M8-01-interactive-motion-direction`: DESIGN.md rules for richer scroll motion (how much, where, speed limits, phones, reduced motion, performance budget) and the landing page mockup in two or three options to choose from (Tests: n/a, design docs and mockups). Decides whether a motion library is needed (a new dependency, owner approval)
- `M8-02-landing-scroll-story`: the landing page as the first full example: a layered hero (sky, mountains and text moving at different speeds), cards that ease in row by row, figures that count up when they come into view, a destinations strip that moves with the scroll
- `M8-03-detail-pages-scroll`: destination and trip pages: a photo that stays while its captions change as you scroll, an itinerary line that fills day by day, a gallery that eases in
- `M8-04-listings-and-forms-delight`: listing pages and the quote form: the grid rearranges smoothly when a filter changes, cards ease in by row (never one by one in a long list), a small celebration when a quote request is sent
- `M8-05-admin-and-account-motion`: dashboard numbers count up, charts draw in (with `M4-08-dashboard-insights` and the M6 reports), rows slide in and out when added or removed; calmer than the public pages
- `M8-06-motion-performance-and-device-check`: frame rate, layout shift and the Lighthouse score on a mid-range Android phone and a slow network, against the M7 baseline; the reduced-motion check on every page

---

**Goal:** Pages feel alive while people scroll and click: parallax, moving content and scroll-linked storytelling, enough to enjoy and never so much that it shakes, distracts or slows the site.

**Why (owner, November 28th, 2026):** "usually when we open a site, we see the interactive contents on scrolling parallax etc. the moving content. My intent was to add such interactiveness, obviously not too much and too shaky but to some extent." M2-12 sets the calm base (short fades, a light hero parallax, sections that fade up); M8 goes further once the product is live.

**Features covered**
- Scroll-linked motion on the public pages (landing first, then destination and trip pages), from the options the owner approves in M8-01
- Delight details on listings, the quote form, the customer account and the admin dashboard
- A motion performance and device check

**Notes**
- Order: after M7, so launch never waits for it and every effect is measured against the M7 performance baseline. It builds on the M2-12 rules and the base motion built in M2-14.
- Limits (owner): some movement, not too much, never shaky. Effects move only with transform and opacity, run smoothly (60 frames a second) on a mid-range phone, cause no layout shift, and stop completely with reduced motion. Phones get the lighter version.
- CSS scroll-driven animations come first (no script, as in M2-12). A motion library (for example Motion or GSAP ScrollTrigger) is a new dependency and needs the owner's approval in M8-01.

**Acceptance criteria**
- The landing, destination and trip pages have the scroll motion the owner approved in M8-01
- With reduced motion, nothing moves on any page
- No sideways scroll and no layout shift from motion (CLS stays below 0.1); the mobile Lighthouse performance score drops no more than 5 points from the M7 baseline
- A mid-range Android phone scrolls every page without stutter
