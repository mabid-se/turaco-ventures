# M2-05 Website leads inbox and lead detail

Status: implemented
Repo: web
Related spec: M2-03 (guard, menu), M2-04 (dashboard, `src/lib/leads.ts`), M2-13 (shared searchable dropdown), M2-12 (DESIGN.md motion). API: M2-04, M2-08, M2-10 and `M2-13-leads-inbox-support`, all built.
Drafted: November 26th, 2026. Revised: November 28th, 2026, after mockup round 3 and API M2-13 (Q1 A), and as one spec with the detail (Q2 B). Notes: `M2-05-website-leads-inbox-notes.md`.
Approved: November 28th, 2026 (owner)
Implemented: November 28th, 2026. Still open: the Maestro run and the 375 and 1280 px visual check (both need the test API and a seeded super admin).

## Goal

Staff with lead access get `/admin/leads` (search, include and exclude filters, sorting, pages) and `/admin/leads/[id]` (facts, status, assignee, notes), as the approved mockups `m2-09` and `m2-10`.

## Non-goals

- Adding a lead by hand (M4-01), quotations from a lead (M4), a board view, export, and sorting by status (API M2-13 Q4 A).
- Editing the customer's own details (name, phone, dates); only status, assignee and notes change.
- Any API change. The API decides which leads each person sees and changes.

## Acceptance criteria

AC-1 Menu and access
Given a super admin, admin or sales person
When the admin shell renders
Then the menu and Ctrl K palette show "Leads"; operations and accounts get no item, and both routes send them to `/403`.

AC-2 The list
Given the API answers with leads
When the inbox renders
Then the title line shows the API total ("134 leads from the website and the team"; sales "8 leads assigned to you"); desktop shows the table, phones cards.

AC-3 Open leads first
Given someone opens `/admin/leads` with no status in the URL
When the list loads
Then it asks for the five open statuses and the "Open" tab is pressed. Tabs: Open, New, Finished, All.

AC-4 Search and filters
Given the inbox filters
When someone searches (name, email, phone or lead number, "TV 2611.58" or "2611.58"), or changes a chip, tab or "More filters"
Then the list asks the API again and goes back to page 1; "Clear filters" shows once anything differs and goes back to the Open tab (Q4 A).

AC-5 Include and exclude chips
Given the Status, Assigned to, Source or Request chip
When someone picks several values, or switches the chip to Exclude
Then it reads "Source: Website +1" or "Source: not Facebook", and the API gets every value with the mode. Assigned to: Me, Unassigned, the team A to Z.

AC-6 Sort and pages
Given more than one page of leads
When someone sorts (column header on desktop, sort menu on phones) or picks 10, 20 or 50 rows per page
Then the API gets the sort and page size; "Showing 21 to 40 of 134" and numbered pages show; old rows stay, marked busy, while the next page loads.

AC-7 URL state
Given a searched, filtered and sorted list on page 2
When someone reloads, shares the link or presses Back
Then the same list shows again; unknown or malformed values in the URL are dropped.

AC-8 Links
Given an inbox row or card, or the built dashboard (M2-04)
When someone clicks a row or card, or presses Enter on its name link or card
Then its lead opens; inbox phones are plain text. The dashboard count card opens the inbox on New, its rows their lead, "View all leads" the inbox.

AC-9 Inbox states
Given the list is loading, empty, has no match or fails
When the inbox renders
Then it shows the matching state from Error behavior.

AC-10 Lead facts
Given a lead the person may see
When `/admin/leads/<id>` opens
Then the header, Request and Contact cards show as UI states, empty facts left out; WhatsApp, Call and the email are links here.

AC-11 Update with Save
Given the "Update lead" card (status and assignee, searchable dropdowns)
When someone changes either and presses Save
Then one request sends only the changed fields; nothing is sent before Save, and Save is off with "No changes yet".

