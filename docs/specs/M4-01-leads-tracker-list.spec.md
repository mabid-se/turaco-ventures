# M4-01 Leads tracker list and board

Status: draft
Repo: web
Related spec: web M2-05 (the inbox this builds on). API: M2-13 (filters, sort), M2-10 (lead scope), M4-01 (built; no new endpoint needed).
Drafted: December 6th, 2026. Owner's answers the same day (Q1 A, Q2 B then A, Q3 A, Q4 A). Notes: `M4-01-leads-tracker-list-notes.md`.
Waits for: web `M4-09-m4-mockups` round 1 (the board), approved.

## Goal

Staff with lead access can switch `/admin/leads` between the M2-05 table and a board: one column per status, each lead a card. They see where every lead stands and move a lead to another status from the board.

## Non-goals

- The "Add lead" form, editing details and archive (M4-02). Quotations (M4-03 on).
- Any change to the table, its filters or the lead detail page (M2-05).
- Dragging with the keyboard: keyboard and screen-reader users move a lead with "Move to" (WCAG 2.5.7). Board animations beyond DESIGN.md "Motion" (M8-06).
- Changing the order of cards inside a column: the column keeps the chosen sort.
- Any API change.

## Acceptance criteria

AC-1 View switch
Given the inbox from 1024 px wide
When someone presses "Board" or "Table" in the view switch
Then that view shows and its button is pressed; the URL gets `view=board` (no `view` means the table).

AC-2 Columns
Given the board
When it loads
Then it shows one column per status in the status filter, in the status order (Q3 A). Open gives five columns, Finished four, All nine with sideways scroll.

AC-3 Column header
Given a column
When its leads load
Then the header shows the status badge and the API total for that status ("Quoted · 12").

AC-4 Cards
Given a lead in a column
When the card renders
Then it shows the name, lead number, place and persons line, expected dates and received date as the M2-05 cards; admins also see who it is assigned to.

AC-5 Same filters and sort
Given a search, chips, "More filters" or a sort
When someone changes them on the board
Then every column asks the API again with them; page numbers and rows per page are hidden on the board.

AC-6 Long columns
Given a status with more leads than the column shows
When someone reaches the column's end
Then "Show 20 more" adds that status's next 20 leads to the column (Q4 A); it goes once all show.

AC-7 Open a lead
Given a card
When someone clicks it, or presses Enter on its name link
Then the lead opens at `/admin/leads/<id>`.

AC-8 Move a lead
Given a card the person may change
When they pick another status from its "Move to" menu (Q2 B)
Then one `updateLead` request sends only the status; the card shows busy, then sits in its new column with the "Lead updated" toast.

AC-9 Move refused
Given the API refuses the move (400, for example an unassigned lead past New), or it fails
When the answer arrives
Then the card stays in its column and a toast shows the API's message, or "We could not move the lead. Try again."

AC-10 Board states
Given the board is loading, empty, has no match or a column fails
When it renders
Then each column shows skeleton cards, "No leads" or its own "Try again"; a board with no leads at all shows the M2-05 empty states.

AC-11 Drag a lead (Q2 A)
Given a card the person may change, with a mouse or touch
When they drag it onto another status (a column, lane or status list, as the chosen board design shows) and let go
Then it is the AC-8 move with the AC-9 answers; letting go on its own status, outside the board or pressing Escape sends nothing; a click still opens the lead and a touch drag starts after a short press, so the board still scrolls.

## UI states

| Part | Shows |
| --- | --- |
| View switch | Two buttons, "Table" and "Board", with icons, next to the title line |
| Column | Status badge, total, cards in the current sort, "No leads" when empty |
| Card menu | "Move to", listing the other eight statuses |
| Dragging | The lifted card follows the pointer, its old place dashed, the status under it outlined |
| Phones (below 1024 px) | No switch; the M2-05 cards, even with `view=board` in the URL |

## Affected modules

