# M4-09 Batch 4 mockups (M4 leads and quotations)

Status: implemented
Repo: web
Related spec: web M3-08-m3-mockups (round pattern, admin shell layout A), M4-01-leads-tracker-list (round 1). API: M4-01 to M4-08, all built.
Drafted: December 6th, 2026. Owner's answers the same day (Q1 A, Q2 A, Q3 A, Q4 A). Notes: `M4-09-m4-mockups-notes.md`.
Approved: December 6th, 2026 (owner, in chat: "approved, go ahead")
Implemented: December 6th, 2026; all five rounds approved by the owner the same day, then the "Quick quote" tag (owner's choice A).
Tests: n/a (mockup). `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts` still scan `docs/design/mockups`.

## Goal

Give the owner a reviewable HTML mockup for every M4 screen (leads board, add lead, quotations, sharing, dashboard insights), so the web M4 slices are built from approved screens. Five rounds; each is approved before the next starts.

## Non-goals

- No design system change: a missing token goes through skill `design-system`. No file in `src/`.
- No fields or actions beyond the API's M4 contract.
- No change to the PDF itself: the API draws it (API M4-05).
- Phones and tablets for admin screens: a usable stacked layout only; full redesign later, as M3-08 (Assumptions).

## Acceptance criteria

AC-1 (Round 1: leads board) Given `m4-01-leads-board.html` (Q1) at `/admin/leads?view=board`, when opened, then it shows the M2-09 title line, search and filter chips, a "Table / Board" switch, and the split view (Q5 C): the statuses in the status filter on the left with their totals ("Quoted 12"), the chosen status's leads in the middle and the chosen lead's preview on the right from 1280 px.

AC-2 (Round 1: board cards) Given the leads list, when it renders, then each row shows the type, name, lead number, place, travel date and persons (wide screens) and (for admins) the assignee; the preview adds phone, received date, WhatsApp and Call; a "Move to" menu (row and preview) lists the other eight statuses; "Show 20 more" ends a long column; and the switch shows moving, moved toast, refused toast, column loading, empty, no match one failed column with "Try again", and a "Dragging" state (the lifted row, its old place faded, the target status outlined; M4-01 AC-11).

AC-3 (Round 2: add lead) Given `m4-02-lead-form.html` (`/admin/leads/new`), when opened, then it shows the request type, the m1-08 quote fields (phone required, one phone box), Source (WhatsApp, Call, Walk-in, Facebook, Instagram) and, for admins only, "Assigned to" (searchable, may stay unassigned); saving shows the new lead number in a toast and opens its page.

AC-4 (Round 2: lead page additions) Given `m2-10-lead-detail.html`, when opened, then it gains "Edit details" (opens the AC-3 form filled in, one Save; Q3), "Archive" behind a confirm dialog, "Create quotation", and a Quotations card (number, status, total, valid until) linking to round 3; `m2-09` and the board gain the "Add lead" button.

AC-5 (Round 3: quotation builder) Given `m4-03-quotation-builder.html` (`/admin/quotations/new?leadId=` and `/[id]`), when opened, then it shows the lead summary, type (trip, hotel, transport, custom), travel start date, valid until, notes, discount, and lines: trip (trip, departure, adults, children, child price), hotel (hotel, room type, rooms, nights), vehicle (vehicle, count, days), extra (description, quantity, unit price).

AC-6 (Round 3: prices and totals) Given the builder, when a line changes, then its rate fills in from M3 and can be overridden; the totals panel shows subtotal, discount and total "from the server" with an updating state; the super admin also sees cost total and margin; the errors "The discount cannot be more than the subtotal" and "No rate for Deluxe Room on May 12th, 2026" show on their field.

AC-7 (Round 3: status and copies) Given a saved quotation, when its status switch is used, then a draft is editable with "Mark as sent"; sent, accepted, rejected and expired ones are a read view with their badge and the allowed next step (Accepted, Rejected); "Duplicate" makes a new draft; editing a non-draft shows the 409 message.

AC-8 (Round 3: quotations list) Given `m4-04-quotations-list.html` (`/admin/quotations`, Q4), when opened, then it shows the m3-07 list frame with search (number or name), Status and Type chips, and columns number, lead, type, status, total (right-aligned), valid until and created date.

AC-9 (Round 4: sharing) Given a saved quotation in the builder, when "Share" is used, then it offers "Download PDF", "Copy link" (create, or replace with a warning that the old link stops working) and the WhatsApp dialog: English and Urdu tabs (Urdu right to left), the API text editable before "Copy" and "Open in WhatsApp".

AC-10 (Round 4: public quote) Given `m4-05-public-quote.html` (`/q/[token]`, no login, phone first), when opened, then it shows the public site header, quote number, status, issue date, customer name, travel date, valid until, lines, subtotal, discount, total, notes and terms, a WhatsApp contact button, and "Quote not found" and expired versions; no staff data.

AC-13 (Round 4: quick quote, owner December 6th, 2026) Given `m4-07-quick-quote.html` (`/request-quote` and the quote dialog), when opened, then the quick quote is the approved stepper with 2 to 4 fields a step: what you need, when and who, about you (email optional), how we reach you (city and WhatsApp or call required), with sending, failed, too many, sent and duplicate states; the dialog fills in from the item.

AC-11 (Round 5: dashboard insights) Given `m4-06-dashboard-insights.html` (`/admin`), when opened, then the m2-07 dashboard gains a period picker (this month, last 3 months, this year, custom), team totals, a people table (handled, confirmed, success rate, quotations sent and accepted), month, trip, source and city charts with hover details, highlight lines, and a click on a bar or number linking to the filtered leads list.

AC-12 (Shared rules) Given any new screen at 375, 768 and 1280 px in light and dark, when viewed, then there is no sideways scrolling (except the nine-column board), one amber primary action, labels on inputs, field errors with `aria-invalid`, saving and toast states, 44 px tap targets, "PKR 45,000", "December 6th, 2026", made-up data, the DESIGN.md motion, and the header comment, index and README rows as in M3-08 AC-10.

## Affected modules

- `docs/design/mockups/`: new `m4-01` to `m4-06` (names as in the criteria); edits to `m2-09`, `m2-10`, `index.html`, `README.md`, and `mockup.js` only for a new toggle or the board drag (round 1).
- `docs/design/DESIGN.md`: component rows (board column, totals panel, share menu, chart widgets) once approved.
- `docs/PROGRESS.md`: one line per round.

## API contract

Not applicable: static mockups. The screens show only these API operations and fields:

| Screen | API (operations) | Fields shown |
| --- | --- | --- |
| Board | M2-13 `listLeads` (one status per column), `updateLead` (status) | rows, `meta.total` |
| Add lead, lead page | M4-01 `createLead`, `updateLead`, `archiveLead` | quote fields, `source`, `assignedToId` |
| Builder, list | M4-03 list, preview, create, read, update, duplicate; M4-04 `changeQuotationStatus` | `costTotal`, `margin` super admin only |
| Sharing | M4-05 `getQuotationPdf`, M4-06 `createQuotationShareLink`, M4-07 `getQuotationWhatsappText` | `shareUrl`, `text` |
| Public quote | M4-06 `getPublicQuote` | the public quote fields only |
| Insights | M4-08 `getAdminDashboardInsights` | `team`, `people`, `byMonth`, `byTrip`, `bySource`, `byCity`, `highlights` |

## Data and transaction behavior

Not applicable: sample data is hard-coded; forms never submit (`data-mock-form`). Every total and insight number is shown as coming from the API, never as counted on the page.

## Authorization behavior

Mockups have no sign-in; a "Mockup only" Role switch shows each view. The API decides access in the end.

| Area | Super admin, admin | Sales | Operations, accounts |
| --- | --- | --- | --- |
| Board, add lead, lead edits | all leads; assignee field | own leads; no assignee field | `/403` |
| Quotations (build, status, share) | all | own leads' quotes | read only |
| Cost total, margin | super admin only | hidden | hidden |
| Insights | every person and the team | own numbers only | no insight widgets |

## Error behavior

Lists have loading, empty, no match and error versions. Forms have field errors (400), saving, saved and failed toasts, "not found" (404), the 409 text of AC-7, and "We could not reach the server. Please try again in a minute." The public page has "Quote not found" and the 429 "Too many requests" version.

## Observability behavior

Not applicable: mockups send and log nothing. Every screen opens with no console errors.

## Rounds

| Round | Screens | Unblocks |
| --- | --- | --- |
| 1 | board (AC-1, AC-2) | web M4-01 |
| 2 | `m4-02` add lead, `m2-10` additions | web M4-02 |
| 3 | `m4-03` builder, `m4-04` list | web M4-03, M4-07 |
| 4 | sharing in `m4-03`, `m4-05` public quote | web M4-04, M4-05, M4-06 |
| 5 | `m4-06` insights | web M4-08 |

Round 1 drafted on December 6th, 2026: `m4-01-leads-board.html`, and the Table / Board switch in `m2-09`.

Owner's review of round 1 (December 6th, 2026): the board looked "old-fashioned, out-dated and messy". Revision 1: a lighter page (no card around filters and board; status views as a segmented control with the sort beside them) and three card designs. Owner's review: "all same with just different contents inside cards". Revision 2 (waiting for review and Q5, Q6): three board structures on the "Design" switch: A Kanban and pipeline, B Status lanes, C Split view. Convention tests and format green; browser check not yet run for revision 2. Then the owner moved dragging into M4 ("let's implement the darg and drop in milestone 4. not later"): a "Dragging" state on the Move switch in all three designs, and at the owner's request ("add drag and drop in mockups so that I can better choose") the cards really drag: a drop moves the card and its counts with the toast, an unassigned New lead is refused, and "Move to" moves the card too (`mockup.js` "Board drag"; checked with jsdom, not yet in a browser). The owner chose C ("i like the c. don't delete code of a and b comment it"). Round 1 approved by the owner on December 6th, 2026 (in chat: "round 1 approved"); Q6 A the same day, applied to `m2-09`.

Round 2 drafted on December 6th, 2026: `m4-02-lead-form.html` (Add lead; `?view=edit` is Edit details, route `/admin/leads/[id]/edit`), and in `m2-10` Edit details, "Archive lead" with a confirm dialog and the Quotations card; "Add lead" on `m2-09` and `m4-01`. Convention tests and format green; HTML and jsdom checks clean; not yet seen in a browser. Approved by the owner the same day (in chat: "round 2 approved, go ahead").

Round 3 drafted on December 6th, 2026: `m4-03-quotation-builder.html` (a draft, `?view=new` from the lead, and the read view for sent, accepted, rejected and expired) and `m4-04-quotations-list.html` on the m3-07 frame; `m2-10`'s quotation rows and "Create quotation" open `m4-03`. The AC-6 errors use the API wording with the sample's room and day ("No rate for Deluxe double on December 4th, 2026"). HTML, jsdom and convention checks clean; not yet seen in a browser. Owner's review the same day: "The quote form you created is too large. draft 3 more mockups for the form". Revision: a "Form design" switch with A full form (the first draft), B line table, C summaries and dialogs and D steps (Q7, waiting for the owner's choice). Then Q8 the same day: the Quick or Detailed choice and the Quick tag left the builder, the list and the lead page's Quotations card; Q7 D chosen. Approved by the owner the same day (in chat: "round 3 approved.").

