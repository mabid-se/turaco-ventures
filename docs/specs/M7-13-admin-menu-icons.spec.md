# M7-13 Admin menu icons

Status: implemented
Approved: December 15th, 2026 (owner, in chat: "approved").
Implemented: December 15th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: M2-03-admin-shell, M3-08-m3-mockups (mockup `m2-07`, `m3-07`, `m6-04`)
Drafted: December 15th, 2026 (owner's report: "Why the icons for destination, trips, hotels and Transport are same").

## Goal

Each item in the admin menu and the command palette shows its own icon, as the approved mockups do.
Today Destinations, Trips, Hotels and Transport all show the same mountain icon.

## Non-goals

- New icons or a new menu order: the mockups stay as approved.
- Visitors and IP blocks: not in the mockups; they keep their current icons.
- Who sees which item: the roles stay as they are.

## Acceptance criteria

- AC-1 Given the admin menu, then each item shows the icon from the mockup:

| Item | Icon (Lucide) | Item | Icon (Lucide) |
| --- | --- | --- | --- |
| Dashboard | layout-dashboard | Vendors | briefcase |
| Leads | inbox | Trip runs | compass |
| Quotations | file-text | Reports | chart-column |
| Booking requests | calendar-check | Reviews | star |
| Destinations | map-pin | Staff | users |
| Trips | route | Visitors | globe (kept) |
| Hotels | bed | IP blocks | shield-ban (kept) |
| Transport | bus | | |

- AC-2 Given the command palette (Ctrl+K), then each page in its list shows the same icon as in the menu.
- AC-3 Given the collapsed menu rail, then the four content items can be told apart by icon alone; each keeps its
  name as a tooltip.

## Affected modules

- `src/app/_components/layout/AdminShell/` (menu and command palette): the icon is chosen per menu item, not per
  permission area. Today four items share the area `content`, so they share one icon.
- `src/lib/auth` menu list: no change to names, links or roles.

## API contract

Not applicable: no API call changes.

## Data and transaction behavior

Not applicable: icons only.

## Authorization behavior

No change. The menu still shows only the items the person's role may see; the API is the real gatekeeper.

## Error behavior

Not applicable: no data is loaded.

## Observability behavior

Not applicable: no new events.

## Assumptions

- Mockup `m6-04-reports.html` is the latest approved menu (checked December 15th, 2026); the table follows it.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | Unit | `AdminShell/AdminNav.test.tsx` | `navIcon` picks the mockup icon for every menu item |
| AC-3 | Unit | `AdminShell/AdminNav.test.tsx` | the four content items have four different icons |

Red (December 15th, 2026): the first render tests failed for Destinations (mountain, not map-pin) and found one icon
for the four content items. They were then rewritten as `navIcon` unit tests (the lint rule forbids reading the SVG).

Green (December 15th, 2026): full run 396 test files, 2,855 tests passed; lint, typecheck and format check clean.

## Implementation notes

- `navIcon(item)` in `AdminNav.tsx` picks the icon by link for the four content pages, else by area; the menu and the
  command palette both use it.
