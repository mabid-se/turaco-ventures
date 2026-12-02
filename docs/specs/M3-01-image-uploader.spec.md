# M3-01 Image uploader

Status: implemented
Approved: December 3rd, 2026
Repo: web
Related spec: API M3-07-uploads-presign (upload links), API M3-02 to M3-05 (image-list routes)

## Goal

Staff who edit content (super admin, operations) can add, caption, order and remove the photos of a destination, hotel, vehicle or trip in one "Edit photos" editor, as the approved M3-08 mockups show. Built once here; the panels M3-03 to M3-06 drop it in.

## Non-goals

- The panels themselves and their read view (the photos summary, "Cover photo" in At a glance): M3-03 to M3-06.
- Phone and tablet layout of the editor beyond the interim layout 2: M8-09 and M8-10.
- Attraction photos (one image per attraction, in the attraction dialog): M3-03.
- Deleting removed or abandoned files from storage. Cropping, resizing or compressing photos.
- Expense receipts (M6), drag-and-drop reordering, and a Maestro flow (no page shows the editor yet).

## Acceptance criteria

- AC-1 Given the editor with 5 saved photos, then it shows "5 of 20 photos" and one row per photo in order: thumbnail with its number, caption box, "Cover" on the first, "Set as cover" on the others, Move up, Move down, Remove.
- AC-2 Given staff pick or drop `kunhar-river.jpg` (JPEG, 2 MB), then a new row shows the file name, a progress bar with the percentage and Cancel; when the upload ends the row becomes a normal photo row at the end of the list.
- AC-3 Given files that break the rules (HEIC, over 5 MB, or more than fit in 20), then they are not uploaded and one alert lists each file with its reason (UI text); valid files in the same pick still upload.
- AC-4 Given an upload fails (network, expired link), then its row says "Upload failed" with "Try again" and Remove; Cancel on a running upload stops it and removes the row.
- AC-5 Given the API answers 503 for an upload link, then the "Uploads are not set up yet" alert shows, picking and dropping are disabled, and saved photos stay editable.
- AC-6 Given "Set as cover" on photo 3, then it moves to the top and shows "Cover"; Move up and Move down shift a photo by one (disabled at the ends); Remove takes the row out at once.
- AC-7 Given any change, then the footer says "You have unsaved changes" and "Save photos" is enabled; with no change it says "No changes yet" and the button is disabled; while uploads run it says "Wait for the uploads to finish" and the button is disabled.
- AC-8 Given "Save photos", then the button shows "Saving" (no double submit), the whole list is sent in order with trimmed captions (empty is no caption), and on success the toast "Photos saved" shows and the editor closes.
- AC-9 Given the save fails, then the editor stays open with the changes kept and an alert with the API's message (network: "We could not reach the server. Please try again in a minute.").
- AC-10 Given a click on a thumbnail, then the shared photo viewer opens at that photo with "3 / 5 · caption", "No caption yet" when empty, and "Cover" on the first.
- AC-11 Given a photo whose address is on the storage host, then its thumbnail and public page image load through `next/image` (the host is in `IMAGE_HOSTS`).
- AC-12 Given unsaved changes or running uploads, when staff press Close, then "Discard your changes?" asks first; "Keep editing" returns with nothing lost, "Discard" stops the uploads and closes. With no changes, Close closes at once.

## Affected modules

- New shared photo list view in `src/app/_components/shared/` (props in, no API calls). Reuses `PhotoViewer`, `RemotePhoto`, `FormAlert`.
- New hook in `src/hooks/` for upload links, the upload with progress, cancel and retry.
- New admin editor in `src/app/admin/_components/` that joins the view, the hook and the save, for the four kinds.
- New `src/lib/photos.ts`: `IMAGE_HOSTS` with the dev and live storage hosts (Q2, Q5) and the file rules (types, 5 MB, 20).
- Mockup reference: the Photos section of `m3-03-destination-form.html` (same in `m3-04` to `m3-06`).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `POST /admin/uploads/presign` | `{ purpose, contentType, sizeBytes }`; purpose is the kind | 201 `{ uploadUrl, fileUrl }`; 400, 403, 429, 503 |
| `PUT <uploadUrl>` (storage, not the API) | the file, same `Content-Type` | 200; anything else is a failed upload |
| `PUT /admin/{destinations,hotels,vehicles,trips}/{id}/images` | `{ images: [{ id?, url, caption }] }`, 0 to 20, first is the cover | 200 `{ data }` in order; 400, 403, 404, 429 |

## Data and transaction behavior

- The editor starts from the item's saved images (from the panel's detail query) and keeps changes in memory until "Save photos".
- An uploaded file is only a `fileUrl` until saved; closing without saving drops it (AC-12). The file itself is never kept after its upload ends.
- The save answer becomes the item's images: the editor hands it to the panel, which updates its detail query.
- Several files upload at the same time, each with its own progress.

## Authorization behavior

- Only super admin and operations get the editor (the panels hide "Edit" for admin, sales and accounts; decision 29).
- A 403 from either route shows the API's message in the alert. The API is the real gatekeeper.