Round 4 drafted on December 6th, 2026: "Share" on `m4-03` (Download PDF, the link dialog with the replace warning, the WhatsApp dialog with English and Urdu) and `m4-05-public-quote.html`. Also below 1024 px the `m4-03` form became a real stepper with 2 to 4 fields a step (owner: "draft the mobile-tablet mockup again by implementing a real stepper. with 2-4 fields max per step"). HTML, jsdom and convention checks clean; not yet seen in a browser. The stepper was approved the same day ("mobile is approved"); then `m4-07-quick-quote.html` (AC-13), approved the same day ("1 approved"; the header opens it empty, a trip, hotel or vehicle page with that item chosen). Browser-checked at 375, 768 and 1280 px; three overflows fixed. Share and `m4-05` approved the same day ("m4-03 approved, m4-05 approved"). Round 5 drafted the same day: `m4-06-dashboard-insights.html` (AC-11), browser-checked; after the owner's findings (a colour per trip, source and city; one date-range field on the heading's line) approved the same day ("insights approved"). Then (owner's choice A) the "Quick quote" tag on website quick-quote leads (trip, hotel or transport requests; not contact-form messages) in `m2-09` (rows and phone cards), `m4-01` (cards, split-view rows and panel) and `m2-10` (header).

## Assumptions

- One spec for five rounds; each screen gets its own sign-off in `README.md`. Implemented when all are approved.
- Admin screens are confirmed for PC (1280 px and up) as in M3-08; the board shows from 1024 px (M4-01). The public quote page is phone first.
- Sample leads and "today" (Tuesday, November 17th, 2026) follow `m2-09`, so the two views match.

## Decisions (owner, December 6th, 2026)

- Q1 A: the board is a new file, `m4-01-leads-board.html`; `m2-09` only gains the Table / Board switch linking to it.
- Q2 A: no PDF mockup; the API's PDF (API M4-05) stays as built, and the public quote page shows the same content.
- Q3 A: "Edit details" opens the add-lead form filled in, saved in one request.
- Q4 A: the quotations list is mocked up in round 3 (AC-8).
- Q5 C ("i like the c. don't delete code of a and b comment it"): the board is the split view: statuses left, the chosen status's leads in the middle, the chosen lead on the right. A and B stay in the file with their switch commented out. M4-01 AC-2 to AC-4, AC-7, AC-8 and AC-11 follow it.
- Q6 A (owner, in chat: "keep the suggestion"): the table in `m2-09` gets the board's lighter toolbar, so switching views keeps the top of the page; M4-01 AC-12 builds it.
- Q8 (owner, December 6th, 2026): a quick quote is the guest's request from the website (it becomes a lead; nothing is final); a detailed quote is the one staff build after talking to the customer, the only one the customer can accept. So staff quotations have no Quick or Detailed choice and no Quick tag (removed from `m4-03`, `m4-04` and `m2-10`). The website quick-quote form is to be redefined, and website leads get a "Quick quote" label (slice `M4-07`).
- Q9 A (owner, December 6th, 2026): API `M4-10-drop-quotation-level` removes `level` from quotations. Quick-quote fields (owner, the same day, "email city and contact details are necessary in quick-quote also"): what for (trip, hotel or transport; filled in when opened from a trip, hotel or vehicle), which one, when (rough dates), people (adults, children), name, phone (WhatsApp), email, city, preferred contact (WhatsApp or call) and an optional note.
- Q10 A (owner, December 6th, 2026, "keep suggestion"): city and preferred contact are required, email optional; API `M4-11-quick-quote-required-fields`. Missed then, found in web M4-07 (December 7th, 2026): `m4-07` also leaves out what the API's per-type rules need (a "not sure" item, days, rooms, vehicle count); M4-07 Q1 A added API `M4-13-quick-quote-rules`.
- Q7 D (owner, December 6th, 2026: "I will choose D for quote form. don't delete code a b c comment it"; "dont use tab for type field"; "rename lines steps to a suitable word"): D Steps (details, services, discount and notes one at a time; services fold open one at a time). A, B and C stay in the file with their switch commented out. Type is four cards, not tabs; the lines step is called "Services".

## Open questions

None.

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 and 1280 px in light and dark (`.playwright-mcp/m4-09/`, gitignored), a scripted browser check and the checklist in `docs/reference/mockup-brief.md` 10.5.

| AC | Check |
| --- | --- |
| AC-1, AC-2 | Columns per status filter; badge and total; card facts; menu, show more and every state (round 1) |
| AC-3, AC-4 | Lead form fields per role; lead page buttons, archive dialog, quotations card (round 2) |
| AC-5 to AC-8 | Builder fields and lines; totals and errors; each status view; list chips and columns (round 3) |
| AC-9, AC-10 | Share menu, link replace warning, WhatsApp tabs; public page and its not found and expired versions (round 4) |
| AC-11 | Period picker, people table, charts, links to filtered leads (round 5) |
| Roles | Each role on each screen matches the Authorization table |
| AC-13 | Quick quote steps, fields a step, type-dependent dates, dialog filled in, outcome states (round 4) |
| AC-12 | `scrollWidth == innerWidth` at each width and theme; tap targets; labels; no console errors; grep 0 `style`, 0 `<style>`, 0 hex |

Repo checks after each round: the two convention tests, `npm run format:check`, `npm run lint`, `npm run typecheck`.
