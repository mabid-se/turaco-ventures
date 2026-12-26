# M8-01 Interactive motion direction

Status: approved
Approved: December 22nd, 2026 (owner, in chat: "m8-01 approved go ahead").
Repo: web
Related spec: M2-12-premium-ux-direction (the calm base and the Motion table)
Drafted: December 22nd, 2026. Owner (November 28th, 2026; decision 36): "interactive contents on scrolling, parallax
etc. the moving content ... obviously not too much and too shaky but to some extent."
Tests: n/a (design docs and mockups)

## Goal

Write the rules for richer scroll motion in DESIGN.md, and show the landing page with that motion in three options
so the owner can pick one. The chosen option sets the level for M8-02 to M8-06.

## Non-goals

- Any change in `src/`: the app gets the motion in M8-02 (built screens) and M8-03 (landing).
- Motion for the destination, trip, listing, form, account and admin pages: M8-04 to M8-06 use these rules.
- The device and speed measurement: M8-07.
- New photos or illustrations, beyond what an option needs (Q2).

## Acceptance criteria

- AC-1 Given DESIGN.md "Motion", then a new "Scroll motion" part lists each new kind (layered hero, row ease-in,
  count-up, photo depth, sticky photo with changing captions): where it goes, how far and how fast it moves.
- AC-2 Given those rules, then they set limits: only opacity and transform, at most one scroll-linked effect in view
  at a time, a short travel (about 2rem for an ease-in), and nothing that moves when the visitor stops scrolling.
- AC-3 Given a phone or a touch screen, then the rules say which kinds it gets (the lighter version) and which it
  never gets (parallax, scroll-tied sideways movement).
- AC-4 Given reduced motion, then the rules say nothing moves: each part shows its end state at once, and figures
  show their final number.
- AC-5 Given a browser without scroll-linked CSS, then the rules say the page shows still and complete; no content
  waits for motion to be seen.
- AC-6 Given the speed budget, then DESIGN.md states it: no layout shift from motion (CLS below 0.1), smooth
  scrolling on a mid-range Android phone, and the mobile Lighthouse score at most 5 points under the M7 baseline.
- AC-7 Given the new mockup `m8-01-landing-motion.html`, then a "Mockup options" panel switches between the three
  levels below on the same landing page, at 375 px and 1280 px.
- AC-8 Given any option, then it follows AC-2 to AC-5 (checked with reduced motion on and at 375 px).
- AC-9 Given the two hardest effects of M8 (the sticky photo with changing captions, used in M8-03 and M8-04, and
  the trip grid that rearranges when a filter changes, M8-05), then each works without a library in Chrome, Edge and
  Safari: the first in option C, the second in the proof page `m8-01-trips-filter-motion.html`.
- AC-10 Given AC-9 passes, then DESIGN.md and the milestone file record "no motion library in M8" in one line. If a
  proof fails, the owner chooses a library in this slice, before M8-02 starts.

## Landing options (AC-7)

| Option | What moves on the landing, on top of today's M2-12 base |
| --- | --- |
| A Calm plus | Hero: photo slower, text slightly faster (two layers). Trip and audience cards ease in row by row |
| B Story | A, plus photo depth (card photos move a little slower than their cards) and figures that count up once |
| C Cinematic | B, plus a "How it works" part where the photo stays, its captions change and the one in view lights up |

Round 2 review (owner, December 22nd, 2026): the options were too alike and the sideways strip felt wrong with a
mouse. The strip is gone (notes, "Round 2 review"); B got photo depth, A's ease-in now finishes in view.

## Affected modules

- `docs/design/DESIGN.md`: "Motion" gets the "Scroll motion" part and the budget.
- `docs/design/mockups/m8-01-landing-motion.html` (new, a copy of `m1-01` with the options).
- `docs/design/mockups/m8-01-trips-filter-motion.html` (new, a copy of `m1-04` where the chips rearrange the grid).
- `docs/design/mockups/index.html` and `README.md`: both screens listed as needs review.
- `docs/design/mockups/mockup.js` and `mockup.css`: the new motion utilities, in the M2-12 pattern.
- `docs/milestones/M8-interactive-experience.md`: the decisions in one line each.

## API contract

Not applicable: design docs and mockups only.

## Data and transaction behavior

Not applicable: no data.

## Authorization behavior

Not applicable: public landing page only.

## Error behavior

Not applicable: no data is loaded.

## Observability behavior

Not applicable: no new events.

## Assumptions

- `m1-01-landing.html` stays the approved landing; the chosen option is copied into it after approval.
- Count-up and row ease-in may use a few lines of plain script in the mockup (an in-view observer, never a scroll
  listener); everything else uses the browser's scroll-linked CSS, as in M2-12.
- The M7 baseline is the M7-02 Lighthouse table; it is still empty, so M8-07 needs it filled first.
- Two rounds: round 1 DESIGN.md rules, round 2 the landing options and the filter proof page.

## Decisions

- Q1 A, settled for all of M8 in this slice: no motion library; AC-9 proves the two hardest effects first (AC-10).
- Q2 A: the layered hero uses two layers from today's photo (photo slower, text faster); no new artwork.

## Test evidence

Tests: n/a (design docs and mockups). Checks instead:

| AC | Check |
| --- | --- |
| AC-1 to AC-6, AC-10 | Owner reads DESIGN.md "Scroll motion" (round 1) |
| AC-7 | Screenshots of each option at 375 px and 1280 px (skill visual-check) |
| AC-9 | Both proofs in Chrome, Edge and Safari (or the owner's iPhone); Firefox shows them still |
| AC-8 | Each option with reduced motion on, and in a browser without scroll-linked CSS |
| All | `src/app/tailwind-conventions.test.ts` and the mockup token tests still pass |

Round 1 (December 22nd, 2026): DESIGN.md "Scroll motion" approved by the owner ("keep suggestions go ahead"; sample
figures for the count-up). Round 2 (the same day): both mockups built; checks in Chromium (Chrome 159, the Edge
engine) at 1280 px and 375 px:

- AC-7, AC-8: the switch turns each option's effects on and off; no sideways scroll at 375 px; phones get only the
  ease-in and count-up (strip is a swipe row, story steps stacked); reduced motion stops all scroll motion and shows
  the final figures; no script errors.
- AC-9 in Chromium: the sticky photo stays put and photos 2 and 3 fade in with their steps; the filter runs a view
  transition on the cards only. Safari not checked yet (owner: iPhone for the filter page, a Mac for the story).
- 96 of 96 stylesheet and Tailwind rule tests pass (`globals`, `tailwind-conventions`, `tailwind-canonical`).