## Error behavior

- Upload link: 400 and 429 fail that file's row (AC-4); 503 as AC-5; 401 goes to sign in, as other admin calls do.
- Save: as AC-9; 404 (item archived meanwhile) shows the API's message.

## Observability behavior

No analytics events. No file names, captions or upload links in logs. No console errors.

## UI text

| Where | Text |
| --- | --- |
| Drop zone | "Drag photos here, or choose them" / "JPG, PNG or WebP, up to 5 MB each. Up to 20 photos." / "Choose photos" |
| Rejected alert | "2 photos were not added"; lines "IMG_2041.heic: Only JPG, PNG or WebP", "x.jpg: Each photo must be 5 MB or less", "x.jpg: Only 20 photos fit" |
| Not set up | "Uploads are not set up yet" / "Photos cannot be added until the storage settings are finished. The photos already here are safe." |
| Empty list | "No photos yet. Add at least one: the cover shows on the destination card." (card word per kind) |
| Caption | placeholder "Caption: what is in the photo?", label "Caption for photo n", up to 200 characters |
| Success toast | "Photos saved" / "The first photo is the cover." |
| Discard confirm | "Discard your changes?" / "The photos you added and your other changes will be lost." / "Keep editing", "Discard" |

## Dependencies

- Built and merged: API M3-07 and the four image-list routes; both are in `openapi.json` and the generated client.
- Owner setup for a real upload (not for tests): the R2 dev bucket, its six `STORAGE_*` settings in the API `.env`, and the bucket upload rule (CORS) for `http://localhost:3000` (simple steps: `docs/reference/storage-setup-simple.md`).
- No new packages.

## Assumptions

- Saving an empty list is allowed (the API takes 0 to 20); the empty text is a hint.
- Remove needs no confirm dialog: nothing is lost until "Save photos" (mockup).
- The visual check at 375 and 1280 px and the Maestro flow move to M3-03, the first page that shows the editor.

## Decisions

- Q1 A: this slice builds the save for all four kinds; each panel only places the editor (owner, December 2nd, 2026).
- Q2 A: `IMAGE_HOSTS` lists the exact dev and production `pub-….r2.dev` addresses, given by the owner (owner, December 2nd, 2026).
- Q3 A: a failed upload keeps its row with "Upload failed", "Try again" and Remove, as AC-4 (owner, December 2nd, 2026).
- Q4 A: Close with unsaved changes asks first, as AC-12 (owner, December 3rd, 2026).
- Q5: `IMAGE_HOSTS` gets both buckets now: dev `pub-6be738485f634509820c25513f8d5e60.r2.dev`, live `pub-d0647a8ee64a474ca573dd4de38d4eaa.r2.dev` (owner, December 3rd, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | component | `shared/PhotoList/index.test.tsx` | count and rows in order, cover first |
| AC-2 | hook + component | `use-photo-uploads.test.ts`, PhotoList, PhotoEditor tests | link, upload, progress; row becomes a photo |
| AC-3 | unit + component | `lib/photos.test.ts`, PhotoList test | reasons per rule; one alert lists the files |
| AC-4 | hook + component | upload hook test, PhotoList test | failed row, Try again, Remove, Cancel |
| AC-5 | hook + component | upload hook test, PhotoList and PhotoEditor tests | 503 shows not set up, adding off |
| AC-6 | component | PhotoList and PhotoEditor tests | set as cover, move, remove |
| AC-7 | component | `admin/_components/PhotoEditor/index.test.tsx` | footer text and Save per state |
| AC-8 | component (MSW) | PhotoEditor test | ordered list, trimmed captions, one request, toast; each kind's route |
| AC-9 | component (MSW) | PhotoEditor test | API message and network message; changes kept |
| AC-10 | component | PhotoList test | viewer at the photo with caption and Cover |
| AC-11 | unit | `lib/utils.test.ts` | both bucket hosts allowed, others not |
| AC-12 | component | PhotoEditor test | closes at once; asks with changes or uploads; Keep editing, Discard |

Red (December 3rd, 2026): 33 new tests failed against empty stubs for missing behavior (AC-11: the hosts were not listed). Two hook tests then failed because the mocked storage reports progress only with its answer; they now check the percentage after the bytes are sent, and cancel once the file reaches storage.
Green: 4 new test files and one changed (`lib/utils.test.ts`), 33 new tests. Full run 193 files, 1183 tests passed; lint, typecheck, format check and build clean.

## Implementation notes

- `IMAGE_HOSTS` and the photo rules moved to `src/lib/photos.ts`: `constants.ts` was at its 200-line limit. `next.config.ts` and `utils.ts` import from it.
- Uploads use `XMLHttpRequest` for the upload progress (fetch has none); no new package. Tests answer the storage's CORS check, as R2 does.
- The editor's list and save live in `src/hooks/use-photo-editor.ts`; the editor keeps its state only while open, so Close or Discard drops it and stops uploads.
- Deviations from the mockup: an uploading row shows a neutral image block, not a faded preview of the file; the progress bar is a native `<progress>` coloured with the primary token.
