# M4-05 WhatsApp text dialog

Status: implemented
Repo: web
Related spec: API `M4-07-whatsapp-text` (built). Web `M4-04-quotation-sharing` (the Share menu) and `M4-11-quotation-status-and-list` (the read view), built in the same go.
Drafted: December 9th, 2026 (owner: "i would like to add that slice in this go too"). Owner's answer the same day (Q1 B). Notes: `M4-05-whatsapp-text-dialog-notes.md`.
Approved: December 9th, 2026 (owner, in chat: "all specs approved"). Implemented: December 9th, 2026 (Prompt B, built in one go with M4-11 and M4-04).

## Goal

Staff open a ready WhatsApp message for a saved quotation, in English or Urdu, change it if needed, then copy it or open WhatsApp to the customer with it.

## Non-goals

- No sending from the app (no WhatsApp Cloud API); staff press send in WhatsApp themselves.
- The wording is the API's fixed template (API M4-07 Q1 A); edits here are never saved.
- Copying or opening WhatsApp does not change the status or make a link (API M4-07); a draft gets only the reminder (Q1 B).

## Acceptance criteria

AC-1 Menu item
Given the Share menu (M4-04 AC-1), then it shows a third item "WhatsApp text" ("English or Urdu, to copy or send") for every role that can open the quotation, operations and accounts too.

AC-2 English text
Given the menu, when staff press "WhatsApp text", then the dialog opens ("WhatsApp text", "For Hamza Iqbal, +92 301 4567890. Opens WhatsApp with this text.") on the English tab.
One `getQuotationWhatsappText` request (`lang` en) runs; the text shows in a box labelled "English text".

AC-3 Urdu text
Given the dialog, when staff pick the "اردو Urdu" tab, then the Urdu text loads once (`lang` ur) into a box labelled "Urdu text" that reads right to left.
Switching back and forth sends no new request.

AC-4 Edit before copying
Given a loaded text, when staff type in the box, then the change stays on that tab while the dialog is open; the hint says "Change it here before you copy it; the change is not saved. The link line shows only when the quotation has a link."
Closing and opening the dialog again loads the API's text afresh.

AC-5 Copy text
Given the shown tab, when staff press "Copy text", then the text as edited goes on the clipboard and the toast "WhatsApp text copied" shows.
If the clipboard refuses, nothing shows and the text stays in the box to copy by hand.

AC-6 Open in WhatsApp
Given the shown tab, when staff press "Open in WhatsApp", then WhatsApp opens in a new tab to the lead's phone with the text as edited.

AC-7 Text fails
Given the text request fails (500, network), then the tab shows "We could not load the text" ("We could not reach the server. Please try again in a minute.") with "Try again"; Copy text and Open in WhatsApp are off.

AC-8 New link in the text
Given staff made a new link (M4-04 AC-4, AC-6), when they open the WhatsApp text next, then it holds the new link, not the old one.

## UI states

| Part | Shows |
| --- | --- |
| Loading | Two grey lines in the box area ("Loading the text"); Copy text and Open in WhatsApp off |
| Tabs | "English" and "اردو Urdu"; arrow keys move between them |
| Buttons | "Copy text" (outline) and "Open in WhatsApp" (the green WhatsApp style), at the bottom |
| Below 640 px | The dialog sits at the bottom of the screen; the box keeps its 16 rows and scrolls |
| Motion | DESIGN.md: the dialog scales and fades in, the text fades in when it arrives; none with reduced motion |

## Affected modules

- `src/app/admin/quotations/[id]/_components`: the WhatsApp text dialog and its Share menu item.
- `src/hooks`: WhatsApp text by language; MSW handler.
- `src/lib/leads.ts`: the WhatsApp link to a phone gains the text.
- Mockup (approved December 6th, 2026): `m4-03-quotation-builder.html`, round 4 WhatsApp dialog and the "Text copied" toast.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getQuotationWhatsappText` | `id`, `lang` en or ur | 200 `text` (plain, line breaks, `*bold*` marks); 404; 401 |
| `getQuotation` | `id` (as M4-03) | `number`, `lead.name`, `lead.phone` |

## Data and transaction behavior

- Each language is fetched once per dialog opening; nothing is cached across openings (AC-4).
- Making a link (M4-04) drops any held text, so AC-8 holds.
- The text is shown and copied exactly as the API sends it, plus the staff's edits; the browser builds no message.

## Authorization behavior

| Role | WhatsApp text |
| --- | --- |
| Super admin, admin, operations, accounts | every quotation |
| Sales | their own leads' quotations (the API answers 404 for others) |

Hiding an item is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| 500 or network | AC-7, on that tab only |
| 404 | "Quotation not found": "It may be on a lead that is not yours, or the link is wrong." in the dialog |
| 401 | `/login?next=` with the page's URL, as M2-05 |

## Observability behavior

No new logging. The text, names, phones and prices never go to logs or the console; no console errors.

## Assumptions

- The phone in the subtitle is shown as the lead page shows it; the WhatsApp link uses its digits only.
- A very long edited text still opens WhatsApp; WhatsApp itself trims what it cannot take.

## Decisions (owner, December 9th, 2026)

- Built in one go with M4-11 and M4-04.
- Q1 B: on a draft, the Share menu reminds staff to mark it as sent; the line and its test live in M4-04 AC-1.

## Implementation notes

- Each language's text is kept only while the dialog is open (no cache after it closes), so reopening, or a new link made meanwhile, gives the API's text afresh (AC-4, AC-8). No extra code in the link hook was needed.
- The tabs and the text panel live in `WhatsappTextPanel.tsx`, beside the dialog (moved to `src/app/admin/_components/WhatsappText/` in web M6-05, shared with the payment dialog).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `ShareMenu.test.tsx` | WhatsApp text item for every role |
| AC-2, AC-3 | Component (MSW) | `WhatsappTextDialog.test.tsx` | English on open; Urdu once on its tab, right to left; tabs by keyboard |
| AC-4 | Component (MSW) | `WhatsappTextDialog.test.tsx` | edits kept per tab; fresh text after reopening |
| AC-5, AC-6 | Component (MSW) | `WhatsappTextDialog.test.tsx` | copies the edited text and toast; copy fails quietly; WhatsApp link with phone and text |
| AC-6 | Unit | `src/lib/leads.test.ts` | WhatsApp link with text |
| AC-7 | Component (MSW) | `WhatsappTextDialog.test.tsx` | failure, buttons off, Try again; 404 message |
| AC-8 | Component (MSW) | `WhatsappTextDialog.test.tsx` | new link, then the text holds it |

Red (December 9th, 2026): `leads.test.ts` failed 1 (the WhatsApp link had no text); the dialog file failed on its missing module; `ShareMenu.test.tsx` failed 6 (no WhatsApp text item).

Green: 285 test files, 1,802 tests (all three slices); lint, typecheck and format check clean. The `ad10` WhatsApp step is written, not run (needs the test API).
