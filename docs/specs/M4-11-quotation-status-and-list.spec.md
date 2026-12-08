# M4-11 Quotation status and list

Status: implemented
Repo: web
Related spec: API `M4-03-quotation-crud-and-preview`, `M4-04-quotation-numbering-and-status` (both built). Web `M4-03` (the builder), `M4-04-quotation-sharing` and `M4-05-whatsapp-text-dialog` (built in the same go).
Drafted: December 9th, 2026. Owner's answer the same day (Q1 A). Notes: `M4-11-quotation-status-and-list-notes.md`.
Approved: December 9th, 2026 (owner, in chat: "all specs approved"). Implemented: December 9th, 2026 (Prompt B, built in one go with M4-04 and M4-05).

## Goal

Staff find every quotation they may see on one list, read a quotation that is no longer a draft, mark it sent, accepted or rejected, and duplicate it to quote again.

## Non-goals

- Share (PDF, link, WhatsApp text): `M4-04` and `M4-05`, built with this slice. The public page: `M4-06`.
- No undo of a status, no withdraw or cancel (API M4-04). Accepting does not confirm the lead (API M4-04 Q4 A).
- No "Add quotation" on the list: a quotation starts from a lead (M4-03).
- No sort choice and no filter by who made it (the API has neither).

## Acceptance criteria

AC-1 Quotations list
Given `/admin/quotations`, when it loads, then it shows "Quotations", the count ("14 quotations") and the intro for the role (UI states), newest first.
From 1024 px a table (number, lead name and number, type, status, total, valid until, created); below it cards. A row opens the quotation's page.

AC-2 Search, filters and pages
Given the list, when staff search ("Search quotations": number or lead name) or pick Status or Type chips (Include or Exclude), then the list shows the matching quotations.
Search, filters and page stay in the URL; pages show "Showing 1 to 10 of 14".

AC-3 Menu item
Given any staff role, when the admin menu shows, then "Quotations" sits under Sales after Leads and is current on every quotation page.

AC-4 Read view
Given a sent, accepted, rejected or expired quotation, when its page opens, then it shows the lead card, Details (type, travel start, valid until, made by, sent on), the services table, notes and terms, and the Totals panel.
Cost and margin show for the super admin only, as M4-03 AC-8. Nothing can be edited.

AC-5 Status line
Given the read view, then one line under the title explains the status, with its badge (UI states, for example "Sent on November 16th, 2026. It can no longer be changed; ...").

AC-6 Mark as sent
Given a draft with no unsaved changes, when staff press "Mark as sent" and confirm (UI states), then one `changeQuotationStatus` runs while the button is busy and off.
The toast "QT-2026-0014 marked as sent" shows and the page becomes the read view. With unsaved changes the button is off: "Save the draft first."

AC-7 Accepted or rejected
Given a sent quotation that has not expired, when staff press "Mark accepted" or "Mark rejected" and confirm (UI states), then one request runs and the toast "QT-2026-0014 marked as accepted" (or rejected) shows.
Accepted, rejected and expired quotations show no status buttons.

AC-8 Duplicate
Given a quotation of any status, when staff press "Duplicate", then one `duplicateQuotation` runs and the toast "Copied to a new draft, QT-2026-0015" ("Same lead, lines and prices. It opens now.") shows, then the new draft opens.

AC-9 Status refused
Given the API answers 409 to a status change, then a toast shows its message (for example "Change the validity date before sending") and the quotation is loaded again.

AC-10 Read-only roles
Given operations or accounts, when they open any quotation (a draft too), then they see the read view with a "Read only" badge and no status buttons or Duplicate.
The new-quotation page still shows them the M4-03 403 card.

## UI states

| Part | Shows |
| --- | --- |
| List intro | Super admin, admin: "Every quotation, newest first. A new one starts from a lead's page."; sales: "Your quotations for the leads assigned to you, newest first."; operations, accounts: a "Read only" badge |
| List empty | "No quotations yet": "A quotation starts from a lead: open the lead and choose "Create quotation"." with "Open the leads" (not for operations and accounts) |
| No match | "No quotations match": "Try another search, or clear the filters." with "Clear filters" |
| Status lines | Sent: as AC-5, "... mark the customer's answer, or duplicate it to change the lines."; Accepted: "Accepted on November 17th, 2026. Duplicate it to quote again."; Rejected: "Rejected on November 17th, 2026. Duplicate it to quote again."; Expired: "Expired: it was valid until November 16th, 2026. Duplicate it to send a new price." |
| Confirm (Q1 A) | "Mark QT-2026-0014 as sent?" (or accepted, rejected): "This cannot be undone." with Cancel and the action |
| Draft page | M4-03 builder; "Mark as sent" and "Duplicate" beside the title |
| Motion | DESIGN.md: list rows fade in, the confirm dialog scales and fades in, the read view fades in after a status change; none with reduced motion |

## Affected modules

