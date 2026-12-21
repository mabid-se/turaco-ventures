# M8-08 Large screen scale

Status: approved
Implemented: December 22nd, 2026 (uncommitted, for the owner's review; signed-in screens wait for the owner's check).
Approved: December 22nd, 2026 (owner, in chat: "keep suggestions - approved").
Repo: web
Related spec: M0-07-design-system-and-landing-mockup, M0-12-app-design-tokens (the large-display scale)
Drafted: December 22nd, 2026. Owner's report (M3-08 round 3 review, December 2nd, 2026): "for the QHD screens the
font sizes and spaces are too much".

## Goal

On QHD and wider screens (2560 px and up) the site and the admin keep growing with the screen, but a little less than
today, so text and spaces no longer look oversized. Screens up to Full HD (1920 px) do not change.

## Non-goals

- Laptops, tablets and phones (up to 2199 px): no change.
- New layouts for wide screens (more columns, side panels): the same layout, only a smaller scale.
- Redesigning a screen. A screen that breaks at the new scale gets a small fix here (a fixed `px` size made `rem`);
  anything bigger becomes its own slice.
- The motion work of the other M8 slices.

## Today (DESIGN.md "Large displays scale up")

| Screen width | Root size | Container | Content width |
| --- | --- | --- | --- |
| up to 2199 px (FHD) | 100% (16 px) | 72rem | about 1150 px |
| 2200 to 2999 px (QHD 2560) | 125% (20 px) | 72rem | about 1440 px |
| 3000 px and up (ultrawide 3440, 4K) | 137.5% (22 px) | 80rem | about 1760 px |

The root size is the base font size; type, spacing and cards are all sized from it, so they grow together.

## Acceptance criteria

- AC-1 Given a screen up to 2199 px wide (a 1920 px monitor included), when any page opens, then it looks exactly as
  today: 16 px root, 72rem container.
- AC-2 Given a 2560 px screen (QHD), when any page opens, then the root size is 112.5% (18 px), so text, spaces and
  cards are about 10% smaller than today and the content is about 1300 px wide.
- AC-3 Given a 3440 px screen (ultrawide) or a 3840 px screen (4K), when any page opens, then the root size is 125%
  (20 px) with the 80rem container, and the content is about 1600 px wide.
- AC-4 Given any large screen, then the breakpoints do not move: each page has the same columns and menus as on a
  1920 px screen.
- AC-5 Given a 2560 or 3440 px screen, then no page scrolls sideways, nothing is cut off or overlaps, colour bands
  and hero photos still fill the full width, and photos stay sharp.
- AC-6 Given the HTML mockups, then `mockup.css` uses the same values, so a mockup and its built page match at 2560
  and 3440 px.
- AC-7 Given DESIGN.md "Large displays scale up" and the comment above the rule in both stylesheets, then they give
  the new values and content widths (one table in DESIGN.md, the comments point to it).
- AC-8 Given every screen (public, sign-in, account, admin, error pages), when it is checked at 2560 and 3440 px,
  then AC-5 holds; the checked list and any fixes are recorded in the notes file.

## Affected modules

- `src/app/globals.css`: the large-display rule and its comment.
- `docs/design/mockups/mockup.css`: the same rule and comment.
- `docs/design/DESIGN.md`: "Large displays scale up" under "Spacing and layout".
- Screens with a fixed `px` size that breaks at the new scale (only if AC-8 finds one).

## API contract

Not applicable: styling only.

## Data and transaction behavior

Not applicable: styling only.

## Authorization behavior

Not applicable: no change to who sees what.

## Error behavior

Not applicable: no data is loaded.

## Observability behavior

Not applicable: no new events.

## Assumptions

- A QHD monitor with Windows display scaling at 125% or more reports about 2048 px or less, so it already gets the
  FHD size (AC-1). The change reaches only large screens at 100% scaling.
- The 2200 and 3000 px start points stay; only the sizes change.
- This slice's visual check uses 2560 and 3440 px, an exception to the "375 px and 1280 px only" Playwright rule,
  because those widths are the slice.

## Decisions

- Q1 A: QHD 112.5% (18 px), ultrawide and 4K 125% (20 px), steps at the same 2200 and 3000 px.
- Q2 A: the agent checks public, sign-in and error pages; the owner checks admin and account from the agent's list.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Unit | `src/app/globals.test.ts` | 16 px root and 72rem container below 2200 px |
| AC-2 | Unit | `src/app/globals.test.ts` | 112.5% root from 2200 px |
| AC-3 | Unit | `src/app/globals.test.ts` | 125% root and 80rem container from 3000 px |
| AC-4 | Unit | `src/app/globals.test.ts` | the scale rule sits in width media queries only; html font size reads it |
| AC-6 | Unit | `src/app/globals.test.ts` | mockup.css has the same large-display values as globals.css |
| AC-5, AC-8 | Visual | notes file | screenshots at 2560 and 3440 px (skill visual-check), owner's check of signed-in screens |
| AC-7 | Review | DESIGN.md | owner reads the table and the comments |

Red (December 22nd, 2026): `npm test -- src/app/globals.test.ts`, 2 of 89 failed: AC-2 got 125% and AC-3 got
137.5%. AC-1, AC-4 and AC-6 passed already; they guard what must not change. Green: 89 of 89.
Full run: 400 test files, 2,955 tests passed; lint, typecheck and format check clean.

Visual (December 22nd, 2026, local API and seed data): 21 public, sign-in and error pages at 2560 and 3440 px have
an 18 px and a 20 px root, content 1296 and 1600 px, no sideways scroll, nothing past the edge. Four mockups match.
Admin and account: the owner's check, list in the notes file.

## Implementation notes

- Only the two `--root-size` values changed; the start points and the 80rem container stay.
- Found, not caused here: full-width photos are 1000 to 2048 px wide (`hero-hunza-2830.jpg` is 2048 px), so they
  are stretched on 2560 px and wider screens, as before this slice. Larger source photos would fix it (notes file).
