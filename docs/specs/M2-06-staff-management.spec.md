# M2-06 Staff management

Status: implemented
Repo: web
Related spec: M2-03 (guard, menu), M2-05 (`FilterChip`, `DataTable`). API: M2-03 (staff and invites), M2-10 (admin role, leads unassigned on a role change), M2-14 (multi-value staff filters, `image`), all built.
Drafted: November 29th, 2026. Notes: `M2-06-staff-management-notes.md`.
Approved: November 29th, 2026 (owner)
Implemented: November 29th, 2026. Still open: the Maestro run and the 375 and 1280 px visual check (both need the test API and a seeded super admin).

## Goal

The super admin gets `/admin/staff`: the staff list with search and include or exclude filters, outstanding invites, and invite, change role, deactivate, reactivate and cancel invite, as the approved mockup `m2-11-staff.html`.

## Non-goals

- Promoting a customer to staff, deleting a staff member, or editing anyone's name, phone or profile fields (M2-07, API M2-14 Q3).
- Showing an invite link again after the dialog closes (the API stores only a hash; invite the same email again instead).
- Search or filters on the Invites tab, sorting, and rows-per-page choices (the API sorts staff by name, invites newest first), and any API change.

## Acceptance criteria

AC-1 Menu and access
Given a super admin, When the admin shell renders, Then the menu and the Ctrl K palette show "Staff".
Admin, sales, operations and accounts get no item, and `/admin/staff` sends them to `/403`.

AC-2 Staff list
Given the API answers with staff, When the Staff tab renders, Then the header and rows show as UI states: a table on desktop, cards on phones.
The signed-in super admin's own row has the "You" badge and no actions menu.

AC-3 Search and filters
Given the Staff tab, When someone searches the box "Name or email" (after a short pause or on Enter) or changes the Role or Status chip,
Then the API is asked again from page 1; chips take several values with Include or Exclude ("Role: Sales +1", "Status: not Deactivated").

AC-4 URL and pages
Given a searched, filtered list on page 2 of the Staff or Invites tab, When someone reloads, shares the link or presses Back,
Then the same tab and list show; unknown values are dropped. Pages show "Showing 21 to 40 of 46"; old rows stay, marked busy.

AC-5 Invites tab
Given outstanding invites, When the Invites tab renders, Then each row shows the email, sent line, role, a Pending or Expired badge, the expiry line and "Cancel invite".

AC-6 Invite form
Given "Invite staff", When the super admin enters an email, picks one of the four roles and presses "Send invite",
Then one request is sent ("Sending", no second send); a bad email is caught before sending; a 409 shows under Email.

AC-7 Invite sent
Given the API created the invite, When the dialog shows the sent panel, Then "Copy link" copies `inviteUrl` and reads "Copied",
"Share on WhatsApp" opens the Q3 A message, and the invites list and counts refresh. "Done" closes it; the link is gone.

AC-8 Change role
Given a staff member's "Change role", When the super admin picks another role and presses "Save role",
Then only `role` is sent, the "Role changed" toast shows and the dialog closes. The leads warning shows as UI states.

AC-9 Deactivate and reactivate
Given an active (or deactivated) staff member, When the super admin confirms "Deactivate" (or "Reactivate"),
Then one request sends `isActive`, the row's status changes and the matching toast shows.

AC-10 Cancel invite
Given an invite's "Cancel invite", When the super admin confirms, Then one request cancels it, the row leaves and the "Invite cancelled" toast shows.

AC-11 States and failures
Given a list is loading, empty, has no match or fails, or a dialog's request fails, When it renders, Then it shows the matching row of Error behavior.

AC-12 Motion
Given the page, When a chip, menu, dialog (a bottom sheet on phones) or toast opens, or loaded rows replace skeletons,
Then it moves as DESIGN.md "Motion", and not at all with reduced motion.

## UI states