- New route `src/app/admin/quotations/page.tsx` with route-local list components (filters, rows, cards).
- `src/app/admin/quotations/[id]`: the read view and the status actions; the "not a draft" card goes.
- `src/hooks`: quotations list, change status, duplicate; MSW handlers.
- `src/lib/auth/index.ts`: a `quotations` area (every staff role) and the "Quotations" menu item; its icon in `AdminNav.tsx`.
- Maestro `.maestro/11_admin/ad10_quotations.yaml`: list, open, mark as sent, duplicate.
- Mockups (approved December 6th, 2026): `m4-04-quotations-list.html`; `m4-03-quotation-builder.html` read view and status actions.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listQuotations` | `page`, `pageSize`, `q`, `status`, `statusMode`, `type`, `typeMode` | rows and `meta` for AC-1, AC-2 |
| `getQuotation` | `id` | detail with `sentAt`, `decidedAt`, `createdBy`, lines, totals |
| `changeQuotationStatus` | `id`, `{ status: sent \| accepted \| rejected }` | 200 detail; 404, 409 |
| `duplicateQuotation` | `id`, no body | 201 new detail; 404 |

## Data and transaction behavior

- A status change refetches the quotation, the lists (all and the lead's) and the lead (its history gains a note).
- Duplicate refetches the lead's quotations and the list, then opens the new draft.
- The shown status (expired included) and every amount come from the API; the browser works out neither.
- Buttons are off while their request runs.

## Authorization behavior

| Role | List, read view | Status buttons, Duplicate |
| --- | --- | --- |
| Super admin, admin | every quotation | yes |
| Sales | their own leads' quotations (the API answers 404 for others) | yes |
| Operations, accounts | every quotation, "Read only" | no (API 403) |

The routes stay noindex. Hiding a button is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| List fails | "We could not load the quotations": "We could not reach the server. Please try again in a minute." with "Try again" |
| 409 on a status change | AC-9 |
| Status or Duplicate fails (500, network) | toast "We could not change the quotation": "Please try again in a minute." |
| 404 quotation | "Quotation not found", as M4-03 |
| 401 | `/login?next=` with the page's URL, as M2-05 |

## Observability behavior

No new logging. No names, phones, prices or notes in logs or the console; no console errors.

## Assumptions

- Page size 20, as the M3 lists (the mockup's "1 to 10" is sample data); filters work like the M3 list frame (`m3-07`).
- Expired is shown as the API sends it; on its last valid day a quotation is still sent (API M4-04 AC-5).

## Decisions (owner, December 9th, 2026)

- Built in one go with M4-04 and M4-05.
- Q1 A: a short confirm before each of the three status changes (UI states).

## Implementation notes

- The list reuses the M3 list hook and results (`useContentList` gained `withTabs: false`, so no tab counts or `archived` are asked for).
- The operations menu now shows Quotations under Sales; `AdminShell/index.test.tsx` was updated for it.
- The read view's lead card uses the quotation's own lead (name, number, phone), so operations and accounts need no lead page; they go back to the list, lead roles to the lead.
- The M4-03 "not a draft" card is gone; a status change puts the answer on the page, so a sent draft turns into the read view at once.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | Component (MSW) | `QuotationsList.test.tsx` | rows, links, intro per role; search and chips sent; URL kept; pages |
| AC-1 | Component (MSW) | `QuotationsList.test.tsx` | loading, empty, no match, error with Try again |
| AC-3 | Unit | `src/lib/auth/index.test.ts`, `AdminShell/index.test.tsx` | menu item for every staff role; areas |
| AC-2, AC-10 | Page | `src/app/admin/quotations/page.test.tsx`, `[id]/page.test.tsx` | URL state, no archived; read only for operations and accounts |
| AC-4, AC-5 | Component (MSW) | `QuotationView.test.tsx` | details, services, totals; status line per status; cost for super admin only |
| AC-6, AC-7, AC-9 | Component (MSW) | `QuotationActions.test.tsx` | buttons per status; confirm; one request; toasts; off with unsaved changes; 409 |
| AC-8 | Component (MSW) | `QuotationActions.test.tsx` | duplicate toast and new page |
| AC-10 | Component (MSW) | `EditQuotation.test.tsx` | read view for operations and accounts, draft too |
| AC-1, AC-6, AC-8 | Maestro | `ad10_quotations.yaml` | list, open, mark as sent, duplicate (needs the test API) |

Red (tests before the code, December 9th, 2026): the auth test failed 3 (no Quotations item, no `quotations` area); the list, route, read view and actions files failed on their missing modules; `EditQuotation.test.tsx` failed 7 (the old "not a draft" card and 403 card, no status buttons). Two list tests were wrong and fixed before the code went on: the page range with 14 rows and the cards read while still loading.

Green: 285 test files, 1,802 tests (all three slices); lint, typecheck and format check clean. Maestro `ad10_quotations.yaml` is written, not run (needs the test API).
