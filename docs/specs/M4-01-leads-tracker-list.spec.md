# M4-01 Leads tracker list and board

Status: implemented
Repo: web
Related spec: web M2-05 (the inbox this builds on). API: M2-13 (filters, sort), M2-10 (lead scope), M4-01 (built; no new endpoint needed).
Approved: December 7th, 2026 (owner, in chat: "approved")
Drafted: December 6th, 2026; refreshed December 7th, 2026. Notes: `M4-01-leads-tracker-list-notes.md`. Built with web `M4-02` ("do both in one go").

## Goal

Staff with lead access can switch `/admin/leads` between the M2-05 table and a board in a split view (web M4-09 Q5 C): statuses on the left, the chosen status's leads in the middle, the chosen lead on the right. They see where every lead stands and move a lead to another status from the board.

## Non-goals

- The "Add lead" button and form, editing details and archive (M4-02). Quotations (M4-03 on). The "Quick quote" tag (M4-07).
- Any change to how the table, its filters or the lead detail page work (M2-05); only the toolbar's look changes (AC-12).
- Dragging with the keyboard: keyboard and screen-reader users move a lead with "Move to" (WCAG 2.5.7). Board animations beyond DESIGN.md "Motion" (M8-06).
- Changing the order of cards inside a column: the column keeps the chosen sort.
- Any API change.

## Acceptance criteria

AC-1 View switch
Given the inbox from 1024 px wide
When someone presses "Board" or "Table" in the view switch
Then that view shows and its button is pressed; the URL gets `view=board` (no `view` means the table).

AC-2 Statuses list
Given the board
When it loads
Then the left list shows each status in the status filter, in the status order (Q3 A), under Open and Finished; the first is chosen and its leads list in the middle. If the chosen status leaves the filter, the first one left is chosen.

AC-3 Totals
Given the statuses list
When the totals load
Then each status shows the API total for it and a bar of its share ("Quoted 12"); the middle list's header shows the chosen status and its total.

AC-4 Rows
Given a lead in the middle list
When the row renders
Then it shows the request type icon, name, lead number and place; from 1536 px also the travel start date with the day count and the people count; admins also see who it is assigned to.

AC-5 Same filters and sort
Given a search, chips, "More filters" or a sort
When someone changes them on the board
Then every column asks the API again with them; page numbers and rows per page are hidden on the board.

AC-6 Long lists
Given a status with more leads than the list shows
When someone reaches the list's end
Then "Show 20 more" adds that status's next 20 leads to the list (Q4 A); it goes once all show.

AC-7 Preview and open a lead
Given a row
When someone clicks it or presses Enter on it
Then from 1280 px the lead shows in the right preview (number, name, status, WhatsApp, Call, phone, request, people, travel, received, the assignee for admins, "Move to", "Open lead"), from the list row with no extra request; below 1280 px the row opens `/admin/leads/<id>`, as "Open lead" does.

