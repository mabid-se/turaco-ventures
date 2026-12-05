# M3-06 Trips panel

Status: approved
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: API M3-05-trips-crud, API M3-09-vendor-code-and-list-filters, API M3-10-trip-next-departure-and-day-zero; web M3-08-m3-mockups (round 3, PC), M3-03-destinations-panel (content list, editor), M3-07 (next)
Notes: `docs/specs/M3-06-trips-panel-notes.md`

## Goal

Staff manage trips at `/admin/trips`: list, add, edit details and photos, set categories and price visibility, publish and archive, as the approved mockups `m3-07` and `m3-06` show.

## Non-goals

- The itinerary, the included and not included lists, and departures: `M3-07-itinerary-inclusions-departures`. Until then the trip page shows only Details and Photos.
- The "Custom trip" category: it is for leads only (M1 notes), so the trip form does not offer it.
- Restoring an archived trip (no API route). Phone and tablet layouts beyond layout 2: M8-09, M8-10.

## Acceptance criteria

- AC-1 Given 6 active trips, when staff open `/admin/trips`, then the shared content list shows "6 trips", Active and Archived tabs, and rows by sort order: title, "Both · 3 days", categories, "PKR 16,500", the next departure from the API ("May 6th, 2027" or "None (flexible)"), Published and Featured badges, and the actions.
- AC-2 Given search, the Category chip (six categories), the Trip type chip (Scheduled, Flexible, Both) and the Status chip (Published, Draft, Featured), each with Include or Exclude, then the list follows them and keeps them in the URL.
- AC-3 Given "Add trip", then `/admin/trips/new` shows Details only; on save the toast "Trip added" / "Add photos, the itinerary and departures, then publish it." appears and the trip page opens.
- AC-4 Given the Details dialog, then it holds title, web address, categories (at least one), trip type, duration in days (1 to 30), departure cities (up to 5), destinations (1 to 10), description (text editor), base price per person, schedule label, best season, card note, highlights (up to 10), Published, Featured, Price shown and sort order.
- AC-5 Given a save, then only the changed fields are sent (a cleared optional text as `null`), the toast is "Details saved" / "The website shows the change within a minute." and the summary updates.
- AC-6 Given "Edit photos", then the M3-01 photo editor saves the trip's photos ("Photos saved").
- AC-7 Given the trip page, then the header and At a glance show status, cover, "From PKR 16,500 per person", "3 days · Both · from Islamabad, Lahore", categories and the changed line; "View on website" opens `/trips/<slug>` when published.
- AC-8 Given Price shown is off, then the summary says the website shows "Price on request" for this trip.
- AC-9 Given archive, read-only roles, `/new` for them and an unknown id, then they behave as M3-03 AC-12 with the trip's texts ("Archive this trip?", "Trip archived", "Trip not found").

## Affected modules

- New routes: `src/app/admin/trips/` (list), `new/`, `[id]/`, with route `_components`.
- `src/hooks/`: trip list and trip page; `src/lib/trips-admin.ts` (list state, texts, form rules).
- `src/lib/auth/index.ts`: Trips in the menu under Content.
- Reused: the content list, the text editor, `PhotoEditor`, `FormSection`, `AtAGlance`, `ConfirmDialog`, `FilterChip`, `ChoiceField`, `MoneyText`.
- Mockups: `m3-07-content-list.html` (Trips), `m3-06-trip-form.html` (Details, Photos).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listAdminTrips` | `page`, `pageSize` 20, `q`, `category[]`, `type[]`, `status[]` (each + mode), `archived` | 200 `data`, `meta` |
| `getAdminTrip` | id | 200 detail; 404 |
| `createTrip` / `updateTrip` | Details fields; schedule label, best season, card note may be `null` | 201 / 200; 400, 409 web address taken |
| `replaceTripImages` | the whole list | 200; 400 |
| `archiveTrip` | id | 200; 404 |
| `listAdminDestinations` | options for the destinations picker | 200 |

All also answer 401, 403 and 429.

## Data and transaction behavior

- One Save per section; each answer updates the trip in the cache and refreshes the list.
- The "From" price is the API's base price. On the trip page the next departure is the earliest upcoming scheduled one in the API's answer.
- Buttons show "Adding", "Saving" or "Archiving" and stay disabled until the answer.

## Authorization behavior

Super admin and operations add, edit and archive trips; admin, sales and accounts read with "Read only" (decision 29). The API decides every call.

## Error behavior

- List and page states as M3-03, with "No trips yet", "No trips match", "We could not load the trips".
- 409: "This web address is already used by another trip" on the field. Other API field errors go on their fields.

## Observability behavior

No analytics events. No console errors.

## Decisions (owner, December 4th, 2026)

- Q1 A: API `M3-10-trip-next-departure-and-day-zero` adds the next departure to each trips list row. This slice starts after it is merged and the client is regenerated.

## Assumptions

- Motion follows DESIGN.md "Motion". Maestro `11_admin/ad07_trips.yaml` (add, edit, publish, archive; tag `full`).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | component (MSW) + unit | `trips/_components/TripsManager.test.tsx`, `lib/trips-admin.test.ts` | rows, filters, URL |
| AC-3 to AC-5 | component (MSW) + hook + unit | `new/_components/NewTrip.test.tsx`, `[id]/_components/TripDetail.test.tsx`, `hooks/use-trip-form.test.ts`, `lib/trip-form.test.ts` | add, rules, changed fields, `null`, 409 |
| AC-6 | component (MSW) | TripDetail test | photos saved |
| AC-7, AC-8 | component | TripDetail test | glance, price on request |
| AC-9 | component + page | TripDetail test, page tests | archive, read only, 403, 404 |
| AC-3, AC-5 | E2E | `.maestro/11_admin/ad07_trips.yaml` | add and publish |

Red then green (December 5th, 2026): each new test file first failed on its missing module, and the menu tests on the
missing Trips item; then all passed. Final run: 251 test files, 1555 tests; lint, typecheck and format check clean.

## Implementation notes (December 5th, 2026)

- The client was regenerated from the API's `main` (`openapi.json` as committed after PR #72; the API's working copy
  holds unfinished M6-02 changes). It also brings the M4 and M5 routes the web had not synced yet.
- The Details form rules live in `src/lib/trip-form.ts`: `lib/trips-admin.ts` with them passed the 200-line lint limit.
- Departure cities are required (1 to 5), as the API asks; the mockup marks them optional. Each city once, 60
  characters at most (a web limit; the API sets none).
- A scheduled or Both trip with no upcoming departure shows "None yet" in the list; a flexible one "None (flexible)".
- The archive dialog reads "Archive Naran, Kaghan & Babusar Top?", as M3-03 and M3-05 do.
- The price switch says "Off: “Price on request”." (AC-8); the mockup said "Ask for price".
- Not shown until M3-07: the itinerary line and checks in At a glance, and "An upcoming departure" in the ready
  checks. Not shown, because the API has no such field: "changed by" (only the date).
- "View on website" shows only for a published trip. The page's next departure uses today in Pakistan.
- Not done here: the visual check at 375 and 1280 px and an `ad07` run (need the running API).