AC-12 Assignee by role
Given an admin moves an unassigned lead past New, or a sales person opens their lead
When the card renders
Then the admin gets "Me" picked with the hint in UI states; sales see "Assigned to you" as text and change only the status.

AC-13 Save results
Given Save was pressed
When the API answers
Then success shows the "Lead updated" toast, the new history lines and refreshes the inbox and dashboard; a 400 field error shows under its field; other failures keep the form.

AC-14 Notes and history
Given a lead with history and staff notes
When the notes render
Then they show oldest first: history notes (`kind`) as short lines, staff notes as cards with author and time; search matches the text or the name, with no new request.

AC-15 Add a note
Given the "Add a note" box
When someone types 1 to 2000 characters and presses "Add note"
Then one request is sent (busy "Adding", no second send), the note shows with a "Note added" toast; over 2000 sends nothing; a failure keeps the text.

AC-16 Detail states
Given the lead is loading, missing, not theirs or fails
When the detail renders
Then it shows the matching state from Error behavior.

AC-17 Motion
Given either page
When a chip, dropdown, menu, dialog or toast opens, or loaded content replaces skeletons
Then it moves as DESIGN.md "Motion", and not at all with reduced motion.

## UI states

| Inbox column | Shows |
| --- | --- |
| Received on | Source icon tile; "November 17th, 2026"; "Website (9:42 AM)", Pakistan time |
| Name/Contact | Name; lead number and phone below ("TV 2611.58 · +92 300 4567890") |
| Request and Persons | Place; "Trip · 2 adults, 1 child" below; "Contact form message" with no place |
| Expected Dates | "December 4th, 2026 to December 8th, 2026 · 5 days", "End date not given" or "Not set" |
| Status, Assigned to | Status badge, centred; initials and name, or "Unassigned" (super admin and admin only) |

- Status groups: Open = New, In discussion, Quoted, Postponed, No response; Finished = Confirmed, Not interested, Cancelled, Invalid.
- Sort menu: Newest first (default), Oldest first, Name A to Z, Name Z to A, Expected date soonest, Expected date latest.
- "More filters" dialog: customer's city, destination, received from and to, expected from and to (the M1 `DateField`).
- Detail header: "TV 2611.58", name, source and request badges, "Received November 17th, 2026, 9:42 AM", WhatsApp and Call.
- Request card: type, category badge, expected dates ("Fixed departure" when from a trip departure), "5 days (Fri-Tue)", people, starting from, hotels and transport, message.
- Contact card: phone with "Prefers WhatsApp", email, "Lives in", customer account.
- "Me" hint: "We picked you, because a lead after New needs someone assigned. You can choose someone else."
- Save line: "No changes yet", "1 change: status" or "2 changes: status and assigned to"; toast line "Assigned to you. Status In discussion."

## Affected modules

