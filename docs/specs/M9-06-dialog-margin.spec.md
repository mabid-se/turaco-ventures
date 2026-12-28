# M9-06 Dialog margin on phones and tablets

Status: implemented
Approved: December 28th, 2026 (owner, in chat: "keep suggestions - approved").
Repo: web
Related spec: none (no API change)
Drafted: December 28th, 2026, from `docs/milestones/M9-owner-requests.md` (M9-06). The request first said "padding"; the
owner corrected it to **margin** the same day: the space outside the dialog, because it fills the whole width.

## Goal

On phones and tablets, every dialog has clear empty space between it and the screen edges, so it looks like a dialog
and not like a full page.

## Non-goals

- The space inside a dialog (its padding), its text, fields and buttons.
- Photo and receipt viewers: they stay full screen, so the picture is as large as possible.
- The phone menus (website and admin), and dropdowns and date pickers.
- Dialogs on computers (1024 px and wider): no visible change.
- New phone and tablet layouts for the admin forms: that is M8-09 and M8-10.

## Today

| Kind | Example | Side gap on a phone | Side gap on a tablet |
| --- | --- | --- | --- |
| Confirm dialog | "Archive this?" | None up to 384 px | Wide |
| Bottom sheet (10 dialogs) | Get a quote, Invite staff | None | Wide |
| Centred dialog | Add rate, Edit details | 16 px | 16 px for the widest ones |
| Full-screen panel | A section of the trip form | None | None |
| Side panel | A booking request, a review | None | Right side only, as designed |

## Acceptance criteria

- AC-1 Given a phone (320 to 639 px), when a confirm dialog opens, then it has a 16 px gap on the left and right.
- AC-2 Given a phone, when one of the 10 bottom sheets opens, then it is a card with a 16 px gap on the left, right and
  bottom, and all four corners are rounded.
- AC-3 Given a tablet (640 to 1023 px), when any dialog opens, then the gap on each side is at least 24 px.
- AC-4 Given any other centred dialog or the admin search on a phone, then its 16 px side gap stays.
- AC-5 Given a dialog taller than the screen (a small phone, or a phone on its side), then a gap of at least 16 px stays
  above and below, and the content scrolls inside the dialog. Today "More filters" and the confirm dialog cannot scroll.
- AC-6 Given a computer (1024 px and wider), then every dialog has the same width and position as before.
- AC-7 Given a photo viewer, a receipt viewer, a side panel or a full-screen form section, then it looks as before.
- AC-8 Given a developer adds a dialog that touches the side edges, then a test fails, unless it is a listed exception.

## Affected modules

- `src/app/_components/ui`: the shared dialog and confirm dialog.
- `src/lib/utils.ts`: the shared bottom sheet style (7 admin dialogs).
- The quote, booking request and review dialogs in `src/app/(public)/_components`.
- Dialogs that set their own position or height, such as More filters and Edit photos.
- `docs/design/DESIGN.md`: the dialog rule. `docs/reference/full-test-flow.md` (both repos): remove the known issue.

## API contract

Not applicable: only the look of dialogs changes.

## Data and transaction behavior

Not applicable: no data is read or saved differently.

## Authorization behavior

Not applicable: who can open each dialog does not change.

## Error behavior

- Error messages inside a dialog can make it taller; AC-5 still holds.

## Observability behavior

Not applicable: no new events or logs.

## Decisions

Owner, December 28th, 2026:

- Q1 A: bottom sheets become a card near the bottom of the phone screen, with a gap around it.
- Q2 A: the gap is 16 px on phones and 24 px on tablets, the same as the side gap of our pages.
- Q3 A: panels that fill the phone screen on purpose stay as they are (form sections, booking request, review).

## Assumptions

- "Phone" and "tablet" follow the design's sizes: under 640 px, and 640 to 1023 px.
- The causes come from reading the code; the build starts by measuring them in a browser.

## Test evidence

Plan. The unit tests cannot measure a real screen, so they check the shared styles; a browser measures the real gaps.

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | component | `src/app/_components/shared/ConfirmDialog.test.tsx` | keeps a side gap on phones |
| AC-2 | component | the quote, booking request, review and Invite staff tests | bottom sheet is a card with a gap |
| AC-3, AC-4 | component | `src/app/_components/ui/dialog.test.tsx` (new) | side gap on phones and tablets |
| AC-5 | component | same file, and the More filters test | height is limited and the content scrolls |
| AC-8 | unit | `src/app/dialog-margin.test.ts` (new) | no dialog touches the edges, except the listed ones |
| AC-1 to AC-7 | browser | measured at 320, 375, 768 and 1280 px, and 667 x 375 px | gaps before and after, one dialog of each kind |

Red (December 28th, 2026): 9 new tests failed for the expected reason: no gap, or no height limit.

Green (December 28th, 2026): 404 test files and 3,041 tests pass; lint, typecheck and format check clean.

Browser, 15 dialogs and panels at the sizes above, plus 568 x 320, 639, 640 and 1023 px: 16 px side gaps on phones, 24 px
or more on tablets, 16 px or more above and below. At 1280 px nothing moved; the admin search had no "before" reading.

Limit: on a screen lower than 320 px (a small phone on its side with the browser bars showing) the gap above and below is
5% of the height, so 15 px at 300 px.
