# M3-01 Image uploader: notes

## Decisions (owner, December 2nd, 2026)

The owner answered "1 a, 2 a, 3 a".

- Q1 Where Save lives. Options: A this slice builds the save for all four kinds (destination, hotel, vehicle, trip), so each panel only places the editor; B this slice stops at upload and list, each panel writes its own save. Chosen A: the four image-list routes take the same body, so one save serves all panels.
- Q2 Photo address. Options: A list the exact dev and production `pub-….r2.dev` addresses in `IMAGE_HOSTS`; B allow any `*.r2.dev` address. Chosen A: a wildcard would let `next/image` serve photos from anyone's R2 bucket. The public bucket addresses are not secret (API `docs/reference/storage-setup.md` section 4).
- Q3 Upload failure retry. Options: A keep the failed row with "Try again" and Remove (from skill `image-upload`; not drawn in the mockup); B drop the row and list the file in the rejected alert. Chosen A.

## Decisions (owner, December 3rd, 2026)

The owner answered "keep suggestions - approved if no more questions", taking the recommendation on both and approving the spec.

- Q4 Closing with unsaved changes. Options: A ask "Discard your changes?" (shared `ConfirmDialog`); B close and discard silently; C Close disabled until Save. Chosen A: uploading again on a weak network costs more than retyping. The mockup draws no confirm; the profile page (M2-07 Q2 A) does not warn on leaving, so the M3 section dialogs may want the same rule as this one (decide in M3-03).
- Q5 Photo addresses. Neither repo records the `pub-….r2.dev` addresses (API `STORAGE_PUBLIC_URL`). Options: A add only the dev address now, production in M7; B wait for both. Chosen A. Dev address given by the owner the same day: `https://pub-6be738485f634509820c25513f8d5e60.r2.dev` (bucket `turaco-images-dev`). The owner then created the live bucket `turaco-images`, set its settings in Render, and gave its address the same day: `https://pub-d0647a8ee64a474ca573dd4de38d4eaa.r2.dev`. Since the live bucket now exists, Q5 changes from A to adding both now, so photos uploaded on the live site show on the public pages once M3-03 ships.

## Prerequisites checked (December 2nd, 2026)

- API M3-07 (`POST /admin/uploads/presign`) and the image-list routes are merged and in the web's `openapi.json`; the API's newer `main` export only adds M4 quotation routes, so no regeneration is needed for this slice.
- Real uploads need the owner's R2 setup: the dev bucket, its six `STORAGE_*` settings in the API `.env` (without them the presign route answers `503`), and the bucket CORS rule for `http://localhost:3000` (production: `https://turacoventures.vercel.app`).