AC-8 Move a lead
Given a lead the person may change
When they pick another status from "Move to" (the row's menu, or the preview)
Then one `updateLead` request sends only the status; the row shows busy, then moves to its new status (totals refetched) with the "Lead updated" toast.

AC-9 Move refused
Given the API refuses the move (400, for example an unassigned lead past New), or it fails
When the answer arrives
Then the row stays in its status and a toast shows the API's message, or "We could not move the lead. Try again."

AC-10 Board states
Given the board is loading, empty, has no match or a column fails
When it renders
Then the lists show skeleton rows, "No leads" or their own "Try again"; a board with no leads at all shows the M2-05 empty states.

AC-11 Drag a lead (Q2 A)
Given a row the person may change, with a mouse or touch
When they drag it onto another status in the left list and let go
Then it is the AC-8 move with the AC-9 answers; letting go on its own status, outside the board or pressing Escape sends nothing; a click still previews the lead and a touch drag starts after a short press, so the board still scrolls.

AC-12 Same toolbar on both views (web M4-09 Q6 A)
Given the table or the board
When it shows
Then the toolbar looks the same: no box around the filters, the status views as a segmented control with the sort beside them (below 1280 px on the table, where the column headers sort from 1280 px), search and chips on the next line; the table sits in its own card. No filter, sort or URL behaviour changes.

## UI states

| Part | Shows |
| --- | --- |
| View switch | Two buttons, "Table" and "Board", with icons, next to the title line |
| Leads list | The chosen status's name and total, rows in the current sort, "No leads" when empty |
| Row menu | "Move to", listing the other eight statuses (also in the preview) |
| Dragging | The lifted row follows the pointer, its old place faded, the status under it outlined |

## Affected modules

- `src/app/admin/leads/_components`: the shared toolbar (AC-12), the view switch, board (statuses list, leads list, preview) and row menu; `LeadsInbox` picks the view.
- `src/hooks`: board columns (one list per status) and the status move; `src/lib/lead-inbox.ts` (the `view` value). MSW handlers; one step in `.maestro/11_admin/ad01_leads_inbox.yaml`.
- New package `@dnd-kit/core` for dragging (mouse and touch sensors); approving this spec approves it.
- Mockups (approved December 6th, 2026): `m4-01-leads-board.html` (design C; A and B are kept only for reference) and the view switch in `m2-09-leads-inbox.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listLeads` `GET /api/v1/admin/leads` | One call per status in the filter: one `status`, the board's filters and sort, `pageSize` 20, `page` | 200 `LeadListResponseDto` (`data`, `meta.total`); 400, 401, 403 |
| `updateLead` `PATCH /api/v1/admin/leads/{id}` | `status` only | 200 `LeadDetailResponseDto`; 400 with the field message, 401, 403, 404 |

## Data and transaction behavior

- The URL keeps every M2-05 value plus `view`; the board ignores `page` and `pageSize`.
- Query keys: `['admin', 'leads', 'list', <query>]`, one per status, so table and board share the cache and switching status is instant.
- A move refetches the lead's old and new statuses, the table, the detail and the dashboard. No optimistic move.
- The menu and dragging are off for a row while its move runs (no double send). Totals come from the API, never counted on the web.

## Authorization behavior

| Role | Board | Move to |
| --- | --- | --- |
| Super admin, admin | all leads; assignee on cards | yes |
| Sales | only their own leads (API M2-10) | yes, their own leads |
| Operations, accounts | no, `/403` as M2-05 | no |

Hiding a control is not security: the API scopes and checks every request.

## Error behavior

- 400 or other failure on a move: as AC-9. 404 on a move: toast "This lead is no longer in your list" and its list refetches.
- 401: sent to `/login?next=` with the board URL, as M2-05.

## Observability behavior

No new logging. No lead names, phones or search text in logs or the console; no console errors.

## Assumptions

- The board shows from 1024 px; below it there is no switch and the M2-05 cards show, even with `view=board` in the URL.
- Each status asks for 20 leads; the API allows 50 at most. The chosen status and lead are not kept in the URL (a reload starts at the first status).
- An admin moving an unassigned lead past New gets the API's refusal (AC-9), not an automatic "Me" as on the detail page.

## Decisions (owner, December 6th, 2026)

- Q1 A: mockups first (`M4-09`, done). Q3 A: the statuses follow the status filter. Q4 A: "Show 20 more". Q5 C (`M4-09`): split view.
- Q2 A (changed from B): "Move to" and dragging in this slice; web `M8-11-leads-board-drag` is folded in.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Component | switch pressed state; `view=board` written and read back; hidden below 1024 px |
| AC-2 | Hook (MSW), component | one request per status; statuses in order per filter; first chosen; chosen leaves the filter |
| AC-3 | Component (MSW) | API total and share per status; list header |
| AC-4 | Component | row facts; assignee for admins only |
| AC-5 | Component (MSW) | search, chip and sort sent to every column; no page controls |
| AC-6 | Component (MSW) | "Show 20 more" asks page 2; gone when all show |
| AC-7 | Component | click and Enter show the preview; below 1280 px they open the lead; "Open lead" |
| AC-8 | Component (MSW) | status-only request; busy; card in new column; toast; menu off while busy |
| AC-9 | Component (MSW) | 400 message in toast; 500 toast; card stays |
| AC-10 | Component (MSW) | skeletons; empty list; no match; one failed list with "Try again" |
| AC-11 | Hook, component (MSW) | the drop handler sends status only; own status, outside and Escape send nothing; row waits busy, stays on 400; checked by hand with a mouse and touch |
| AC-12 | Component | segmented status views pressed state; the M2-05 filter and sort tests still pass |
| AC-1, AC-8 | Maestro | switch to Board, move a lead to In discussion |

Red (December 7th, 2026): the new tests failed before the code: `lead-inbox.test.ts` (no `view`, `boardStatuses`, `boardColumnQuery`), `use-lead-board.test.ts` and `LeadBoard.test.tsx` (modules missing), `SegmentedControl.test.tsx` (module missing), the `LeadsInbox` board tests (no View switch).
Green (December 7th, 2026): `lead-inbox.test.ts` 18, `use-lead-board.test.ts` 7, `LeadBoard.test.tsx` 15, `SegmentedControl.test.tsx` 3, `LeadsInbox.test.tsx` 26 (the M2-05 tests unchanged). Full run with M4-02: 263 files, 1676 tests; lint, typecheck and format check clean. Maestro step added to `ad01_leads_inbox.yaml` (runs against the test API at the milestone end).
