# M2-12 Premium UX direction, motion rules and mockup refresh

Status: implemented
Repo: web
Related spec: M2-08-m2-mockups (rounds 3 and 4 set the new style), M2-13-searchable-selects (the built searchable dropdown), M8-02-motion-on-built-screens (builds these motion rules in `src/`; moved from M2-14, decision 37). Decision 34. Q&A: `M2-12-premium-ux-direction-notes.md`.
Drafted: November 27th, 2026
Approved: November 27th, 2026 (owner)
Implemented: November 28th, 2026; all three rounds approved by the owner (round 1 November 27th, rounds 2 and 3 November 28th, 2026).
Tests: n/a (design docs and mockups). The mockup checks still run: `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts`.

## Goal

Write the owner's direction (modern, premium and enjoyable for guests, customers and staff), the motion rules and the searchable dropdown rule into DESIGN.md. Then bring the earlier mockups (`m1-01` to `m1-11`, `m2-01` to `m2-08`) up to the level of the approved `m2-09` to `m2-12`.

## Non-goals

- No change to `src/`. The built screens get the motion in M8-02 (D6); dropdowns were built in M2-13.
- No new colour, font, radius or shadow token. The palette and the "Basecamp" look stay.
- No new screens, routes, fields or states. Content and layout of approved screens stay, except `m2-07` and `m2-08` (AC-8).
- No redesign of public cards and sections (D5): only motion, dropdowns, the joined phone and small polish.
- No change to `m2-09` to `m2-12`: they already follow the new style.
- No page-to-page transitions; looked at again in M7 (D4).
- No richer scroll motion (layered parallax, scroll-linked storytelling): milestone M8, after launch (owner, November 28th, 2026; decision 36).

## Acceptance criteria

AC-1 (Direction)
Given DESIGN.md, When the owner reads "Direction",
Then it says in plain words what premium means here (calm space, clear hierarchy, soft depth, quick feedback, no dense grey admin grids), for public, account and admin pages alike.

AC-2 (Quality reference)
Given the dashboard idea reference in DESIGN.md,
When its link is opened, Then it points to `https://demo.codeandchill.store/tendly/` (not `/tendly/home`, which answers 404) as a source of ideas, not a level to match (owner, November 27th, 2026), and the same fix is made in `docs/PROGRESS.md` and `docs/reference/mockup-brief.md`.

AC-3 (Motion rules)
Given the Motion section, When it is read,
Then "Only functional motion" is replaced by one table of motion kinds (see Motion kinds below) with duration, easing and the Tailwind default utilities, and the Do and Don't list no longer forbids the motion it allows.

AC-4 (Reduced motion)
Given any mockup with `prefers-reduced-motion: reduce` emulated,
When menus, dialogs, filters and state switches are used or the page is scrolled, Then nothing slides, grows, fades or moves with the scroll, and nothing plays by itself; the result appears at once.

AC-5 (Dropdown rule)
Given DESIGN.md, When the components table is read,
Then it says every single-choice select in every screen is the searchable dropdown (never a native `<select>`), and has a row for the multi-select filter chip with Include and Exclude from the approved `m2-09`.

AC-6 (Public mockups refreshed)
Given `m1-01` to `m1-08`, `m1-10` and `m1-11`,
When they are opened, Then every native `<select>` is the searchable dropdown, every phone field is the joined country code and number box, and menus, dialogs, sheets, the photo viewer, filters and form state swaps use the motion kinds.

AC-7 (Auth mockups refreshed)
Given `m2-01` to `m2-06`, When their preview states are switched,
Then states enter with the motion kinds, the polish matches `m2-12` (inputs, buttons, focus), and the approved frame (split on desktop, glass on phones) stays.

AC-8 (Admin shell and 403: three options, D3)
Given `m2-07` and `m2-08`, When they are opened,
Then a "Design" switch shows three new options at the `m2-09` and `m2-10` level for the shell, dashboard cards, "Newest leads" list and 403 page; the Role, Menu and Dashboard switches work in each. After the owner chooses, the others stay in the file with the switch commented out, as in M2-08.

