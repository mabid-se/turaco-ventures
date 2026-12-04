# M3-03 Destinations panel

Status: implemented
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: API M3-02-destinations-crud-and-images, API M3-09-vendor-code-and-list-filters; web M3-08-m3-mockups (round 2; Q1 C, Q5 A, Q9 A, Q11 F), M3-01-image-uploader, M3-02-vendors-panel
Notes: `docs/specs/M3-03-destinations-panel-notes.md`

## Goal

Staff manage destinations at `/admin/destinations`: list, add, edit details, photos and attractions, publish and archive, as the approved mockups `m3-07` and `m3-03` show. It builds the shared content list, the text editor and the map picker that M3-04 to M3-07 reuse.

## Non-goals

- Linking hotels to a destination: the hotel form picks its destination (M3-04).
- Restoring an archived destination (no API route). Phone and tablet layouts beyond layout 2: M8-09, M8-10.
- Drag to reorder destinations in the list: the order is the Sort order field.

## Acceptance criteria

- AC-1 Given 8 active and 1 archived destination, when staff open `/admin/destinations`, then they see "8 destinations", tabs "Active 8" and "Archived 1", and rows by sort order: name with `/destinations/naran-kaghan`, region, Published and Featured badges, order, changed date, "Open and edit" and "Archive".
- AC-2 Given search, the Region chip and the Status chip (Published, Draft, Featured), each with Include or Exclude, then the list follows them; filters, tab and page live in the URL, and "Clear filters" resets them.
- AC-3 Given the Archived tab, then rows show region, "Archived November 21st, 2026" and "/destinations/deosai-plains stays reserved", with the mockup's note and no actions.
- AC-4 Given "Add destination", then `/admin/destinations/new` shows Details only; on save the toast "Destination added" / "It is a draft. Add photos, then publish it." appears and the new page opens.
- AC-5 Given the Details dialog, then it holds name, region, web address, summary, description, best season, travel tips (up to 20), location, Published, Featured and sort order; Save sends only the changed fields and toasts "Details saved" / "The website shows the change within a minute.".
- AC-6 Given the best season grid (design F: rows Best, Possible and Closed, a radio per month), when staff mark the months, then "Shown on the website as May–Sep" updates as the API builds it; at least one best month is required.
- AC-7 Given the description field, then the text editor (Q1) offers headings, bold, italic, links, bulleted and numbered lists, and saves Markdown (M3-08 Q5 A); public pages show these fields formatted, and old plain text still shows as paragraphs.
- AC-8 Given the Location field, when staff paste coordinates or a map link, or press "Pick on map" and "Use this spot", then one point is saved; text with no point shows "We could not find a place in this link…".
- AC-9 Given "Edit photos", then the M3-01 photo editor saves the destination's photos; the toast is "Photos saved" / "The first photo is the cover.".
- AC-10 Given the Attractions card, then "Edit" lists up to 30 attractions (name, description, optional photo) with add, edit in a row dialog, move and remove; "Save attractions" sends the list once and toasts "Attractions saved".
- AC-11 Given the destination page, then the header, At a glance (status, cover, region, web address, season, counts, location, changed by) and "Ready for the website" checks show as the mockup; "View on website" opens the public page.
- AC-12 Given archive, then "Archive Naran & Kaghan?" with the mockup text confirms; the toast is "Destination archived". Read-only roles see "Read only" and no actions; `/new` sends them to `/403`; an unknown id shows "Destination not found".

## Affected modules

- New routes: `src/app/admin/destinations/` (list), `new/`, `[id]/`, with route `_components`.
- New shared admin parts in `src/app/admin/_components/`: the content list frame (M3-08 Q1 C), the best season grid and the map picker.
- New shared form field: the Markdown text editor; a shared Markdown display used by the public destination and trip pages.
- `src/hooks/`: destination list and destination page; `src/lib/destinations.ts` (list state, texts, form rules).
- `src/lib/auth/index.ts`: `content` (all staff) and `content-editing` (super admin, operations) areas; Destinations in the menu.
- Reused: `PhotoEditor`, `FormSection`, `AtAGlance`, `FilterChip`, `SearchBox`, `DataTable`, `ListPages`, `ConfirmDialog`.
- Mockups: `m3-07-content-list.html`, `m3-03-destination-form.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listAdminDestinations` | `page`, `pageSize` 20, `q`, `region[]` + mode, `status[]` + mode, `archived` | 200 `data`, `meta`; 400 |
| `getAdminDestination` | id | 200 detail with images, attractions; 404 |
| `createDestination` / `updateDestination` | Details fields; `latitude`, `longitude` both or `null` | 201 / 200; 400, 409 web address taken |
| `replaceDestinationImages` / `replaceDestinationAttractions` | the whole list | 200; 400, 404 |
| `archiveDestination` | id | 200; 404 |

All also answer 401, 403 and 429.

## Data and transaction behavior

- One Save and one call per section (M3-08 decision). Each answer updates the destination in the cache and refreshes the list.
- Public destination and trip pages refresh every minute instead of every five (Q3 A), so a save shows within a minute.
- Buttons show "Adding", "Saving" or "Archiving" and stay disabled until the answer.