| Part | Shows |
| --- | --- |
| Header | "Staff", "8 people on the team · 2 invites waiting" (Q2 A), "Invite staff"; tabs "Staff 8" and "Invites 3" |
| Staff row | Photo or initials; name, email; phone or "Not added"; role; dot with Active or Deactivated; "Joined on" date |
| Row menu | "Change role", then "Deactivate" (active) or "Reactivate" (deactivated) |
| Invite row | "Sent November 25th, 2026 by Ayesha Khan" (no "by" when `invitedBy` is null); "Expires December 2nd, 2026" or "Expired November 20th, 2026" |
| Sent panel | "Invite sent to kiran.ali@example.com", "Sales · the link works until December 3rd, 2026.", the link, "This link is shown only once. Share it if the email does not arrive." |
| Leads warning | "Moving someone to Operations or Accounts unassigns their open leads.", when a super admin, admin or sales person is moved there |
| Toasts | "Bilal Ahmed is now Admin."; "Bilal Ahmed deactivated" with "They were signed out everywhere."; "Farhan Qadir reactivated"; "Invite cancelled" with "The link no longer works." |

Role choices and their one-line descriptions, the invite note ("The link works for 7 days…") and the confirm texts are the mockup's, word for word. Invite offers Admin, Sales, Operations and Accounts (Q4 A); Change role adds Super admin.

## Affected modules

