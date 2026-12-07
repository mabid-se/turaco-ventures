# M4-10 Admins manage content

Status: implemented
Repo: web
Related spec: API `M4-12-admins-manage-content` (implemented, PR #83, December 7th, 2026); web `M3-03` to `M3-06` (the content panels); web `M4-02` Q3 (the owner's request)
Drafted: December 8th, 2026. Notes: `M4-10-admins-manage-content-notes.md`.
Approved: December 8th, 2026 (owner, in chat: "1 a - approved")
Implemented: December 8th, 2026 (branch `M4-10-AdminsManageContent`)
Decisions: Q1 A: no new Maestro flow; the page tests cover admins.

## Goal

Admins add, edit and archive destinations, trips, hotels and vehicles on the admin panels, as operations do today. Vendors and cost prices stay as they are.

## Non-goals

- Vendors and their bank accounts: admins stay read-only (API M4-12 Q2 C).
- Cost prices: still shown and changed by the super admin only.
- No change for sales, operations, accounts or customers.
- No new screen, button, route or API call; no change to the menu.

## Acceptance criteria

AC-1 Admin may edit content
Given the list of admin areas
When the roles allowed to change content are checked
Then they are the super admin, admin and operations; vendor editing stays the super admin and operations.

AC-2 Add pages open for admins
Given Zainab is signed in as an admin
When she opens `/admin/destinations/new`, `/admin/trips/new`, `/admin/hotels/new` or `/admin/transport/new`
Then she sees the form, not `/403`.

AC-3 List pages are no longer read only for admins
Given Zainab (admin) opens the Destinations, Trips, Hotels or Transport list
When the page loads
Then the "Add …" button shows and the "Read only" tag does not.

AC-4 Detail pages can be edited and archived by admins
Given Zainab opens a destination, trip, hotel or vehicle
When the page loads
Then the edit and archive actions show, as for operations (room types, rates, days and departures included).

AC-5 Cost price stays hidden from admins
Given Zainab opens a hotel or a vehicle and adds a rate
When the page and the rate form show
Then no cost price column or field appears.

AC-6 Other roles unchanged
Given a sales or accounts user
When they open an add page or a content list
Then the add page still sends them to `/403` and the list still says "Read only".

## Affected modules

- `src/lib/auth/index.ts`: `admin` joins the `content-editing` area.
- Page tests under `src/app/admin/{destinations,trips,hotels,transport}` (list, `new`, `[id]`): admin moves from the read-only cases to the editing cases.
- `docs/reference/roles-and-routes.md`: the Admin row says admins manage content.
- No mockup: the screens are the approved M3 screens, unchanged.

## API contract

No new operation. The pages keep their current generated-client calls; API M4-12 only lets `admin` through them.

| API (M4-12)                                                                   | Admin before | Admin after |
| ----------------------------------------------------------------------------- | ------------ | ----------- |
| Create and edit: destinations, trips, hotels, vehicles, rates, uploads        | `403`        | `201` / `200` |
| Archive (`DELETE`) of that content                                            | `403`        | `200`       |
| Vendors create, edit, archive; `costPrice` write                              | `403`        | `403`       |

## Data and transaction behavior

Not applicable: no query, cache or form changes; only who sees the existing buttons.

## Authorization behavior

| Area (web)        | Before                  | After                          |
| ----------------- | ----------------------- | ------------------------------ |
| `content`         | every staff role        | unchanged                      |
| `content-editing` | super admin, operations | super admin, admin, operations |
| `vendor-editing`  | super admin, operations | unchanged                      |
| cost price shown  | super admin             | unchanged                      |

Hiding a button is not security: the API checks every request.

## Error behavior

Unchanged: a `403` from the API shows the panels' existing error toast. Field errors and conflicts behave as in M3.

## Observability behavior

Not applicable: no new events or logs.

## Test evidence

Plan (filled before coding; red and green results added after the build):

| AC   | Level     | File                                                          | Test                                                 |
| ---- | --------- | ------------------------------------------------------------- | ---------------------------------------------------- |
| AC-1 | Unit      | `src/lib/auth/index.test.ts`                                  | lets the super admin, admins and operations change content |
| AC-2 | Component | `src/app/admin/{destinations,trips,hotels,transport}/new/page.test.tsx` | shows the form to admin                    |
| AC-3 | Component | `src/app/admin/{destinations,trips,hotels,transport}/page.test.tsx`     | shows Add and no "Read only" to admin      |
| AC-4 | Component | `src/app/admin/{destinations,trips,hotels,transport}/[id]/page.test.tsx` | shows edit and archive to admin           |
| AC-5 | Component | `src/app/admin/{hotels,transport}/[id]/page.test.tsx`         | hides the cost price from admin                      |
| AC-6 | Component | the same `page.test.tsx` files                                | sales and accounts still read only / `/403`          |

Red (December 8th, 2026): 13 files, 13 tests failed for the right reason: the role list answered `['super_admin', 'operations']`, the four `/new` pages sent admins to `/403`, the lists showed no "Add …" link and the detail pages no "Edit details".

Green (December 8th, 2026): the 31 content and auth test files, 220 of 220. Full run 263 files, 1621 of 1621; lint, typecheck and format check clean.

## Implementation notes

- One change: `admin` joins the `content-editing` area in `src/lib/auth/index.ts`.
- Admins move from the read-only cases to the editing cases in the 12 content page tests; sales and accounts stay read only.
- `docs/reference/roles-and-routes.md`: the Admin row now says admins manage content, without cost prices.
