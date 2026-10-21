---
name: image-upload
description: Upload images or receipt photos with presigned URLs, progress, reorder and delete. Use for destination galleries, trip photos and expense receipts.
---

# Image upload

## When to use

Any file input that sends an image to storage.

## Steps (tests first)

1. Validate on the client before upload: JPEG, PNG or WebP, 5 MB maximum. Show a clear error otherwise.
2. Ask the API for a presigned upload URL (generated client), PUT the file directly to storage with progress, then tell the API the final URL.
3. Show a preview, a progress bar (`<progress>`), a retry on failure and a delete button with ConfirmDialog.
4. For galleries add reorder (keyboard accessible) and mark the cover image.
5. Phone use: allow camera capture for receipts (`accept="image/*"` and `capture`).

## Do not

- Send files through the API server.
- Keep the file in component state after success.
- Use inline styles for the progress bar.

## Checklist before finishing

- Type and size errors, upload failure and retry are tested with MSW
- Works at 375px
