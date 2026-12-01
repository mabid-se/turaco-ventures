# M3-08 Batch 3 mockups (M3 content panels)

Status: implemented
Repo: web
Related spec: M2-08-m2-mockups (round pattern, admin shell layout A), M2-12-premium-ux-direction (Combobox, motion). API: M3-01, M3-01b, M3-02 to M3-07, all built.
Drafted: December 1st, 2026
Approved: December 1st, 2026 (owner, in chat: "approved - go ahead")
Implemented: December 2nd, 2026, for PC (1280 px and up); every round approved by the owner (rounds 1 and 2 December 1st, round 3 with its review December 2nd, 2026). Phones and tablets: web M8-09 and M8-10.
Tests: n/a (mockup). `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts` still scan `docs/design/mockups`.

## Goal

Give the owner a reviewable HTML mockup for every M3 content screen (vendors, destinations, hotels, vehicles, trips), in the approved admin shell, so the M3-01 to M3-07 web slices are built from approved screens. Three rounds; each is approved before the next starts.

## Non-goals

- No design system change: a missing token goes through skill `design-system`. No file in `src/`.
- No fields beyond the API's M3 contract. No restore of archived items (the API has none).
- No rate picking for quotations (M4), no trip runs (M6), no public page changes.
- No real upload: the image uploader shows its states with sample photos from `assets/images/web/`.

## Acceptance criteria

AC-1 (Round 1: vendors list) Given `m3-01-vendors-list.html` (`/admin/vendors`), when opened, then it shows "Vendors" with the total, one "Add vendor" button, search ("Name, code or phone"), Type and City filters as searchable multi-selects, an "Archived" view, a table from 1280 px (code `TVN-007`, name, types as badges, contact person, phone, city) and cards below, pagination, and loading, empty, no match and error versions.

AC-2 (Round 1: vendor form) Given `m3-02-vendor-form.html` (`/admin/vendors/new` and `/[id]`), when opened, then it shows name, types (one or more), contact person, phone and an optional second contact and phone (one phone box: the country code is a searchable list of every country, no second box), city, address and notes; on an existing vendor the code, linked hotels and vehicles with "Link a hotel" and "Link a vehicle" lists and Unlink (Q8 B), and a "Bank accounts and wallets" list (bank or wallet, title, number, branch, notes; add, reorder, remove; at most 10) saved with its own Save; plus "Archive" behind a confirm dialog.

AC-3 (Round 2: destination form) Given `m3-03-destination-form.html` (`/admin/destinations/new` and `/[id]`), when opened, then it shows name, slug (made from the name, editable, the 409 text "This slug is already used by another destination"), region, summary, description (AC-11), a twelve-month best / possible / closed picker with the built "May–Sep" text, travel tips as lines (up to 20), one Location field (a pasted Google Maps link or typed coordinates, or "Pick on map"; Q9 A), featured, published, sort order, the image uploader (AC-6) and an ordered attractions list (name, description (AC-11), image; up to 30).

AC-4 (Round 2: hotel form) Given `m3-04-hotel-form.html` (`/admin/hotels/new` and `/[id]`), when opened, then it shows name, destination, address, star rating (or none), amenities as lines, a hotel-type vendor, published and "Show price publicly", the image uploader, and room types (name, capacity; add, rename, archive; duplicate name 409) each with nightly rates (price, an optional "Valid from / to" section collapsed by default, the overlap 409, and a cost price column shown only to the super admin).

AC-5 (Round 3: vehicle and trip forms) Given `m3-05-vehicle-form.html` (`/admin/transport/new` and `/[id]`) and `m3-06-trip-form.html` (`/admin/trips/new` and `/[id]`), when opened, then the vehicle form has name, type (car, van (Hiace), 4x4 jeep, coaster, bus), capacity, description (AC-11), features, a transport vendor, the two toggles, the uploader and day rates as in AC-4; and the trip form has every M3-05 field (title, slug, categories, type, destinations, duration, departure cities in order, schedule label, best season, card note, highlights, base price, toggles, sort order, description (AC-11), uploader) plus AC-7.

