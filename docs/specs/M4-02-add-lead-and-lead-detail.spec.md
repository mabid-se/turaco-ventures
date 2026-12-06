# M4-02 Add lead, edit details and archive

Status: implemented
Repo: web
Related spec: API `M4-01-manual-leads-and-filters` (built). Web M2-05 (the lead page), M4-01 (built with this slice; owner, December 7th, 2026: "do both in one go").
Approved: December 7th, 2026 (owner, in chat: "approved")
Drafted: December 7th, 2026. Notes: `M4-02-add-lead-and-lead-detail-notes.md`.

## Goal

Staff add a lead from a call, WhatsApp, a walk-in, Facebook or Instagram, fix a lead's details later, and archive a lead entered by mistake.

## Non-goals

- The notes timeline and history: already on the lead page (M2-05 AC-14). The API's "Lead added" and "Details changed" notes show there with no change.
- Changing status or assignee in Edit details: they stay on the lead page (M2-05).
- The Quotations card and "Create quotation" on the lead page (Q1 A: M4-03, with the builder they open). The "Quick quote" tag (M4-07).
- Restoring an archived lead or listing archived leads (the API has neither).
- Any change to the website quote form; it only shares its request fields with this form.

## Acceptance criteria

AC-1 Add lead button
Given the leads inbox (table, board or phone cards)
When someone with lead access presses "Add lead"
Then `/admin/leads/new` opens.

AC-2 The add-lead form
Given `/admin/leads/new`
When it opens
Then it shows the Customer, Lead and Request cards (UI states); only name, phone, source and request type are marked required; the request type starts on "A trip".

AC-3 Assignee by role
Given the form
When a super admin or admin opens it, Then "Assigned to" shows (searchable, "Unassigned" by default, "Me" first).
When sales open it, Then there is no assignee field, only "Leads you add are assigned to you."

AC-4 Add a lead
Given valid fields
When someone presses "Add lead"
Then one `createLead` request sends the filled fields; the toast "Lead TV 2611.59 added" shows and the new lead's page opens.

AC-5 One lead per form fill
Given the request is running, or the answer was lost
When someone presses "Add lead" again
Then the button is busy and off while it runs; a retry sends the same `submissionKey`, so the API keeps one lead.

AC-6 Field errors
Given a missing name, phone or source, or a 400 that names fields
When someone saves
Then each field shows its error inline, "Please check the marked fields." shows above the form, focus moves to the first error; nothing is sent for missing fields.

AC-7 Edit details opens filled in
Given a lead page
When someone presses "Edit details"
Then `/admin/leads/<id>/edit` opens with the lead's details filled in, under its number, name, source and received date; a website lead's Source shows "Website" and cannot change.

AC-8 Save changes
Given the edit form
When someone presses "Save changes"
Then one `updateLead` request sends only the changed fields (a cleared optional field as empty); the toast "Lead updated" shows and the lead page opens with the new history note. Nothing changed: the lead page opens and nothing is sent (Q2 A).

AC-9 Archive a lead
Given the lead page's "More actions" menu
When someone picks "Archive lead" and confirms in "Archive this lead?"
Then one `archiveLead` request runs ("Archiving"), the leads list opens with the toast "Lead TV 2611.58 archived". "Keep lead", Escape or Close send nothing.

AC-10 Save or archive fails
Given a failure that names no field (500, network)
When the answer arrives
Then saving shows the toast "We could not save the lead" and keeps the form filled in; archiving shows "We could not reach the server. Please try again in a minute." in the dialog, which stays open.

## UI states

| Part | Shows |
| --- | --- |
| Customer | Name, phone (one box with country code), email, city, preferred contact (WhatsApp, Call) |
| Lead | Source (WhatsApp, Call, Walk-in, Facebook, Instagram); "Assigned to" for admins (AC-3); Add lead and Cancel |
| Request | Type (A trip, A hotel, Transport, Something else) with the website quote fields for that type; "What the customer said" |
| Not listed (Q3 A) | Under the trip, hotel and vehicle lists: "Not on the list? Choose "No specific trip" (or "Let us choose"), write it in "What the customer said" and ask an admin, operations or the super admin to add it." |
| Layout | From 1280 px the Lead card and buttons stay on the right while the form scrolls; below, the cards stack |
| Edit page | Loading, "We could not load this lead" with Try again, "We could not find this lead" (as the M2-05 lead page) |

## Affected modules

