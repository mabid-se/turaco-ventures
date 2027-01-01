# M9-04 Gallery of photos and videos

Status: implemented (January 1st, 2027)
Approved: January 1st, 2027 (owner, in chat: "keep suggestions approved", the recommended answer to every question)
Repo: web
Related spec: API `M9-04-gallery` (merged, API pull request #113)
Drafted: January 1st, 2027, from `docs/milestones/M9-owner-requests.md` (M9-04, web part)
Notes: `docs/specs/M9-04-gallery-notes.md`

## Goal

Staff see every photo and video of the website's storage on one page, and manage them there. When a page needs a photo, they
can choose one from the gallery instead of uploading it again.

## Non-goals

- Videos on public pages. They stay in the gallery (API Q2 A).
- Editing photos (crop, resize), folders, and working on several files at once.
- Expense receipts. They are never in the gallery; opening private receipts is web M9-09.

## Acceptance criteria

- AC-1 Given operations or an admin, when they open "Gallery" in the menu, then they see photos and videos, newest first, in
  pages of 20. Each shows its caption, "Used on 2 pages" or "Not used", and a mark if it is a video.
- AC-2 Given the list, when they search "Hunza", then files with that caption or used on a page of that name show. They can
  filter by photo or video, and used or not used. Search, filters and page stay in the address.
- AC-3 Given a JPG, PNG or WebP up to 5 MB or an MP4 up to 50 MB, when it is chosen or dragged in, then its progress shows and
  it joins the list when done. Other files are named with the reason, and nothing is sent.
- AC-4 Given a file, when it is opened, then the photo shows large or the video plays, with its size, upload date, who uploaded
  it if known, and a link to each page that uses it. Archived pages are marked. "Copy address" copies its web address.
- AC-5 Given an open file, when the caption is changed or emptied and saved, then the list shows the new caption.
- AC-6 Given an admin or super admin, when they press "Hide", then the file leaves the normal list, and pages that use it do
  not change. A "Hidden" filter lists hidden files, and "Show again" brings one back.
- AC-7 Given the super admin and a file no page uses, when they press "Remove for good", then the app asks first. It says that
  this cannot be undone and that copied addresses stop working. After "yes" the file is gone.
- AC-8 Given a file in use, then "Remove for good" is off and says why.
- AC-9 Given a place that takes a photo (Q1), when staff press "Choose from gallery", then they can search the photos and pick.
  Videos and hidden files are not offered. The photo is added without an upload, and that place's photo limit still counts.
- AC-10 Given sales or accounts, then there is no "Gallery" in the menu, and its address shows the 403 page.

## Affected modules

- New route `/admin/gallery` with its components and hooks; menu item under Content, after Transport.
- `src/lib/auth`: new areas for opening the gallery, hiding and removing. `src/lib/photos.ts`: the video rule.
- The photo editor, the Photos card on Add pages, the attraction dialog and the text editor get "Choose from gallery" (Q1).
- Generated client, regenerated first from the API's `main`. No new package.
- A new mockup, `docs/design/mockups/m9-04-gallery.html`, approved before any code. `docs/design/DESIGN.md`: the new parts.
- `docs/reference/full-test-flow.md` (steps for the gallery) and `docs/reference/roles-and-routes.md`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listMedia` | `search`, `type`, `used`, `hidden`, `page`, `pageSize` | `200` files and total |
| `getMedia` | file id | `200` file and the pages that use it; `404` |
| `presignMediaUpload` | type, size | `201` upload link and address; `400` `503` |
| `saveMedia` | address, caption | `201` file; `400` |
| `updateMedia` | caption or nothing | `200` file; `404` |
| `hideMedia`, `showMedia` | file id | `200` file; `404` |
| `removeMedia` | file id | `204`; `404` `409` `503` |

The API gives a vehicle's page as `/admin/vehicles/...`, but the web's page is `/admin/transport/...`. The web corrects this link.

## Data and transaction behavior

- An upload has three steps: get a link, send the file to storage, save it in the gallery. "Try again" after a failed last step
  does not send the file again.
- Leaving the page while files upload asks first, because it stops them.
- The open file is in the address (`?id=`), as for reviews. After a save, all admin data refreshes (M9-05).
- A chosen photo is saved only with its page's own Save, as an uploaded one is today.
- Buttons are off while their request runs.

## Authorization behavior

| Who | Can |
| --- | --- |
| Operations | see, upload, change captions, choose |
| Admin | the same, and hide or show |
| Super admin | the same, and remove for good |

The web hides what a role cannot do; the API decides every request.

## Error behavior

| Case | What staff see |
| --- | --- |
| Loading, or the list fails | placeholders; a message with "Try again" |
| No files, or none match | "No files yet" with Upload; "No files match" with "Clear filters" |
| File removed, or hidden from this role (`404`) | "File not found", with a way back to the list |
| An upload fails | "Try again" and "Cancel" on that file; the others go on |
| Storage not set up (`503` on upload) | the notice the photo editor shows today |
| A page started using the file (`409`) | the API's message, which names the pages; nothing is removed |
| Storage fails while removing (`503`) | the API's message; the file stays |
| Caption over 200 characters | the message under the field |
| Session ended (`401`) | the sign-in page, then back to the gallery |

## Observability behavior

No new events. The API records hiding, showing and removing. File addresses and captions are never logged.

## Assumptions

- The API's M9-04 is live before this slice is merged.
- A file opens in a side sheet, as reviews and booking requests do. Up to 20 files can be uploaded at once.
- Motion follows DESIGN.md "Motion". The page works on a phone and is noindex, like all of `/admin`.

## Decisions

Owner, January 1st, 2027:

- Q1 A: "Choose from gallery" is everywhere a photo is added: photo lists, Add pages, attractions, and photos inside a text.
- Q2 A: a chosen photo brings its gallery caption, which can be changed on that page.
- Q3 A: new files upload at once; captions are added afterwards by opening a file.

Mockup `m9-04-gallery`, approved by the owner January 1st, 2027:

- In an open dialog ("Edit photos", attraction, details) the picker takes the dialog's place, and Back returns with nothing lost.
- A photo already in the list shows faded with "Already added" and cannot be picked; the API refuses the same photo twice.
- A video's card shows its first frame, or a film icon when the browser gives none.
- There is no separate "place" field: the caption holds the place.

## Test evidence

Mockup: `Tests: n/a (HTML mockup)`. Test files sit beside the new files: `src/app/admin/gallery`,
`src/app/admin/_components/GalleryPicker` (`places.test.tsx` holds each place), `src/hooks/use-gallery-uploads.test.ts`,
`src/lib/gallery.test.ts`, `src/lib/photos.test.ts`.

| AC | Level | Test |
| --- | --- | --- |
| AC-1, AC-2 | component | list, video mark, used or not, search, filters and page in the address, empty, error |
| AC-3 | unit, hook | types and sizes; three steps; retry after each step; leaving asks |
| AC-4, AC-5 | component | photo, video, each kind of page link, archived mark, copy, caption |
| AC-6 to AC-8 | component | hide and show; question before removing; in use; `409` and `503` |
| AC-9 | component | each place in Q1; no videos; limit; saved with the same address |
| AC-10, roles | unit, page | menu, buttons and 403 for all five staff roles |
| all | browser | 375 and 1280 px looked at |

Red: the 10 new or changed test files failed first, because the page, picker, upload hook, rules and menu item did not exist.
Green: see `docs/PROGRESS.md` for the full run.

Browser: the dev site with a stand-in API. Gallery, file sheet, "Edit photos" and the picker in both widths match the mockup.
It showed one fault the tests could not see, fixed here: the photo covered the caption form in the file sheet. Not tried: a real
upload to Cloudflare, a playing video, and "Choose from gallery" inside a text in a real browser.
