# M7-16 Thin brand scrollbars

Status: implemented
Approved: December 17th, 2026 (owner, in chat: "approved go ahead").
Implemented: December 18th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: M0-12-app-design-tokens, M0-13-tailwind-default-utilities (`scrollbar-none`)
Drafted: December 17th, 2026. Owner's report (screenshot of the destination Edit details dialog): the scrollbar is
the browser's thick grey bar with arrows, and it runs into the dialog's rounded corner. "Make it thinner and rounded
where needed, especially in dialogs, in our palette colors, for both light and dark."

## Goal

Every scrolling area (the page, dialogs, side sheets, menus, lists, tables, the text editor) shows one thin, rounded
scrollbar in the brand colors, in light and dark, instead of the browser's default bar.

## Non-goals

- Tab rows that use `scrollbar-none`: they stay without a bar.
- Phones and tablets: their browsers draw their own floating bars; we leave them alone.
- Custom scrolling (a JavaScript scroll area): the browser's own scrolling stays.

## Acceptance criteria

- AC-1 Given any scrolling area on a computer, then its bar is thin (10 px, a 6 px handle), has no arrow buttons,
  and its handle is a fully rounded pill with a small gap on each side.
- AC-2 Given the light theme, then the handle is a soft ink (slate blue) on a clear track, and turns Ocean blue when
  the pointer is over it or drags it. Given the dark theme, the same in its lighter versions on the navy background.
- AC-3 Given a dialog or side sheet with rounded corners (for example destination Edit details), then the bar stays
  inside the rounded edge: it starts below the top corner and ends above the bottom corner.
- AC-4 Given Firefox, then the bar is thin and uses the same two colors (Firefox does not allow a custom shape).
- AC-5 Given Chrome, Edge and Safari, then AC-1 to AC-3 hold.
- AC-6 Given the colors, then they come from two new design tokens, one for the handle and one for its hover, set in
  both themes; no hex values. The handle is visible against the page, cards and dialogs (at least 3:1 against the
  background, the WCAG rule for parts of a control).
- AC-7 Given the HTML mockups, then they show the same scrollbar (their tokens mirror the app's).

## Affected modules

- `src/app/globals.css`: the two tokens in `:root` and `.dark`, and the scrollbar rules in the base layer.
- `docs/design/mockups/mockup.css`: the same tokens and rules (the token test requires the mirror).
- `docs/design/DESIGN.md`: the two tokens in the palette table and one line under "Spacing and layout".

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

- Handle colors: light and dark use the field-border ink (`--input`'s value), hover and drag use Ocean (`--ring`'s
  value), all passing AC-6. Listed in DESIGN.md.
- One rule for the whole site, so new screens get it without extra classes.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-5 | Unit | `src/app/globals.test.ts` | thin bar, no arrow buttons, pill handle in Chrome, Edge and Safari |
| AC-2, AC-6 | Unit | `src/app/globals.test.ts` | handle and hover tokens; hover is Ocean; 3:1 on background, card and popover in both themes |
| AC-3 | Unit | `src/app/globals.test.ts` | the track keeps clear of rounded corners everywhere but the page |
| AC-4 | Unit | `src/app/globals.test.ts` | Firefox gets the thin width and the two colors |
| AC-7 | Unit | `src/app/globals.test.ts` | mockup.css draws the same; the token mirror tests cover the new tokens |

Red (December 18th, 2026): 15 failed (no tokens, no rules). Green: 91 of 91 in the stylesheet tests; full
run 399 test files, 2,912 tests passed; lint, typecheck and format check clean.

Visual check: not done by the agent. Headless Edge hides scrollbars, and the admin needs a signed-in session; the
owner checks in Chrome (light and dark): a long Edit details dialog, a long admin list, and the page.

## Implementation notes

- Chrome turns off the pill shape when `scrollbar-width` is set, so the thin width and colors are only for browsers
  without `::-webkit-scrollbar` (Firefox), inside `@supports not selector(::-webkit-scrollbar)`.
- The page's own scrollbar keeps its full height; every other vertical track keeps 1.125 rem clear at each end (the
  largest dialog corner).
