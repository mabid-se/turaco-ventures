# M1-11 Destinations filter card and photo gallery

Status: implemented
Approved: December 18th, 2026 (owner, in chat: "keep your suggestions ... approved").
Implemented: December 18th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: M1-03-destinations-list-and-detail (AC-3, AC-5), M1-04-trips-list-and-detail (AC-5, shared gallery)
Drafted: December 18th, 2026. The owner's choices from the M1-03 visual check (December 17th, 2026): filter card A
(match the mockup, search and region in one row) and gallery B (stretch the tiles when there are few photos).

## Goal

On `/destinations`, search and the region chips sit side by side, as in mockup `m1-02`. On destination and trip
pages, a gallery with one to three photos fills its row with no empty space.

## Non-goals

- Filtering, sorting, search matching and the URL (`q`, `region`, `sort`): unchanged.
- The trips filter card (`/trips`): unchanged.
- Galleries with four or more photos, and the full-screen photo viewer: unchanged.

## Acceptance criteria

- AC-1 Given `/destinations` on a computer (1024 px and wider), then the filter card shows "Search destinations" and
  "Region" side by side in one row, tops aligned, with no empty block (mockup `m1-02`).
- AC-2 Given a phone or tablet (under 1024 px), then search sits above the region chips, both full width.
- AC-3 Given the "Sort by" dropdown, then it sits on the line just above the destination cards, on the right (Q1 A),
  keeps its three choices and still updates the list and `?sort=`.
- AC-4 Given a gallery on a computer or tablet (640 px and wider), then it fills its row with no empty space:

  | Photos | Tiles |
  | --- | --- |
  | 1 | one tile, full width |
  | 2 | two equal tiles, half width each |
  | 3 | one large tile on the left half; two tiles stacked on the right half |
  | 4 or more | unchanged: one large tile and three smaller, "+N" on the last |

- AC-5 Given a gallery on a phone (under 640 px) with two photos, then the second tile spans the full width under
  the first. One photo and three or more stay as today.
- AC-6 Given any gallery, then every tile still opens the photo viewer at its photo, with the same labels.
- AC-7 Given light and dark at 375 and 1280 px, then both pages show no sideways scroll and no console errors.

## Affected modules

- `src/app/(public)/destinations/_components/DestinationFilterCard.tsx` and `DestinationFilter.tsx`.
- `src/app/_components/shared/PhotoGallery.tsx` (used by destination and trip pages).
- `docs/design/DESIGN.md`: one line for the gallery with few photos.

## API contract

Not applicable: no change to what the pages request; same data, new layout.

## Data and transaction behavior

Not applicable: layout only; the filter keeps its state in the URL as before.

## Authorization behavior

Not applicable: public pages, no change to who sees what.

## Error behavior

Not applicable: the loading, no-match, empty and error states of M1-03 are unchanged.

## Observability behavior

Not applicable: no new events.

## Decisions

- Q1 A: "Sort by" moves out of the card to the line above the cards, on the right, so the card matches the mockup.

## Assumptions

- The trip page gets AC-4 and AC-5 too, because both pages share one gallery; the owner's choice B applies there.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | Component | `DestinationFilter.test.tsx` | only search and region in the card; one row from lg |
| AC-3 | Component | `DestinationFilter.test.tsx` | "Sort by" in its new place still sorts and sets `?sort=` |
| AC-4, AC-5 | Component | `PhotoGallery.test.tsx` | tile layout for 1, 2 and 3 photos; 4+ unchanged |
| AC-6 | Component | `PhotoGallery.test.tsx` | each tile opens the viewer at its photo (existing test kept) |
| AC-7 | Manual | Playwright screenshots | both pages, 375 and 1280 px, light and dark |

Red (December 18th, 2026): 5 failed (the old tile layouts; "Sort by" still in the card). Green: 23 of 23 in the two
files; full run 399 test files, 2,919 tests passed; lint, typecheck and format check clean.

Visual check (AC-7, local web and API, Playwright at 375 and 1280 px, light and dark): `/destinations`,
`/destinations/hunza-valley` and `/trips/hunza-autumn-escape` match AC-1 to AC-4 with three photos; no sideways
scroll. The local data has no destination with one or two photos, so those layouts rest on the component tests.
Console: a `500` from `POST /public/visits` (the local development database lacks the `visit` table) and a hydration
warning on the hotel card's "Request booking" link; both appear without this change too.
