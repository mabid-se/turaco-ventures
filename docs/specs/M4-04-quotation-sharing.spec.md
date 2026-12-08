# M4-04 Quotation sharing

Status: implemented
Repo: web
Related spec: API `M4-05-quotation-pdf`, `M4-06-share-link-and-public-quote` (both built). Web `M4-11-quotation-status-and-list` and `M4-05-whatsapp-text-dialog` (built in the same go), `M4-03`, `M4-06-public-quote-page`.
Drafted: December 9th, 2026; revised the same day to build with M4-11 and M4-05 (owner); owner's answer the same day (Q2 A). Notes: `M4-04-quotation-sharing-notes.md`.
Approved: December 9th, 2026 (owner, in chat: "all specs approved"). Implemented: December 9th, 2026 (Prompt B, built in one go with M4-11 and M4-05).

## Goal

Staff share a saved quotation from its page: they download its branded PDF, or create and copy a public link the customer opens without signing in.

## Non-goals

- The WhatsApp text dialog and its menu item: `M4-05-whatsapp-text-dialog`, its own spec built in the same go (Q2 A).
- The public page the link opens (`/q/[token]`): `M4-06`. Mark as sent, the read view and the list: `M4-11`, built in the same go.
- Sharing does not change the status: a shared draft stays a draft. The browser never draws the PDF (the API does).
- No way to turn a link off except making a new one (API M4-06 Q3 A).

## Acceptance criteria

AC-1 Share menu
Given a saved quotation's page (any status: the draft page or the M4-11 read view), when staff press "Share", then a menu opens with "Download PDF" ("QT-2026-0014.pdf") and "Share link" ("A page the customer opens, no sign-in").
On a draft, the menu's first line reads "Still a draft: mark it as sent once the customer has it." (M4-05 Q1 B).

AC-2 Download the PDF
Given the menu, when staff press "Download PDF", then one `getQuotationPdf` request runs and the toast "Downloading QT-2026-0014.pdf" shows ("The PDF has the logo, the services, the total, the validity date and the terms.").
The file saves as `QT-2026-0014.pdf`. Pressing again while it runs starts no second request.

AC-3 PDF fails
Given the PDF request fails (500, network), then the toast "We could not make the PDF" shows ("We could not reach the server. Please try again in a minute.") and the page stays as it was.

AC-4 No link yet
Given a quotation without a link, when "Share link" opens the dialog ("Share link", "QT-2026-0014 for Hamza Iqbal"), then it explains the link (UI states) and shows "Create link".
When staff press it, then one `createQuotationShareLink` runs while the button is busy and off, and the dialog shows the link.

AC-5 Has a link
Given a quotation with a link, when the dialog opens, then it shows the explanation, the link in a read-only box ("Link for Hamza Iqbal") with "Copy", and "Make a new link".
"Copy" puts the link on the clipboard and the toast "Link copied" shows.

AC-6 Make a new link
Given the dialog with a link, when staff press "Make a new link", then the warning "Make a new link?" shows with "Keep this link" and a red "Make a new link".
Confirming runs one `createQuotationShareLink`; the box shows the new link and the toast "New link ready" shows ("The old link no longer works. Send this one to Hamza Iqbal.").

AC-7 Link fails
Given creating a link fails (500, network), then the dialog shows "We could not make the link" ("We could not reach the server. Please try again in a minute.") and the same button can be pressed again.

AC-8 Who shares what
Given the super admin, an admin or sales on their own lead's quotation, then the menu shows both items.
Given operations or accounts in the read view (M4-11 AC-10), then the menu shows "Download PDF" only.

## UI states

| Part | Shows |
| --- | --- |
| Share button | Outline button with the share icon and a chevron, beside the status actions on the draft page and the read view (M4-11) |
| Link explanation | "Anyone with this link sees the quotation's services, prices and terms, with no sign-in. It never shows costs, staff notes or who made it, and it keeps working after the validity date, then shows "Expired"." |
| No link yet | "This quotation has no link yet. A link opens a page with its services, prices and terms; the customer needs no sign-in. Costs and staff notes are never shown." |
| Copy fails | No toast; the link stays in the box, selected on focus, to copy by hand (as the M2-06 invite link) |
| Below 640 px | The dialog sits at the bottom of the screen; the menu items are 44 px tall |
| Motion | DESIGN.md: the menu opens as a popover, the dialog scales and fades in, the warning fades in; none with reduced motion |

## Affected modules