- New routes `src/app/admin/leads` and `src/app/admin/leads/[id]`, each with its `_components`.
- `src/app/_components/shared`: one filter chip (searchable multi-select with Include and Exclude), reused by M2-06.
- `src/hooks` (lead list, lead detail, update, add note, staff options); `src/lib/leads.ts` (status groups, labels, persons line).
- `src/lib/auth` (the "Leads" menu item); `src/app/admin/_components` (dashboard links, AC-8).
- Generated client (`npm run generate:type`), MSW handlers, one Maestro flow in a new `.maestro/11_admin`.
- Mockups `m2-09-leads-inbox.html` and `m2-10-lead-detail.html` (reference only; `m2-09` still shows "No response" under Finished).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listLeads` `GET /api/v1/admin/leads` | `page`, `pageSize` (10, 20, 50); repeated `status`, `assignee` (`me`, `none`, id), `source`, `requestType`, each with `…Mode`; `sort`, `order`, `q`, `city`, `destination`, the four dates | 200 `LeadListResponseDto` (`leadNumber`, `travelEndDate`, `meta.total`); 400, 401, 403 |
| `getLead` `GET /api/v1/admin/leads/{id}` | `id` | 200 `LeadDetailResponseDto` (`days`, `items`, `account`, `notes` with `kind`); 401, 403, 404 |
| `updateLead` `PATCH /api/v1/admin/leads/{id}` | `UpdateLeadDto`: changed `status` and/or `assignedToId` (`null` unassigns) | 200 detail; 400 field errors, 401, 403, 404 |
| `createLeadNote` `POST /api/v1/admin/leads/{id}/notes` | `CreateLeadNoteDto` `text` | 201 `LeadNoteResponseDto`; 400, 401, 403, 404 |
| `listStaffOptions` `GET /api/v1/admin/staff/options` | none; asked only for super admin and admin | 200 `StaffOptionsResponseDto` (`id`, `name`, `role`); 401, 403 |

## Data and transaction behavior

- The inbox URL holds the list, with the API's names: `q`, the four filters and their `…Mode`, `city`, `destination`, the four dates, `sort`, `order`, `pageSize`, `page`.
- Query keys: `['admin', 'leads', 'list', <state>]`, `['admin', 'leads', 'detail', id]`, `['admin', 'staff', 'options']`.
- Search asks the API after typing stops (about half a second) or on Enter, never on each key.
- Save and "Add note" are off while their request runs (no double submit). After either, the detail is refetched; after Save, the lists and the dashboard too.
- Totals, page counts and days come from the API, never counted on the web. Refresh as M2-04 Q2 A (page open, tab focus, "Try again").

## Authorization behavior

| Role | Both pages | Status | Assignee, Assigned chip and column |
| --- | --- | --- | --- |
| Super admin, admin | yes, all leads | change | change; chip and column shown |
| Sales | yes, only their own leads (API M2-10) | change | "Assigned to you" text; no chip, column or staff options request |
| Operations, accounts | no, `/403` | no | no |

Hiding a control is not security: the API scopes and checks every request.

## Error behavior

| Case | What the person sees |
| --- | --- |
| Loading | Row, card or detail skeletons; marked busy |
| No leads at all | "No leads yet" and "Quote requests from the website appear here."; sales "No leads assigned to you yet" and "When an admin assigns you a lead, it appears here." |
| No match | "No leads match these filters", "Try another name, phone or TV number, or clear the filters." and "Clear filters" |
| Inbox or detail fails (network, 5xx, 400, 403 on the list) | "We could not load the leads" (detail: "this lead"), "Check your connection and try again." and "Try again" |
| Detail 404, or 403 on a lead not theirs | "We could not find this lead", "The link may be incomplete, or the lead is no longer in your list." and "Back to leads" |
| Save 400 with field errors | The API's message under its field ("Assign this lead before moving it to In discussion") |
| Save fails otherwise | "We could not save the changes" and "Your changes are still in the form. Check your connection and press Save again." |
| Note too long, or fails | "Keep the note to 2000 characters or fewer"; "We could not add the note. Your text is still here; try again." |
| No note matches | "No notes match" and "Try other words or another name, or clear the search." |
| Staff options fail | Assigned to keeps Me and Unassigned; the page still works |
| 401 | Sent to `/login?next=` with this page and its URL state |

## Observability behavior

No new logging. No lead names, phones, emails, note text or search text in logs or the console; no console errors.

## Assumptions

- The tabs set the status filter; a tab shows pressed only when the status filter equals its group exactly.
- Inbox days count both ends (December 4th to 8th is 5 days); dates use `formatDateTime` and `formatCalendarDate`, filter days are Pakistan days.
- Leaving the detail with unsaved changes gives no warning (the mockup has none).

## Decisions (owner)

- Q1 A (November 26th, 2026): round 3 approved first; this spec revised after it and API M2-13.
- Q2 B (November 28th, 2026): one spec for the inbox and the detail, so it is longer than the usual 120 lines.
- Q3 settled by API M2-13 (November 28th, 2026): team names come from `listStaffOptions`.
- Q4 A (November 28th, 2026): "Clear filters" goes back to the Open tab.
- "No response" is an open status (API M2-13 Q2 A); history notes are told apart by `kind` (API M2-13 Q3 A).

## Implementation notes

- Types generated from the API's `main` `openapi.json` (the API's working copy holds unmerged M2-14 changes); fixtures gained `leadNumber`, `travelEndDate` and the M3 `departureCities`.
- The All tab writes `?status=all`, because no status in the URL means Open (AC-3).
- Keyboard (AC-8): Enter works on the row's name link and on the card; the row itself is no tab stop, so each lead is one stop.
- New shared `FilterChip` (include or exclude multi-select, reused by M2-06); `DataTable` gained `isRefreshing`, `onRowClick` and centred columns.
- API follow-up: `openapi.json` types `UpdateLeadDto.assignedToId` as an object, not a uuid string; the web casts it with a comment until the API fixes the DTO.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Unit, page | "Leads" for three roles only; operations sent to `/403` from both routes |
| AC-2 | Component (MSW) | total line per role; table columns; card list |
| AC-3 | Hook (MSW) | no status in URL asks for the five open statuses; Open tab pressed |
| AC-4 | Component (MSW) | search after a pause and on Enter; tab and More filters sent; page back to 1; Clear filters to Open |
| AC-5 | Component (MSW) | several values; Exclude mode sent; chip labels "+1" and "not"; Me, Unassigned and the team |
| AC-6 | Component (MSW) | header and menu sort sent; rows per page; "Showing 21 to 40 of 134"; busy while loading |
| AC-7 | Page | URL state read back; unknown values dropped |
| AC-8 | Component | row click, name link and card open the lead; Enter on the name link; phone is plain text; dashboard links |
| AC-9 | Component (MSW) | skeletons; both empty texts; no match; 500 and network with "Try again"; 401 to `/login` |
| AC-10 | Component (MSW) | header, Request and Contact facts; empty facts hidden; contact links |
| AC-11 | Component (MSW) | nothing sent before Save; only changed fields sent; "No changes yet" |
| AC-12 | Component (MSW) | "Me" picked with hint for an unassigned lead past New; sales see text and no assignee dropdown |
| AC-13 | Component (MSW) | toast and history lines; lists invalidated; 400 field error; 500 keeps the form |
| AC-14 | Component | history lines and staff cards, oldest first; search by text and by name; no match |
| AC-15 | Component (MSW) | one request; busy; toast; over 2000 sends nothing; failure keeps the text |
| AC-16 | Component (MSW) | skeleton; 404 and 403 not found; 500 with "Try again" |
| AC-17 | Component | motion classes with the reduced-motion fallback on chips, More filters dialog, toast and content swap |
| AC-1, AC-4, AC-11 | Maestro | super admin opens Leads, filters New, opens a lead, changes its status |

Red (before the code): every new test file failed for the missing behaviour: the lib files (`TypeError: leadPlace is not a function`, `formatCalendarWeekdayShort is not a function`, `lead-inbox` not found; 25 tests), the menu (`expected [Dashboard] to deeply equal [Dashboard, Leads]`), `DataTable` (`aria-busy` missing, `onRowClick` not called), the hooks, `FilterChip`, both page tests and `LeadDetail` (module not found), and the dashboard links (`Unable to find role="link"`). Exception: `LeadsInbox.test.tsx` was written before its code but not run red in between. Added on November 29th, 2026 for gaps: the More filters motion test (seen red with `motion-reduce:animate-none` taken out) and the Enter-on-name-link test (behaviour already built).

Green: 176 test files, 1032 tests passing (937 before this slice). `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm run build` clean. Maestro flow `.maestro/11_admin/ad01_leads_inbox.yaml` written, not run (needs the test API).
