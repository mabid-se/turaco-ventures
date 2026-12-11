# M6-09 Trip run staff

Status: approved
Repo: web
Related spec: API `M6-01b-trip-run-staff` (merged, pull request #90) and API `M6-01c-staff-options-for-every-staff-role` (Q2 B, open); web `M6-01`, `M6-02`, `M6-04`
Drafted: December 12th, 2026. Owner's answers the same day: Q1 A, Q2 B, Q3 A, Q4 A.
Approved: December 12th, 2026 (owner, in chat: "approved"). Notes: `M6-09-trip-run-staff-notes.md`.

## Goal

The super admin and the operations people on a trip run can choose which operations staff work on it. Every staff role sees who is on each run and can filter the runs list by them.

## Non-goals

- Any change to who reads runs, payments or reports (API M6-01b Q4 A); no notification when someone is added.
- A "my runs" dashboard card (needs an API dashboard change); the run's creator stays in Details as today.
- Adding people who are not active operations staff (the API refuses them, API M6-01b AC-3).

## Acceptance criteria

AC-1 Staff card
Given any staff role opens a trip run
When the page loads
Then a "Staff" card next to the Details card (Q4 A) shows the run's `staff` A to Z (picture or initials, name), "Inactive" next to anyone with `active: false`, and "Nobody is on this run yet" when the list is empty.

AC-2 Who can change it
Given the run page
When the super admin opens any run, or Bilal (operations) opens a run he is on
Then they see "Change staff"; operations not on the run, admin, sales and accounts do not.

AC-3 The picker
Given "Change staff" is pressed
When the dialog opens
Then it lists the active operations people from the staff options (search by name), the run's people ticked; an inactive person still on the run shows ticked with "Inactive" and, once unticked, cannot be ticked again.

AC-4 Save
Given the picker with changed ticks
When "Save staff" is pressed
Then one `replaceTripRunStaff` request sends the whole list; the button shows "Saving…" and stays off; on 200 the card and list update with the toast "Staff updated". With no change, "Save staff" stays off.

AC-5 Removing yourself
Given Bilal (operations) unticks himself
When he looks at the dialog
Then it warns "You will lose access to this run's expenses and summary" before he saves (Q3 A); after saving, the Overview and Expenses tabs show the not-assigned message (AC-8).

AC-6 Staff in the runs list
Given runs with and without staff
When `/admin/trip-runs` opens
Then a "Staff" column (and a line on the cards below 1024 px) shows up to three pictures and "+N", each named for screen readers, or "Nobody".

AC-7 Staff filter
Given the runs list
When someone picks Staff chip values ("Me" for operations only, "Nobody", or people) with Include or Exclude
Then the list asks the API with `staff` and `staffMode`, keeps them in the URL, and "Clear filters" resets them. Every staff role sees the chip (Q2 B).

AC-8 Not assigned
Given operations not on a run
When they open it
Then "Add expense" is hidden, and the not-assigned message says "Ask the super admin or someone on this run to add you."

## Affected modules

- `src/app/admin/trip-runs/[id]/_components`: new Staff card and picker dialog; `NotAssigned.tsx`; the Add expense button.
- `src/app/admin/trip-runs/_components`: `TripRunRows.tsx` (column, card line), `TripRunsList.tsx` (Staff chip).
- `src/lib/trip-runs.ts`: list query (`staff`, `staffMode`); `src/hooks`: staff options and replace hooks; MSW handlers.
- Reused: `FilterChip`, `ConfirmDialog`-style dialog, `SearchBox`, avatar from the staff page. Motion as DESIGN.md "Motion".
- Mockups `m6-01-trip-runs.html`, `m6-02-trip-run.html`, updated first (Q1 A, see Mockup step). Maestro: extend `.maestro/11_admin/ad14_trip_runs.yaml`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getTripRun`, `listTripRuns` | as M6-01; list adds `staff[]`, `staffMode` | `staff: [{ id, name, image, active }]` on run and rows |
| `listTripRunStaffOptions` | none | 200 `{ data: [{ id, name, image }] }` for every staff role (Q2 B) |
| `replaceTripRunStaff` | `id`, `{ userIds }` (0 to 20) | 200 the run; 400, 403, 404 |

Needs API M6-01c (staff options for every staff role, Q2 B) merged, then `npm run generate:type`. If an operation is missing from the generated client, stop and report it.

## Data and transaction behavior

- Query keys: staff options `['admin', 'trip-runs', 'staff-options']`. A save refetches the run, the list and everything under the run's key (Overview, Expenses), so AC-5 shows at once.
- The URL keeps `staff` and `staffMode` with the M6-01 filters. "Me" is sent as `me`, "Nobody" as `none`.
- The save sends once (button off while it runs). No optimistic change.

## Authorization behavior

| Role | Staff card and column | Change staff | Staff chip |
| --- | --- | --- | --- |
| Super admin | yes | any run | yes |
| Operations | yes | runs they are on | yes, with "Me" |
| Admin, sales, accounts | yes | no | yes, without "Me" |
| Customer | `/403` (as M6-01) | no | no |

Hiding a button is not security: the API checks every save (API M6-01b AC-3, AC-4).

## Error behavior

| Case | Shows |
| --- | --- |
| Staff options loading, failed | skeleton rows in the dialog; "We could not load the staff list" with "Try again" |
| 400 on save | the API's message in the dialog ("Only active operations staff can be assigned") |
| 403, 404 on save | "You are not assigned to this trip run"; "Trip run not found" in the dialog |
| Network failure | "We could not reach the server. Please try again in a minute." in the dialog |

## Observability behavior

No new logging. No staff names in logs or the console; no console errors.

## Mockup step (Q1 A)

Before any test or code: add the Staff card and picker (with the self warning) to `m6-02-trip-run.html`, and the Staff column, card line and chip to `m6-01-trip-runs.html`, with their states (Tests: n/a, mockup; skill `html-mockup`). The owner approves them before the build starts.

## Decisions (owner, December 12th, 2026)

- Q1 A: mockups first, in this slice (Mockup step). Q2 B: the API opens the staff options to every staff role (API M6-01c), so everyone can filter.
- Q3 A: the self-removal warning (AC-5). Q4 A: a separate Staff card next to Details (AC-1).

## Implementation notes

- API M6-01c (staff options for every staff role, Q2 B) is not built yet; until it merges, admin, sales and accounts get 403 on the options, so their Staff chip offers only "Nobody".
- `PersonAvatar` moved from the staff page to `_components/shared` (with an `xs` size) and is reused here.
- The picker's tick boxes are native checkboxes styled like the chip options; it opens as the phone sheet (`SHEET_DIALOG`).
- Maestro `ad14_trip_runs.yaml` adds a person to the new run; new variable `STAFF_OPERATIONS_NAME` (written, not run: needs the test API).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-3 to AC-5 | Component (MSW) | `admin/trip-runs/[id]/_components/TripRunStaff/index.test.tsx` | card, nobody; picker ticks, search, inactive; save once, toast; refusals; self warning |
| AC-1, AC-2, AC-8 | Component (MSW) | `admin/trip-runs/[id]/_components/TripRunView.test.tsx` | card beside Details; Change staff per role; outsider has no Add expense |
| AC-8 | Component (MSW) | `admin/trip-runs/[id]/_components/TripRunExpenses/index.test.tsx` | the not-assigned text |
| AC-6, AC-7 | Component (MSW) | `admin/trip-runs/_components/TripRunsList.test.tsx` | Staff column, "+N", cards; chip with Me, Nobody, people; URL |
| AC-2, AC-3, AC-6, AC-7 | Unit | `src/lib/trip-run-staff.test.ts` | chip values and query; who may change; picker people; stack and names |
| AC-6 | Component | `_components/shared/PersonAvatar.test.tsx` | initials, photo, size |
| AC-4 | Maestro | `ad14_trip_runs.yaml` | add a person to a run (needs the test API) |

Red (December 12th, 2026): `trip-run-staff.test.ts`, `PersonAvatar.test.tsx` and `TripRunStaff/index.test.tsx` failed on their missing modules; 16 tests in the list, run page and Expenses tab failed on the missing Staff column, chip, card, Change staff and the new not-assigned text.

Green (December 12th, 2026): the full run passed, 361 test files and 2539 tests; `npm run lint`, `npm run typecheck` and `npm run format:check` clean.