## Authorization behavior

Super admin and operations add, edit and archive. Admin, sales and accounts read, with "Read only" (decision 29). The API decides every call; a 403 shows its message.

## Error behavior

- List: loading rows, "No destinations yet" (Add for editors), "No destinations match" with Clear filters, "We could not load the destinations" with "Try again".
- 409 on the web address: "This web address is already used by another destination" on the field. Other API field errors go on their fields.
- Network failure: "We could not reach the server. Please try again in a minute."

## Observability behavior

No analytics events. No console errors.

## Decisions (owner, December 4th, 2026)

- Q1 C: the editor is MDXEditor (`@mdxeditor/editor`, MIT) with headings, bold, italic, links and lists; `react-markdown` (MIT) shows the text on public pages.
- Q2 A: "Pick on map" uses Leaflet (`leaflet`, BSD-2) with free OpenStreetMap tiles.
- Q3 A: public pages refresh every minute; no API change.
- Q4 A: `leaflet` alone with our own small map component; no `react-leaflet` (Hippocratic licence). New packages: `@mdxeditor/editor`, `react-markdown`, `leaflet`, dev `@types/leaflet`.

## Assumptions

- The editor loads in the browser only, inside the Details dialog. Headings in a description show one level below the page's own headings on public pages.
- Motion follows DESIGN.md "Motion" in this slice. Maestro `11_admin/ad04_destinations.yaml` (add, edit, attractions, archive; tag `full`; photos need storage on the test API).
- The destination has no "changed by" from the API, so At a glance shows the changed date only. The map dialog has no place search (no free search API was chosen); staff paste a link or move the map.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-3 | unit + component (MSW) + page | `lib/content-list.test.ts`, `lib/destinations.test.ts`, `destinations/_components/DestinationsManager.test.tsx`, `destinations/page.test.tsx` | rows, chips, URL, archived, empty, error |
| AC-4 | hook + component + page | `hooks/use-destination-form.test.ts`, `new/_components/NewDestination.test.tsx`, `new/page.test.tsx` | send once, 409 on the field, messages, 403 |
| AC-5 | unit + hook + component (MSW) | `lib/destination-form.test.ts`, use-destination-form test, `[id]/_components/DestinationDetail.test.tsx` | changed fields only, toast, 409 |
| AC-6 | unit + component | `lib/destinations.test.ts`, `admin/_components/SeasonGrid.test.tsx` | season text, radios, line, required |
| AC-7 | component | `shared/MarkdownText.test.tsx`, `shared/form/MarkdownField.test.tsx`, public `DestinationAbout`, `TripOverview`, `TripItinerary` tests | toolbar, Markdown out, formatted, old text |
| AC-8 | unit + component | `lib/destination-form.test.ts`, `admin/_components/LocationField.test.tsx` | links, coordinates, pick, error |
| AC-9, AC-10 | component (MSW) | DestinationDetail test, `[id]/_components/AttractionsDialog.test.tsx` | photo editor opens; add, edit, move, remove, one PUT |
| AC-11, AC-12 | component + page + unit | DestinationDetail test, `[id]/page.test.tsx`, `lib/auth/index.test.ts` | glance, checks, archive, read only, 404 |
| AC-5 | component | `shared/form/LinesField.test.tsx` | travel tips add, move, remove, limit |
| AC-4, AC-5, AC-10, AC-12 | E2E | `.maestro/11_admin/ad04_destinations.yaml` | add, edit, attractions, archive |

Red (December 5th, 2026), seen failing before the code: the three lib tests and the four shared parts (`content-list`, `destinations`, `destination-form`, MarkdownText, MarkdownField, SeasonGrid, LocationField could not be imported); `lib/auth` 3 of 26 (no `content` areas, no Destinations menu item); the route page tests (no `page`); the public refresh tests 5 (still 300) and TripOverview's Markdown test (plain text shown).
Written with the code and not seen failing first: DestinationsManager, DestinationDetail, AttractionsDialog, LinesField and the form hook tests; the DestinationAbout and TripItinerary Markdown tests first failed on a typing slip in the test, not on the behavior.
Green: full run 222 files, 1366 tests; lint, typecheck, format check and build clean.

## Implementation notes

- jsdom cannot type into an empty MDXEditor (Lexical needs the browser's selection), so sending a filled "Add destination" form is tested through `useNewDestinationForm`, and in the Maestro flow. Lexical's selection measuring needed a `Range` stub in `src/test/setup.ts`.
- New `rich-text` utility in `globals.css` (mirrored in `mockup.js` and DESIGN.md) styles the editor's headings, lists and links, which Tailwind's reset clears.
- The shared list frame is `admin/_components/ContentList/` with `hooks/use-content-list.ts` and `lib/content-list.ts`; vendors keep their own list for now.
- New shared `LinesField` (travel tips; trip highlights can reuse it).
- An empty Sort order sends 0, the API's default: the generated client requires `sortOrder` on create.
- Home, destination and trip pages refresh every minute; hotels, transport and the quote page stay at five minutes until M3-04 and M3-05.
- Not done here: the visual check at 375 and 1280 px and an `ad04` run (need the running API).