AC-9 (Shared mockup rules)
Given every refreshed file, When it is checked at 375, 768 and 1280 px in light and dark,
Then there is no sideways scroll, no console error, no `style` attribute, `<style>` block or hex colour, motion follows the Motion kinds table, and the convention tests pass.

AC-10 (Review status)
Given `README.md` and `index.html` in the mockups folder,
When a round is drafted, Then each refreshed screen shows "needs review (M2-12)"; when the owner approves, the date replaces it.

## Motion kinds

| Kind | Where | Duration and easing | What moves |
| --- | --- | --- | --- |
| Control feedback | Buttons, chips, rows on hover and press | 150 ms | Colour; a slight press shrink |
| Popover open | Dropdowns, menus, date picker, filter chips | 150 ms, ease-out | Fade in, grow from 95 % |
| Overlay open | Dialogs, sheets, command palette, photo viewer | 300 ms, ease-out | Fade in and grow; sheets slide from their edge |
| Grow and shrink | Sidebar rail expand, accordions, "More filters", panels that open in place | 300 ms, ease-out | Size grows and shrinks smoothly |
| Content swap | Preview states, filtered rows, tabs, loaded data | 300 ms | Fade in |
| Scroll reveal | Page sections as they come into view (D1) | Linked to scrolling | Fade up a little |
| Hero parallax | Photo heroes, from 1024 px with a mouse (D1) | Tied to scroll | The photo moves slower than the page |
| Photo hover | Cards with photos | 500 ms | Gentle zoom (existing) |
| Loading | Skeletons, busy buttons | Loops while loading | Pulse, spinner (existing) |

Closing shrinks back and is quicker than opening. Nothing else loops. Lists and table rows never reveal on scroll. Admin pages use the same kinds as public pages (D2); they have no photo heroes, so no parallax.

## Affected modules

- `docs/design/DESIGN.md`: Direction, idea reference, Motion, components table, Do and Don't.
- `docs/design/mockups/`: `m1-01` to `m1-08`, `m1-10`, `m1-11`, `m2-01` to `m2-08`; `README.md` and `index.html` status; `mockup.css` and `mockup.js` only for a shared motion or dropdown helper.
- `docs/PROGRESS.md`, `docs/reference/mockup-brief.md`, `docs/milestones/M2-authentication-and-admin-shell.md`: the Tendly link and the slice status.

## API contract

Not applicable: design docs and static mockups.

## Data and transaction behavior

Not applicable: sample data stays hard-coded; mockup forms never submit.

## Authorization behavior

Not applicable: no sign-in in mockups. The `m2-07` and `m2-08` role switches keep the M2-08 table.

## Error behavior

Not applicable at runtime. Every existing preview state (errors, loading, empty, too many, unreachable) stays and gets the content swap motion.

## Observability behavior

Not applicable: mockups send and log nothing. Each screen opens with no console errors.

## Rounds

| Round | What | Unblocks |
| --- | --- | --- |
| 1 | DESIGN.md (AC-1 to AC-3, AC-5) | M2-05 and every later screen build on written rules |
| 2 | Public mockups (AC-6) | M8-02 for public pages |
| 3 | Auth, admin shell and 403 mockups (AC-7, AC-8; the owner picks one of three options) | M8-02 for auth and admin pages |

The owner approves each round before the next starts. The spec is implemented when all three are approved.

Round 1 approved by the owner on November 27th, 2026 (drafted the same day): DESIGN.md Direction ("Premium, modern and enjoyable"), the fixed idea reference link, the Motion table and rules, the dropdown rule and the filter chip row, and the Do and Don't line. The scroll reveal and parallax utilities come with round 2.

Round 2 approved by the owner on November 28th, 2026 (drafted November 27th, 2026): the ten M1 screens (AC-6), the `scroll-reveal` and `scroll-parallax` utilities in `mockup.js` (listed in DESIGN.md), the button press in `mockup.css`, and a fix for Escape in an open photo viewer (it threw before). Convention tests green; scripted check at 375, 768 and 1280 px in light and dark clean; reduced motion turns every transition, the reveal and the parallax off; screenshots in `.playwright-mcp/m2-12/`.