- `src/app/admin/quotations/[id]/_components`: the Share menu and the Share link dialog, in the draft header and the M4-11 read view.
- `src/hooks`: PDF download and create link; MSW handlers for both.
- `src/lib/auth/index.ts`: a `quotation-sharing` area (super admin, admin, sales) for the link item.
- Maestro `.maestro/11_admin/ad09_create_quotation.yaml`: a create-and-copy link step.
- Mockup (approved December 6th, 2026): `m4-03-quotation-builder.html`, round 4 Share menu, link dialog and toasts.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getQuotationPdf` | `id` | 200 PDF file; 404; 401 |
| `createQuotationShareLink` | `id`, no body | 201 `shareUrl`; 403, 404; 401 |
| `getQuotation` | `id` (as M4-03) | `shareUrl` (null when none), `number`, `lead.name` |

## Data and transaction behavior

- The dialog reads `shareUrl` from the quotation already loaded; no extra request on open.
- Creating a link refetches the quotation, so the page and a later dialog show the new link.
- The PDF is read as a file and saved under the quotation's number; nothing is stored in the browser.
- Buttons are off while their request runs (AC-2, AC-4, AC-6).

## Authorization behavior

| Role | Download PDF | Share link |
| --- | --- | --- |
| Super admin, admin | every quotation | every quotation |
| Sales | their own leads' quotations (the API answers 404 for others) | same |
| Operations, accounts | every quotation, in the read view | never (API 403) |

The routes stay noindex. Hiding an item is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| PDF 500 or network | AC-3 toast |
| PDF or link 404 (archived meanwhile, not theirs) | toast "Quotation not found": "It may be on a lead that is not yours, or the link is wrong." |
| Link 500 or network | AC-7 message in the dialog |
| Link 403 | "Your role cannot share links." in the dialog |
| 401 | `/login?next=` with the page's URL, as M2-05 |

## Observability behavior

No new logging. No links, tokens, names or prices in logs or the console; no console errors.

## Assumptions

- The PDF is fetched by the client and saved with a temporary file link, so the session cookie is sent and errors can be shown; it is not a plain `<a href>`.
- The dialog closes with Close, Escape or the backdrop, and focus returns to "Share".

## Decisions (owner, December 9th, 2026)

- Built in one go with M4-11 and M4-05, so Share sits in the read view (the drafted Q1 about Share before M4-11 is gone).
- Q2 A: the WhatsApp text has its own spec, `M4-05`, built in the same go.
- M4-05 Q1 B: the draft reminder in the Share menu (AC-1).

## Implementation notes

- The PDF is fetched with `parseAs: 'blob'` and saved through a short-lived object URL named `QT-2026-0014.pdf`.
- The dialog shows the new link from the answer at once and puts it on the loaded quotation.
- The bottom-sheet dialog classes (`SHEET_DIALOG`) moved from the staff route to `src/lib/utils.ts`, shared by both routes.
- The new status, Duplicate and sharing MSW handlers live in `src/test/handlers/quotation-actions.ts`.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-8 | Component | `ShareMenu.test.tsx` | items and file name; draft reminder on a draft only; link item hidden for roles without it |
| AC-2, AC-3 | Hook (MSW) | `use-quotation-share.test.ts` | one PDF request; saved name; failure |
| AC-2, AC-3 | Component (MSW) | `ShareMenu.test.tsx` | toasts on download and failure; no second request while busy |
| AC-4, AC-7 | Component (MSW) | `ShareLinkDialog.test.tsx` | no link: Create link, busy, link shows; failure and retry |
| AC-5 | Component | `ShareLinkDialog.test.tsx` | link box; Copy and toast; copy fails quietly |
| AC-6 | Component (MSW) | `ShareLinkDialog.test.tsx` | warning; Keep this link; new link and toast; quotation refetched |
| Errors | Component (MSW) | `ShareLinkDialog.test.tsx`, `ShareMenu.test.tsx` | 404 toast; 403 message |
| AC-1, AC-8 | Component (MSW) | `EditQuotation.test.tsx` | Share on the draft page and the read view; PDF only for operations and accounts |
| AC-4, AC-5 | Maestro | `ad09_create_quotation.yaml` | create a link and copy it (needs the test API) |

Red (December 9th, 2026): the hook, menu and dialog files failed on their missing modules; `EditQuotation.test.tsx` failed 3 (no Share on either page).

Green: 285 test files, 1,802 tests (all three slices); lint, typecheck and format check clean. The `ad09` link step is written, not run (needs the test API).