AC-6 (Image uploader, first in round 2) Given any form with images, when its preview switch is used, then it shows drop or pick files, the photos as a list of small thumbnails (a tap opens the m1-03 photo viewer), a progress bar while uploading, a caption field, "Set as cover" (moves that photo first; the first photo is the cover), move up and down, remove, the 20-photo limit, and the errors "Only JPG, PNG or WebP", "Each photo must be 5 MB or less" and "Uploads are not set up yet" (503).

AC-7 (Round 3: itinerary, inclusions, departures) Given the trip form, when opened, then it shows day cards (title, details (AC-11), timed stops such as "7:00 AM Pickup in Islamabad", meals, overnight place, travel time; add, move, delete) with "This trip has 5 days; the itinerary has 4" when they differ; Included and Excluded lists; and departures (date, seats total and taken, price override, status Scheduled / Cancelled / Completed) hidden for a flexible trip, with the seats and same-date errors.

AC-8 (Roles) Given the "Mockup only" role switch, when a role is picked, then each screen matches the Authorization table: read-only roles see no Save, add or archive controls, cost prices show only for the super admin, and bank accounts follow their own row.

AC-9 (Shared rules) Given any new screen at 375, 768 and 1280 px in light and dark, when viewed, then there is no sideways scrolling, one amber primary action, labels on every input, `aria-invalid` errors tied to their field, a saving state, saved and failed toasts, 44 px tap targets, PKR like "PKR 45,000" right-aligned in tables, dates like "December 1st, 2026", made-up sample data, and the DESIGN.md motion (with reduced motion honoured).

AC-10 (Repo rules) Given the new files, when reviewed, then each has the header comment (screen, route, M3, roles, API operations, states, spec M3-08), no `style` attribute, `<style>` block or hex colour, a script that only flips `aria-*` and `data-*` and form values, rows in `index.html` and `README.md` as "needs review", and sidebar links to the files that exist.

