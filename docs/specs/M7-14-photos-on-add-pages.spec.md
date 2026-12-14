# M7-14 Photos on the Add pages

Status: implemented
Approved: December 15th, 2026 (owner, in chat: "approved").
Implemented: December 15th, 2026 (uncommitted, for the owner's review).
Repo: web
Related spec: M3-01-image-uploader, M3-03-destinations-panel (changes AC-4), M3-04, M3-05, M3-06
Drafted: December 15th, 2026. Owner's choice the same day: photos on the Add page, saved right after the item.

## Goal

Staff can add photos while adding a destination, trip, hotel or transport item, instead of saving first and
opening the photo editor afterwards.

## Non-goals

- Vendor photos: a vendor's photos stay on its linked hotels and vehicles (separate slice, owner to decide).
- Photos inside the description text: M7-15.
- Any API change: upload and save use the existing routes.
- Attractions, itinerary and inclusions: still on the item's page after the first save.

## Acceptance criteria

- AC-1 Given "Add destination", "Add trip", "Add hotel" or "Add transport", then a Photos section sits under Details,
  with the same photo list as the photo editor: add, caption, reorder, remove, first photo is the cover.
- AC-2 Given the Photos section, then it takes up to the photo limit (M3-01) and the same files (JPEG, PNG, WebP, up
  to 5 MB); a wrong file shows the M3-01 message.
- AC-3 Given photos still uploading, when staff press Add, then the button reads "Uploading photos" and waits; the
  item is created once every upload ends.
- AC-4 Given valid details and 6 photos, when staff press Add, then the item is created, its photos are saved in one
  call, the toast is "Destination added" / "It is a draft with 6 photos. Publish it when ready." and its page opens.
- AC-5 Given no photos, then Add works as today (M3-03 AC-4 text: "It is a draft. Add photos, then publish it.").
- AC-6 Given the details are refused (for example a slug already in use), then nothing is created, the error shows
  as today, and the photos stay in the form.
- AC-7 Given the item was created but the photo save fails, then its page still opens and the toast is "Photos not
  saved" / "Naran is saved, but its photos are not. Add them again from its page."
- AC-8 Given photos added and nothing saved, when staff press Cancel, then the M3-01 confirm "Discard your changes?" shows.

The toast names the kind ("Trip added", "Hotel added", "Vehicle added"); with photos the line starts "6 photos
saved." and keeps what comes next ("Add a day rate, then publish it."). The intro reads "Add the details and photos.
Attractions open after saving." (each kind names what still opens after saving).

## Affected modules

- `src/app/admin/{destinations,trips,hotels,transport}/new/_components/` (the four Add pages).
- `src/app/admin/_components/PhotoEditor` and `src/hooks/use-photo-editor.ts`, `use-photo-uploads.ts`: the photo
  list works before the item has an id, then saves to the new id.
- Mockups `m3-03`, `m3-04`, `m3-05`, `m3-06` "new" state: not redrawn; the section reuses the photo editor's look.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `presignUpload` | purpose (kind), file type, size | upload address, photo address |
| `createDestination` / `createTrip` / `createHotel` / `createVehicle` | the details, as today | new id |
| `replaceDestinationImages` / `replaceTripImages` / `replaceHotelImages` / `replaceVehicleImages` | id, photo list | saved photos |

## Data and transaction behavior

- Two saves in a row: the item, then its photo list. The API has no single call for both.
- The Add button is disabled during both saves; a second press does nothing.
- After success, the new item's detail query is filled with the saved photos, so its page shows them at once.

## Authorization behavior

No change: the Add pages need `content-editing` (M3-03 AC-12); the API checks every call.

## Error behavior

- Upload errors per photo, as M3-01. Create errors as today (AC-6). Photo save failure as AC-7.
- A network failure on the photo save is treated as AC-7.

## Observability behavior

No new events. A failed photo save after create goes to Sentry as a handled error (no personal data).

## Test evidence

The text editor cannot be typed into in jsdom (as M3-03), so the full flow is tested on Add hotel, which has none.

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | component | `NewHotel.test.tsx`, `NewDestination.test.tsx`, `NewTrip.test.tsx`, `NewVehicle.test.tsx` | Photos section with the photo list |
| AC-3 | component (MSW) | `NewHotel.test.tsx` | waits for running uploads, then adds |
| AC-4 | component (MSW) | `NewHotel.test.tsx` | creates, then saves the photos in one call |
| AC-5 | component (MSW) | `NewHotel.test.tsx` | no photos, no photo call |
| AC-6 | component (MSW) | `NewHotel.test.tsx` | refused details keep the photos |
| AC-7 | component (MSW) | `NewHotel.test.tsx` | photo save fails, page opens, toast |
| AC-8 | component | `NewHotel.test.tsx` | Cancel with photos asks first |

Red (December 15th, 2026): 7 of the new `NewHotel` tests and the three other Add page tests failed: no Photos region.

Green (December 15th, 2026): full run 396 test files, 2,855 tests passed; lint, typecheck and format check clean.

## Implementation notes

- `useNewPhotos` (in `use-photo-editor.ts`) holds the list and uploads before the item exists; the list logic is
  shared with the photo editor. New `FormPage/NewPhotosCard.tsx` and `FormPage/AddActions.tsx` serve all four pages.
- The Add button sits below both cards and sends the Details form by its id.
- Photos uploaded and then dropped by Cancel stay in storage unused, as with the photo editor today.