- New route `src/app/admin/staff` (page, `_components`: list, invites, the five dialogs).
- `src/hooks`: staff list, invites list and the staff mutations; `src/lib/staff.ts` (role labels and descriptions, URL state).
- `src/lib/auth`: the "Staff" menu item (the `staff` area exists from M2-03).
- Generated client (`npm run generate:type`: today's copy still has `isActive`), MSW handlers, Maestro flow in `.maestro/11_admin`.
- Mockup `m2-11-staff.html` (reference only; its header note still names `isActive`).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listStaff` `GET /api/v1/admin/staff` | `page`, `pageSize` 20 (1 for the Q2 count), `q`, repeated `role` and `status` (`active`, `deactivated`) with `roleMode`, `statusMode` | 200 `StaffListResponseDto` (`image`, `meta.total`); 400, 401, 403 |
| `listStaffInvites` `GET /api/v1/admin/staff/invites` | `page`, `pageSize` 20; `status=pending`, `pageSize` 1 for the Q2 count | 200 `StaffInviteListResponseDto` (`status`, `invitedBy`); 401, 403 |
| `createStaffInvite` `POST /api/v1/admin/staff/invites` | `email`, `role` | 201 with `inviteUrl`, `expiresAt`; 400, 409 |
| `updateStaff` `PATCH /api/v1/admin/staff/{id}` | `role` or `isActive` | 200 the staff row; 400, 404, 409 |
| `cancelStaffInvite` `DELETE /api/v1/admin/staff/invites/{id}` | `id` | 204; 404, 409 |

## Data and transaction behavior

- URL: `tab` (`invites`; none means Staff), `q`, `role`, `roleMode`, `status`, `statusMode`, `page`. Changing tab or filter resets `page`.
- Query keys: `['admin', 'staff', 'list', <state>]` and `['admin', 'staff', 'invites', <state>]`. Counts come from `meta.total`; the header counts ignore the filters (Q2 A).
- Dialog buttons are off while their request runs (no double submit); no optimistic updates.
- After any change, refetch both lists. After a role change or deactivate, also refetch staff options, leads and the dashboard (the API may unassign leads).

## Authorization behavior

| Role | Page and menu item | Actions |
| --- | --- | --- |
| Super admin | yes | all; none on their own row |
| Admin, sales, operations, accounts | no, `/403` | none |

Hiding a control is not security: the API allows these routes to the super admin only.

## Error behavior

| Case | What the person sees |
| --- | --- |
| Loading | Row or card skeletons, marked busy |
| Only the super admin | "Only you so far" and "Invite your team to share the work." |
| No match | "Nobody matches these filters", "Try another name or email, or clear the filters." |
| No invites | "No invites waiting" and "Invite someone with "Invite staff". Accepted and cancelled invites leave this list." |
| A list fails (network, 5xx, 403) | "We could not load this list", "Check your connection and try again." and "Try again" |
| 409 or 404 in a dialog | The API's message in the dialog ("There must be at least one active super admin"); it stays open; a 404 refetches the lists |
| Dialog fails otherwise | The mockup's line ("We could not send the invite. Check your connection and try again."); the form keeps its values |
| 401 | Sent to `/login?next=` with this page and its URL state |

## Observability behavior

No new logging. No names, emails, phones or invite links in logs or the console; no console errors.

## Assumptions

- "Share on WhatsApp" uses `https://wa.me/?text=` with no number, so the super admin picks the chat.

## Decisions (owner, November 29th, 2026)

- Q1 A: the search box says "Name or email", the API's `q` today. Phone search is a must: API `M2-15-staff-search-by-phone`, then the box says "Name, email or phone".
- Q2 A: the header always counts the whole team and the pending invites, whatever the filters.
- Q3 A: WhatsApp text "Join Turaco Ventures as Sales. Set up your account here: <link> (works until December 3rd, 2026)".
- Q4 A: invite offers four roles as the mockup; someone becomes super admin later with "Change role".

## Implementation notes

- Types generated from the API's committed `openapi.json` (it also brings M2-14 `/me` fields and M3-07 uploads); test fixtures gained those fields and `image: null` on person references.
- Reused and widened shared parts: `SearchBox`, `ListPages` (moved out of the leads inbox), `ClearFilters` (now in `FilterChip`), `toSearchParams` (`lib/utils`); `ConfirmDialog` gained a cancel label, a body and an error line; `DataTable` a hidden header; `ChoiceField` a `list` layout.
- Photos use `next/image` with `unoptimized`: Google and Facebook hosts are not in `IMAGE_HOSTS`.
- "Save role" is off until another role is picked. The lead sentences in deactivate and reactivate show only for roles that hold leads.
- The Invites tab badge counts pending and expired invites (the list's total); the header counts pending only (Q2 A).

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Unit, page | "Staff" for super admin only; admin and sales sent to `/403` |
| AC-2 | Component (MSW) | header, columns, photo or initials, "Not added", own row "You" with no menu; cards |
| AC-3 | Component (MSW) | search after a pause and on Enter; chips send several values and the mode; page back to 1 |
| AC-4 | Page, component | URL state read back per tab; unknown values dropped; "Showing 21 to 40 of 46"; busy rows |
| AC-5 | Component (MSW) | invite rows, both badges, sent line with and without `invitedBy` |
| AC-6 | Component (MSW) | one request; "Sending"; bad email not sent; 409 under Email |
| AC-7 | Component (MSW) | sent panel; copy reads "Copied"; WhatsApp link text; invites refetched; Done |
| AC-8 | Component (MSW) | only `role` sent; leads warning shown and hidden; toast; queries invalidated; 409 in dialog |
| AC-9 | Component (MSW) | `isActive` false and true sent; status changes; both toasts; 409 in dialog |
| AC-10 | Component (MSW) | DELETE sent; row leaves; toast; 404 refetches |
| AC-11 | Component (MSW) | skeletons; only you; no match; no invites; 500 with "Try again"; dialog failure keeps values; 401 to `/login` |
| AC-12 | Component | motion classes with the reduced-motion fallback on chips, menus, dialogs and toasts |
| AC-1, AC-6, AC-8 | Maestro | super admin opens Staff, invites a sales person, changes a role |

Red (before the code): `src/lib/staff.test.ts` failed to load (`./staff` missing); the menu test `expected [ …(2) ] to deeply equal [ …(3) ]`; `ConfirmDialog` (no "Keep active" button) and `DataTable` (header not `sr-only`); `ClearFilters` (`Element type is invalid … got: undefined`); `ChoiceField` (no radio named "Sales"); `toSearchParams is not a function`; `SearchBox`, `ListPages`, `StaffManager`, the three dialogs and the page (module not found); the dialog wiring test (no dialog "Invite staff").

Green: 184 test files, 1099 tests passing (1032 before this slice). `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm run build` clean. Maestro flow `.maestro/11_admin/ad02_staff.yaml` written, not run (needs the test API).