AC-11 (Text editor, first in round 2) Given any description field (destination, attraction, vehicle and trip description, and a day's details), when it is edited, then it is a text editor with a small toolbar (bold, italic, bulleted and numbered list, link), a label, a count against the API limit ("812 / 10,000"), and its error, focus and read-only versions. Vendor notes and short fields (summary, card note) stay plain text boxes.

AC-12 (Content list, rounds 2 and 3) Given `m3-07-content-list.html` (`/admin/destinations`, `/admin/hotels`, `/admin/transport`, `/admin/trips`), when its "Type" switch is used, then the vendors list frame (AC-1) shows that type's columns and filters: cover photo, name, Published and Featured badges, and per type the region, destination and stars, vehicle type and capacity, or categories, days and base price; round 2 adds destinations and hotels, round 3 vehicles and trips.

AC-13 (At a glance) Given a vendor, destination, hotel, vehicle or trip page, when opened, then an "At a glance" panel shows the saved key facts (for example code, types, phone with WhatsApp and Call; status, cover photo, public price, season, counts) and, for website content, a "Ready for the website" checklist; from 1280 px it stays in view on the right with the section links, and below 1280 px it is a card above the tabs that opens with a tap.

AC-14 (Owner's review of round 3) Given the vendor, destination, hotel, vehicle and trip forms, when opened, then a "Layout" switch shows three page layouts (Q10), bank accounts and attractions are added and changed in a dialog and listed in short rows, the trip itinerary also shows a list with a day dialog (Q4 D, E), the best season shows four designs (Q11) and room types and rates four (Q12), and the "Mockup only" switches sit in a floating panel that stays in reach while scrolling.

## Affected modules

- `docs/design/mockups/`: new `m3-01` to `m3-07` (names as in the criteria); edits to `index.html`, `README.md`, and `mockup.js` only for a new toggle (move up or down, upload progress).
- `docs/design/DESIGN.md`: component rows (image uploader, ordered list editor, month picker, text editor) once the owner approves them.
- `docs/PROGRESS.md`: one line per round.

## API contract

Not applicable: static mockups. The screens show only these API fields:

| Screen | API (operations) | Fields shown |
| --- | --- | --- |
| Vendors | M3-01 list, detail, create, update, archive; M3-01b `GET`/`PUT .../bank-accounts` | Types: hotel, transport, guide, restaurant, campsite, activity, porter, tour operator, other |
| Destinations | M3-02 CRUD, `PUT .../attractions`, `PUT .../images` | Regions: Gilgit-Baltistan, Khyber Pakhtunkhwa, Azad Kashmir, Punjab |
| Hotels | M3-03 CRUD, images, room types, rates | `costPrice` super admin only |
| Vehicles | M3-04 CRUD, images, rates | `costPrice` super admin only |
| Trips | M3-05 CRUD, images; M3-06 `PUT .../days`, `PUT .../inclusions`, departures | Days must equal `durationDays` |
| Uploader | M3-07 `POST /admin/uploads/presign` | JPG, PNG, WebP; 5 MB |

Description fields stay text in the API (limits: destination and trip 10,000, day details 5,000, attraction and vehicle 1,000). The formatting is saved as Markdown (Q5 A), so the API needs no change.

## Data and transaction behavior

Not applicable: sample data is hard-coded; forms never submit (`data-mock-form`). The layout must reflect the API's save units: each Details section is one create or update; images, attractions, vendor bank accounts, days and inclusions each save as a whole list (one PUT); room types, rates and departures save one row at a time; a vendor's hotel or vehicle link saves through that hotel or vehicle (`vendorId`) (Q2; checked against `openapi.json` on December 2nd, 2026).

## Authorization behavior

Mockups have no sign-in; the role switch shows each view. The API decides access in the end.

| Area | Super admin | Operations | Admin | Sales | Accounts |
| --- | --- | --- | --- | --- | --- |
| Content (destinations, hotels, vehicles, trips) | edit | edit | read only | read only | read only |
| Vendors | edit | edit | read only | read only | read only |
| Vendor bank accounts | edit | read only | hidden | hidden | edit |
| Cost prices | edit | hidden | hidden | hidden | hidden |

## Error behavior

Each list has loading, empty, no match and error versions. Each form has field errors (400), saving, saved and failed toasts, "not found" (404), the 409 texts named in the criteria, and "We could not reach the server. Please try again in a minute."

## Observability behavior

Not applicable: mockups send and log nothing. Every screen opens with no console errors.

## Rounds

| Round | Screens | Unblocks |
| --- | --- | --- |
| 1 | `m3-01` vendors list, `m3-02` vendor form | M3-02 vendors panel |
| 2 | `m3-03` destination form, `m3-04` hotel form (first uploader and text editor), `m3-07` list (destinations, hotels) | M3-01 image uploader, M3-03, M3-04 |
| 3 | `m3-05` vehicle form, `m3-06` trip form, `m3-07` list (vehicles, trips) | M3-05, M3-06, M3-07 |

Round 1 approved by the owner on December 1st, 2026 (`m3-01`, `m3-02`); this unblocks M3-02 on the mockup side. Convention tests green; scripted browser check at 375, 768 and 1280 px in light and dark clean (every preview state, no sideways scroll, no console errors). API need: the Type and City chips take several values (owner's list rule); `listVendors` takes one of each today.

Round 2 approved by the owner on December 1st, 2026 (after one review; unblocks M3-01, M3-03 and M3-04 on the mockup side): `m3-07` (destinations and hotels), `m3-03`, `m3-04`. Convention tests green; scripted browser check at 375, 768 and 1280 px in light and dark clean. Owner's review the same day: At a glance panel, small photo list with viewer and "Set as cover", one phone box (also in `m3-02`); then Q8 B (link hotels on the vendor page) and Q9 A (one Location field, Pick on map).

Round 3 drafted on December 1st, 2026, waiting for the owner's review (and the Q4 choice): `m3-05`, `m3-06`, `m3-07` (vehicles and trips). Convention tests green; scripted browser check at 375, 768 and 1280 px in light and dark clean.

Owner's review of round 3 (December 2nd, 2026; revised the same day, waiting for review): AC-14 for every form; Q4, Q10, Q11 and Q12 open.

## Assumptions

- One spec for all three rounds; each screen gets its own sign-off in `README.md`. Implemented when all are approved.
- New and edit share one file with a "Page" switch (new, edit, read view, loading, not found); the admin shell is copied in, layout A.
- Route `/admin/transport` (roles-and-routes) is used for vehicles, though the API path is `/admin/vehicles`.

## Decisions (owner, December 1st, 2026)

- Q1 C: one shared content list file (`m3-07`) with a Type switch for destinations, hotels, vehicles and trips (AC-12).
- Q2: tabs (Details, Photos, Attractions…) on phones, one long page from 1280 px with the section links in the At a glance panel (AC-13); each section has its own Save (one API call). A new item saves Details first, then the other sections open.
- Q3 B: read-only roles get a read view (values as text, a "Read only" badge), not greyed fields.
- Q4: round 3 shows three itinerary designs (A open cards, B accordion, C day list beside the chosen day); the owner chooses, the others stay in the file with their switch commented out.
- Every description field uses a text editor (AC-11).
- Q5 A: the editor saves Markdown; old plain text still shows as paragraphs. The editor and public display packages are asked for at the M3-03 handoff.
- Q6 A: list filters with several values (include or exclude) come from API `M3-09-vendor-code-and-list-filters`, which also makes vendor codes read `TVN-001` (owner, after round 1).

- Owner's review of round 2: an At a glance panel on vendor, hotel and destination pages (AC-13); photos as small thumbnails with an enlarged view and "Set as cover" (AC-6); one phone box with no second "Country code" box (AC-2).

- Q7 A: one phone box everywhere; the built forms change in web `M3-09-phone-field-all-countries` (no API change).
- Q8 B: the vendor page links and unlinks hotels and vehicles; each link saves through the hotel or vehicle (no API change).
- Q9 A: one Location field on screen with an OpenStreetMap "Pick on map"; the API keeps the latitude and longitude pair. The map package is asked for at the M3-03 handoff.
- Q10 B (owner, December 2nd, 2026): section summaries with "Edit" in a dialog, from 1280 px on every form; A and C stay in the code with their switch commented out.
- Q11 F (owner, December 2nd, 2026): best season as one grid of dots (3 rows by 12 months); A to E and G kept, switch commented out.
- PC only (owner, December 2nd, 2026): the form mockups are confirmed for 1280 px and up. Below 1280 px, phone layout 2 (Q13: a list of sections that open full screen) for now; phones and tablets are redesigned in web `M8-09-admin-forms-phone-tablet-mockups` and built in `M8-10-admin-forms-phone-tablet-build`.
- Q12 C and Q4 D (owner, December 2nd, 2026): room types as rows that open to their rates; the itinerary as a list of days, each in a dialog. The other options stay in the code with their switches commented out.
- Saving (owner, December 2nd, 2026): every section keeps its own Save and API call, as built (one PATCH or PUT per section; list rows through their own dialog).

## Open questions

None. Every question answered by December 2nd, 2026 (see Decisions).

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 and 1280 px in light and dark (`.playwright-mcp/m3-08/`, gitignored), a scripted browser check and the checklist in `docs/reference/mockup-brief.md` 10.5.

| AC | Check |
| --- | --- |
| AC-1, AC-2 | List filters, states and cards; vendor form fields, bank accounts, archive dialog (round 1) |
| AC-3, AC-4, AC-6, AC-11 | Destination and hotel fields, month picker, rates, 409s; every uploader and text editor state (round 2) |
| AC-5, AC-7 | Vehicle and trip fields; day count, flexible trip without departures, seat errors (round 3) |
| AC-8 | Each role on each screen matches the table |
| AC-9 | `scrollWidth == innerWidth` at each width and theme; tap targets; labels; no console errors |
| AC-10 | grep: 0 `style`, 0 `<style>`, 0 hex; header comments; index and README rows |
| AC-12 | Type switch swaps columns and filters; list states for each type (rounds 2 and 3) |
| AC-13 | At a glance panel on the right from 1280 px with the section links; a tap-to-open card above the tabs below |
| AC-14 | Layout, Season, Rooms and Itinerary switches show each option; dialogs for bank accounts, attractions and days; floating mockup panel |

Repo checks after each round: the two convention tests, `npm run format:check`, `npm run lint`, `npm run typecheck`.

Results (December 2nd, 2026): convention tests 7 passed; lint and typecheck clean; scripted browser check of every screen, layout, section, tab, preview state and dialog at 375, 768 and 1280 px in light and dark: no sideways scrolling, no console errors; screenshots in `.playwright-mcp/m3-08/`.
