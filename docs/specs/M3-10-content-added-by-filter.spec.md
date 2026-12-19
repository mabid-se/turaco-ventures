# M3-10 "Added by" on the content lists

Status: implemented
Approved: December 20th, 2026 (owner: "1 a, 2 a", then "approved")
Repo: web
Related spec: API `M3-11-content-created-by-filter` (merged December 20th, 2026, PR #100); web `M3-03` to `M3-06`
(the four panels)
Drafted: December 20th, 2026. The owner asked for an "uploaded by" filter on the admin destinations list, then chose
all four content lists (API Q1 B).

## Goal

Staff see who added each destination, hotel, vehicle and trip, and can filter the four admin lists by that person.

## Non-goals

- Who last edited an item (the API does not record it).
- Changing who added an item; the API sets it and nobody can change it.
- Public pages: they never show staff names.

## Acceptance criteria

- AC-1 Given any admin list (Destinations, Hotels, Transport, Trips), when it loads, then the toolbar has an "Added by"
  chip after Status, with Include or Exclude like the other chips.
- AC-2 Given the "Added by" chip opens, then it lists "Unknown" first, then each person who added at least one item of
  that kind, by name, with a search box.
- AC-3 Given people or "Unknown" are chosen, then only matching items show, the chip reads like the others ("Added by:
  Hina Raza +1"), and the list goes back to page 1.
- AC-4 Given the chosen values, then they stay in the address (`createdBy`, `createdByMode`), so reload, Back and a
  shared link keep them. "Clear filters" clears them too.
- AC-5 Given an address with a value that is neither an id nor `unknown`, then the list ignores that value.
- AC-6 Given a row, then a grey line under its name reads "Added by <name>", or "Added by: unknown" (Q1 A).
- AC-7 Given an item's page, then the same line shows under its title (Q2 A).
- AC-8 Given the list of people fails to load, then the chip still offers "Unknown" and shows "Could not load the
  team" with "Try again"; the rest of the list works.

## Affected modules

- `/admin/destinations`, `/admin/hotels`, `/admin/transport`, `/admin/trips`: their filters, rows and item pages.
- `src/lib/content-list.ts` and the four list libs (`destinations`, `hotels`, `vehicles`, `trips`): the new chip.
- `src/hooks`: one small hook for the people of each kind.
- `src/lib/api/generated` and `src/types/schemas.ts`: regenerated from the API's `main` (`npm run generate:type`).

## API contract

| Operation                                                                                | Request                                               | Answers used                             |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------- |
| `listAdminDestinations`, `listAdminHotels`, `listAdminVehicles`, `listAdminTrips`        | adds `createdBy[]` (ids or `unknown`), `createdByMode` | each row's `createdBy` (`{ id, name }` or `null`) |
| `getAdminDestination`, `getAdminHotel`, `getAdminVehicle`, `getAdminTrip`                | unchanged                                             | `createdBy`                              |
| `listDestinationCreators`, `listHotelCreators`, `listVehicleCreators`, `listTripCreators` | none                                                  | `data: [{ id, name }]`, by name          |

## Data and transaction behavior

- The chip is one more content-list chip: kept in the URL with the API's names, sent to the list as is.
- The people of each kind are loaded once per page visit and refreshed after this person adds an item of that kind.
- Read-only slice: no forms, no saving.

## Authorization behavior

- Every staff role that sees a content list sees the chip and the names (API `content:read`). The API is the gatekeeper.

## Error behavior

- List loading, empty and error states stay as they are. A filter that matches nothing uses the existing "No …
  match" state.
- The people list failing is handled as AC-8; a `401` or `403` follows the admin shell's existing handling.

## Observability behavior

Not applicable: no new events; names are never sent to error tracking or analytics.

## Assumptions

- No new mockup: the chip copies the existing chips (the leads "Assigned to" chip with "Unassigned" is the model).

## Decisions

- Q1 A: a row shows a grey line under the name ("Added by Hina Raza"; "Added by: unknown" when there is no one); no new
  column (owner, December 20th, 2026).
- Q2 A: an item's page shows the same grey line under its title (owner, December 20th, 2026).

## Test evidence

| AC          | Level     | File                                                    | Test                                                     |
| ----------- | --------- | ------------------------------------------------------- | -------------------------------------------------------- |
| AC-4, AC-5  | unit      | `src/lib/content-list.test.ts`                          | each list keeps people and Unknown in the URL            |
| AC-6, AC-7  | unit      | `src/lib/content-list.test.ts`                          | "Added by Hina Raza" or "Added by: unknown"              |
| AC-1 – AC-6 | component | `src/app/admin/_components/ContentList/AddedByChip.test.tsx` | chip, options, filtered request on page 1, rows     |
| AC-8        | component | `AddedByChip.test.tsx`                                  | people fail: Unknown stays, "Try again" shows            |
| AC-7        | component | the four `…Detail.test.tsx`                             | "Added by" line under the title                          |

The component file runs each case for all four lists.

Red (December 20th, 2026): 30 failed (no "Added by" chip, no line on rows or pages, `addedByLine` missing).

Green (December 20th, 2026): the 30 pass. Full run: 400 files, 2,949 tests passing; lint, typecheck and format clean.

## Implementation notes

- The people of each kind load with the list and refresh with it after any add, edit or archive.
- The chip goes last in each list's URL, so older links keep their order.
- Client regenerated from the API's `main` (`npm run generate:type`).