Round 3 approved by the owner on November 28th, 2026 (drafted the same day; dashboard B split, 403 B guide, D7 and D8): `m2-07` with three dashboard designs (A spotlight, B split, C bento) and `m2-08` with three 403 designs (A card, B guide, C bold), each behind a "Design" switch, with the Role, Menu, Dashboard and Who switches working in each (AC-8); the motion on `m2-01` to `m2-06` and on the admin shell (AC-7). The approved `m2-09` to `m2-12` keep their shell as it is (non-goal), so their user menu and admin menu open without the new motion until M8-02. Convention tests green; scripted check of every preview state at 375, 768 and 1280 px in light and dark clean; reduced motion stops every transition; screenshots in `.playwright-mcp/m2-12/` (`r3-*`).

## Assumptions

- Durations and easing use Tailwind defaults (`duration-150`, `duration-300`, `duration-500`, `ease-out`, `starting:`, `motion-reduce:`), as in `m2-09`. Scroll reveal and parallax need named utilities (M0-13 rules), added to `mockup.js` and listed in DESIGN.md here, and mirrored into `globals.css` by M8-02.
- Scroll reveal and parallax use the browser's own scroll-linked CSS, no script; browsers without it show the page still.
- The global reduced-motion rule in `mockup.css` stays; each animated element also gets `motion-reduce:transition-none`.
- A refreshed screen keeps its approved options code (frames, layouts) and its commented-out switches.

## Decisions (owner, November 27th, 2026)

- D1 Scroll motion: C, a fade up per section plus hero parallax. The fade up is linked to scrolling and plays again each time a section comes into view (owner, November 27th, 2026, Q6 A; it was "one-time"). Limits (agent's suggestion, accepted with C): parallax only on photo heroes, from 1024 px with a mouse, never on phones; both off with reduced motion.
- D2 Admin motion: A, the same kinds as public, including grow and shrink transitions.
- D3 `m2-07` and `m2-08`: B, three new options; the owner chooses one (AC-8).
- D4 Page-to-page transitions: not now; looked at again in M7.
- D5 Public refresh: motion, dropdowns, the joined phone and small polish (spacing, hover depth); no card or section redesign.
- D6 App motion (owner, November 28th, 2026; decision 37): M2-12 stays design docs and mockups. M2-14 moves to M8 as `M8-02-motion-on-built-screens`; screens built from M2-05 on add their motion in their own slice.
- D7 Dashboard design (owner, November 28th, 2026): B split. `m2-07` opens in it; A spotlight and C bento stay in the code with their switch commented out.
- D8 403 design (owner, November 28th, 2026): B guide. `m2-08` opens in it for staff and customers; A card and C bold stay in the code with their switch commented out.

## Open questions

None.

## Test evidence

Tests: n/a (design docs and mockups). Evidence per round: screenshots at 375 and 1280 px in light and dark under `.playwright-mcp/m2-12/` (gitignored), a scripted browser check, and the checklist in `docs/reference/mockup-brief.md` section 10.5.

| AC | Check | Evidence |
| --- | --- | --- |
| AC-1, AC-3, AC-5 | Sections present, old Motion line and Don't line gone | Owner review of DESIGN.md (round 1) |
| AC-2 | No `codeandchill.store/tendly/home` link left outside this spec and its notes | grep |
| AC-4 | Reduced motion emulated: computed durations near 0, no autoplay, sections and hero still while scrolling; no parallax at 375 px | Scripted browser check (rounds 2, 3) |
| AC-6 | No `<select>` in the M1 files; dropdowns open, search and pick; phone box joined | grep and scripted check (round 2) |
| AC-7, AC-8 | Preview states, switches and layout A work; screenshots match `m2-09` level | Scripted check and screenshots (round 3) |
| AC-9 | `scrollWidth == innerWidth`, no console errors, 0 `style` and hex; convention tests green | Scripted check, grep, `npm test` |
| AC-10 | Status rows per round | `README.md` and `index.html` review |

Repo checks after each round: `npm test -- src/app/tailwind-conventions.test.ts src/app/tailwind-canonical.test.ts`, `npm run format:check`, `npm run lint`, `npm run typecheck`.