- `src/app/admin/leads/_components`: the view switch, board, column and card menu; `LeadsInbox` picks the view.
- `src/hooks`: board columns (one list per status) and the status move; `src/lib/lead-inbox.ts` (the `view` value).
- MSW handlers; one Maestro step in `.maestro/11_admin/ad01_leads_inbox.yaml`.
- New package `@dnd-kit/core` for dragging (mouse and touch sensors); approving this spec approves it.
- Mockup: the board round of `M4-09-m4-mockups` (Q1 A; file name set there).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listLeads` `GET /api/v1/admin/leads` | One call per column: one `status`, the board's filters and sort, `pageSize` 20, `page` | 200 `LeadListResponseDto` (`data`, `meta.total`); 400, 401, 403 |
| `updateLead` `PATCH /api/v1/admin/leads/{id}` | `status` only | 200 `LeadDetailResponseDto`; 400 with the field message, 401, 403, 404 |

## Data and transaction behavior

- The URL keeps every M2-05 value plus `view`; the board ignores `page` and `pageSize`.
- Query keys: `['admin', 'leads', 'list', <query>]`, one per column, so table and board share the cache.
- A move refetches the lead's old and new columns, the table, the detail and the dashboard. No optimistic move.
- The menu and dragging are off for a card while its move runs (no double send). Totals come from the API, never counted on the web.
- A dropped card waits, busy, in the status it was dropped on; a refusal or failure puts it back.

## Authorization behavior

| Role | Board | Move to |
| --- | --- | --- |
| Super admin, admin | all leads; assignee on cards | yes |
| Sales | only their own leads (API M2-10) | yes, their own leads |
| Operations, accounts | no, `/403` as M2-05 | no |

Hiding a control is not security: the API scopes and checks every request.

## Error behavior

- Loading, empty, no match and failure: as AC-10; the page-level texts are the M2-05 ones.
- 400 or other failure on a move: as AC-9. 404 on a move: toast "This lead is no longer in your list" and its column refetches.
- 401: sent to `/login?next=` with the board URL, as M2-05.

## Observability behavior

No new logging. No lead names, phones or search text in logs or the console; no console errors.

## Assumptions

- The board shows from 1024 px; phones and tablets keep the M2-05 cards (as the M3 admin forms, PC first).
- Each column asks for 20 leads; the API allows 50 at most.
- An admin moving an unassigned lead past New gets the API's refusal (AC-9), not an automatic "Me" as on the detail page.

## Decisions (owner, December 6th, 2026)

- Q1 A: a batch 4 mockup slice, `M4-09-m4-mockups`, comes first; its round 1 is the board.
- Q2 B, then A (owner, December 6th, 2026: "let's implement the darg and drop in milestone 4. not later"): the "Move to" menu and dragging; web `M8-11-leads-board-drag` is folded into this slice.
- Q3 A: the columns follow the status filter.
- Q4 A: "Show 20 more" at a column's end.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Component | switch pressed state; `view=board` written and read back; hidden below 1024 px |
| AC-2 | Hook (MSW), component | one request per status; Open, Finished and All columns in order |
| AC-3 | Component (MSW) | badge and API total per column |
| AC-4 | Component | card facts; assignee for admins only |
| AC-5 | Component (MSW) | search, chip and sort sent to every column; no page controls |
| AC-6 | Component (MSW) | "Show 20 more" asks page 2; gone when all show |
| AC-7 | Component | click and Enter open the lead |
| AC-8 | Component (MSW) | status-only request; busy; card in new column; toast; menu off while busy |
| AC-9 | Component (MSW) | 400 message in toast; 500 toast; card stays |
| AC-10 | Component (MSW) | skeletons; empty column; no match; one failed column with "Try again" |
| AC-11 | Hook, component (MSW) | the drop handler sends status only; own status, outside and Escape send nothing; card waits busy, goes back on 400; checked by hand with a mouse and touch |
| AC-1, AC-8 | Maestro | switch to Board, move a lead to In discussion |

Red and green results: after the build.