- New routes `src/app/admin/leads/new` and `src/app/admin/leads/[id]/edit`, with a route-local lead form.
- The website's request fields move to a shared place, so both forms use them; their tests keep passing.
- `src/app/admin/leads/[id]/_components`: "Edit details", the "More actions" menu and the archive dialog. The inbox toolbar gains "Add lead".
- `src/hooks`: create, update and archive lead; MSW handlers; Maestro `.maestro/11_admin/ad08_add_lead.yaml`.
- Mockups (approved December 6th, 2026): `m4-02-lead-form.html` (`?view=edit` is Edit details) and the `m2-10-lead-detail.html` additions.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `createLead` `POST /api/v1/admin/leads` | name, `countryCode` + `phoneNumber`, `source`, `requestType`, `adults` 1 and `children` 0 unless changed, the filled optional fields, `assignedToId` (admins), `submissionKey` | 201 `LeadDetailResponseDto`; 400, 401, 403 |
| `updateLead` `PATCH /api/v1/admin/leads/{id}` | the changed detail fields only | 200 `LeadDetailResponseDto`; 400, 401, 403, 404 |
| `archiveLead` `DELETE /api/v1/admin/leads/{id}` | none | 200 `LeadDetailResponseDto`; 401, 403, 404 |
| `getLead`, `listStaffOptions`, the website quote lists | as today | the edit form, "Assigned to", the published trip, hotel and vehicle lists (Q3 A) |

## Data and transaction behavior

- `submissionKey` is made once when the add form opens and kept for every retry of that fill.
- Create, update and archive refetch the leads lists (table and board), the dashboard counts and, after update, that lead.
- An archived lead is removed from the cache; its page answers 404 afterwards.
- Travel dates are calendar dates (`formatCalendarDate`); nothing is counted or totalled on the web.

## Authorization behavior

| Role | Add lead | Edit details, Archive |
| --- | --- | --- |
| Super admin, admin | yes, may assign | every lead |
| Sales | yes, assigned to themselves | their own leads (the API answers 404 for others) |
| Operations, accounts | no, `/403` as M2-05 | no |

The routes are noindex. Hiding a button is not security: the API checks every request.

## Error behavior

- 400 with field errors: as AC-6; the assignee error "Choose an active sales, admin or super admin user" shows under "Assigned to".
- 403 on save or archive: a toast with the API's message. 404 on edit, save or archive: the "We could not find this lead" page.
- 401: sent to `/login?next=` with the page's URL, as M2-05. Other failures: as AC-10.

## Observability behavior

No new logging. No names, phones, emails or notes in logs or the console; no console errors.

## Assumptions

- Leaving the form with unsaved changes gives no warning (as M2-07 Q2 A). Cancel goes back to the inbox or the lead page.
- The request fields keep the website's rules and messages; only the four AC-2 fields are required for staff (API M4-01 Q1 B).

## Decisions (owner, December 7th, 2026)

- Q1 A: the Quotations card and "Create quotation" come in M4-03. Q2 A: Save with nothing changed sends nothing.
- Q3 A: published trips, hotels and vehicles only, with a hint to ask for a missing one to be added (UI states).
- Admins may add trips, hotels and vehicles too (owner, December 7th, 2026): API `M4-12` and web `M4-10-admins-manage-content`.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Component | "Add lead" on table, board and phone cards opens `/admin/leads/new` |
| AC-2 | Component | three cards; four required marks; "A trip" chosen; the "Not on the list?" hint |
| AC-3 | Component (MSW) | admin sees "Assigned to" with staff options; sales sees the line only |
| AC-4 | Component (MSW) | createLead body; toast with the number; lead page opens |
| AC-5 | Component (MSW) | busy and off while saving; retry sends the same `submissionKey` |
| AC-6 | Component (MSW) | inline errors, alert and focus; no request; 400 field errors mapped |
| AC-7 | Component (MSW) | filled in; header facts; website Source read-only |
| AC-8 | Component (MSW) | only changed fields sent; cleared field sent empty; toast; lead page opens; nothing changed sends nothing |
| AC-9 | Component (MSW) | menu, dialog, Keep lead sends nothing; archive request; list and toast |
| AC-10 | Component (MSW) | save failure toast and values kept; archive failure alert, dialog open |
| AC-4, AC-9 | Maestro | add a lead from a call, edit its city, archive it |

Red (December 7th, 2026): `lead-form.test.ts` (module missing), `ChoiceField.test.tsx` (no required star or error), `NewLead.test.tsx` and `EditLead.test.tsx` (modules missing), five `LeadDetail` tests (no Edit details or More actions), two `LeadsInbox` tests (no Add lead), both page tests (no pages), then one more `lead-form` test (a removed hotel was sent as null).
Green (December 7th, 2026): `lead-form.test.ts` 10, `ChoiceField.test.tsx` 6, `NewLead.test.tsx` 11, `EditLead.test.tsx` 9, `LeadDetail.test.tsx` 26, `LeadsInbox.test.tsx` 26, the two page tests 8. Full run: 263 files, 1676 tests; lint, typecheck and format check clean. Maestro `ad08_add_lead.yaml` written (runs against the test API at the milestone end).
Build notes: the website quote form is unchanged (Non-goals). The staff Request card uses the same shared inputs and the website's lists and labels (`lib/quote-page`), without the website's required marks and rules, instead of moving the website's step components. The archive dialog closes with "Keep lead" or Escape (the shared ConfirmDialog has no X).
