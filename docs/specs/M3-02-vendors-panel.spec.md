# M3-02 Vendors panel

Status: implemented
Approved: December 3rd, 2026 (owner asked for implementation with Prompt B)
Repo: web
Related spec: API M3-01-vendors-crud, API M3-09-vendor-code-and-list-filters; web M3-08-m3-mockups (round 1), M2-14 (filter chips), M3-02b (next)
Notes: `docs/specs/M3-02-vendors-panel-notes.md`

## Goal

Staff keep the team's address book of vendors at `/admin/vendors`: find, add, open, edit and archive hotels, transporters, guides and others, as the approved mockups `m3-01` and `m3-02` show. It also builds the admin form page (section summaries, "Edit" in a dialog, At a glance) that M3-03 to M3-06 reuse.

## Non-goals

- Linking and unlinking hotels and vehicles from the vendor page, and the bank accounts and wallets section: `M3-02b-vendor-links-and-bank-accounts` (Q1 A).
- Restoring an archived vendor (the API has no route). Phone and tablet layouts beyond interim layout 2: M8-09 and M8-10.
- The one-box phone field with every country: web M3-09. This slice uses today's `PhoneField`.
- A duplicate-phone warning while typing (API M3-01 allows shared phones).

## Acceptance criteria

- AC-1 Given 42 active and 2 archived vendors, when staff open `/admin/vendors`, then they see "42 vendors", the tabs "Active 42" and "Archived 2", and 20 rows A to Z: name with code (`TVN-001`), types, contact person and phone, city, "Open and edit", and "Archive".
- AC-2 Given the search box, when staff type "tvn7", "Karim" or "0300 1234567", then the list shows the matching vendors (code, name or phone) and the page goes back to 1.
- AC-3 Given the Type chip, when staff pick Hotel and Guide with Include or Exclude, then the list keeps vendors with any of them, or drops them; the chip reads "Type: Hotel +1" or "Type: not Hotel +1".
- AC-4 Given the City chip, then it suggests Skardu, Hunza, Gilgit, Naran, Swat, Murree, Islamabad and Chitral and offers the typed text too ("sk"); the list keeps cities that contain any value (any case), or drops them with Exclude (Q2 A).
- AC-5 Given filters, search, tab and page, then they are kept in the URL, so a reload or a shared link shows the same list; "Clear filters" resets them.
- AC-6 Given the Archived tab, then rows show vendor and code, types, city and "Archived on" as "November 20th, 2026", with the note "Archived vendors are kept for old trips and payments. They cannot be restored yet." and no actions.
- AC-7 Given "Archive" on a row or on the vendor page, then "Archive Karim Prado Skardu?" asks first; "Archive" shows "Archiving", then the toast "Vendor archived" and the vendor leaves the list (the vendor page goes back to the list). A failure keeps the dialog open with the API's message.
- AC-8 Given "Add vendor", then `/admin/vendors/new` shows the Details form only. Name, at least one type and the phone are required, with the inline messages in UI text. On save: toast "Vendor added" / "TVN-043 is ready.", then the new vendor's page opens.
- AC-9 Given a vendor page from 1280 px, then the header shows the code, name and "Added November 15th, 2026 · Changed November 28th, 2026"; At a glance lists the code, types, contact, phone, city and the linked count; the Details card shows its summary with "Edit". Below 1280 px, sections are a list that opens one section full screen (layout 2).
- AC-10 Given "Edit" on Details, then the dialog opens filled in; the footer says "No changes yet" (Save disabled) or "You have unsaved changes"; Save shows "Saving", sends only the changed fields (a cleared optional field as empty), toasts "Details saved" and closes. A failure keeps the dialog with the API's message and any field errors on their fields.
- AC-11 Given the Hotels and vehicles card, then it lists the linked hotels and vehicles by name with counts ("1 hotel · 0 vehicles"), or "No hotels or vehicles linked yet."; the phone shows WhatsApp and Call links.
- AC-12 Given a role that only reads vendors (admin, sales, accounts), then the list and the page show a "Read only" badge and no Add, Edit or Archive; `/admin/vendors/new` sends them to `/403`. An unknown or archived id shows "Vendor not found" with "Back to vendors".

## Affected modules

- New routes: `src/app/admin/vendors/` (list), `new/`, `[id]/`, each with route `_components`.
- New shared admin form page parts (section card with summary and "Edit" dialog, At a glance, layout 2) in `src/app/admin/_components/`, for M3-03 to M3-06.
- `src/hooks/`: the vendor list (URL state, query), the vendor page (detail, save, archive) and the Details form.
- `src/lib/vendors.ts` (list state, texts) and `src/lib/vendor-form.ts` (form rules and bodies).
- `src/lib/auth/index.ts`: a `vendors` area (all staff roles), a `vendor-editing` area (super admin, operations) and the Vendors nav item under Content.
- Reused: `FilterChip`, `SearchBox`, `DataTable`, `ListPages`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `PhoneField`, `TextField`, `TextareaField`. `FilterChip` gains typed values (Q2 A).
- Generated client and schemas, synced from API `main` (M3-09 adds the filter modes).
- Mockups: `m3-01-vendors-list.html`, `m3-02-vendor-form.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listVendors` GET `/admin/vendors` | `page`, `pageSize` 20, `q`, `type[]` + `typeMode`, `city[]` + `cityMode`, `archived` | 200 `data`, `meta`; 400 |
| `getVendor` GET `/admin/vendors/{id}` | | 200 detail with `hotels`, `vehicles`; 404 |
| `createVendor` POST `/admin/vendors` | name, types, phone pair, optional fields | 201 detail; 400 |
| `updateVendor` PATCH `/admin/vendors/{id}` | changed fields only; optional ones may be `null` | 200 detail; 400, 404 |
| `archiveVendor` DELETE `/admin/vendors/{id}` | | 200 detail with `archivedAt`; 404 |

All also answer 401, 403 and 429.

## Data and transaction behavior

- The list query key holds every URL filter; the Active and Archived counts come from two small `pageSize: 1` calls, as the staff page.
- Create, save and archive refresh the vendor list; save and archive also update the vendor detail from the answer.
- Buttons show "Adding", "Saving" or "Archiving" and stay disabled until the answer (no double submit). No optimistic updates.

## Authorization behavior

| Role | Sees | Can change |
| --- | --- | --- |
| Super admin, operations | list and page | add, edit, archive |
| Admin, sales, accounts | list and page, "Read only" | nothing (AC-12) |

Customers and signed-out people never reach `/admin` (M2-03). Hiding buttons is not security: a 403 from the API shows its message.

## Error behavior

- List: loading rows, "No vendors yet" (with "Add vendor" for editors), "No vendors match" with Clear filters, and "We could not load the vendors" with "Try again".
- Vendor page: "We could not load this vendor" with "Try again"; 404 as AC-12.
- Network failure anywhere: "We could not reach the server. Please try again in a minute." 401 goes to sign in, as other admin pages do.

## Observability behavior

No analytics events. No names, phones, addresses or notes in logs. No console errors.

## UI text

| Where | Text |
| --- | --- |
| List intro | "42 vendors · the hotels, transporters, guides and others we work with. Vendors never sign in." |
| Search | placeholder "Name, code or phone" |
| Archive confirm | "It leaves the vendor list." / "Karim Prado Skardu (TVN-003) can no longer be picked for a hotel or vehicle. Its linked hotels and vehicles keep the link, and its bank accounts are kept. Archived vendors cannot be restored yet." / "Keep vendor", "Archive" |
| Inline errors | "Enter the vendor's name", "Pick at least one type", "Enter a phone number, for example 300 1234567", "Give both the code and the number, or neither." |
| Add vendor hint | "Save the details first. The vendor gets its code (such as TVN-043) and the other sections open." |

## Assumptions

- Motion follows DESIGN.md "Motion" (dialogs, sheets, chips, rows) in this slice.
- The Maestro flow `ad03_vendors` (add, edit, archive as super admin) and the visual check at 375 and 1280 px come with this slice.

## Decisions (owner, December 3rd, 2026)

- Q1 A: this slice builds Details and lists the links; `M3-02b-vendor-links-and-bank-accounts` adds "Link a hotel", "Link a vehicle" and the bank accounts section.
- Q2 A: the City chip suggests the mockup's 8 common cities and offers the typed text too, as AC-4.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | component (MSW) | `vendors/_components/VendorsManager.test.tsx` | count, tabs, rows A to Z with code; pages |
| AC-2 | component (MSW) | VendorsManager test | `q` sent, page back to 1 |
| AC-3, AC-4 | component + unit | VendorsManager test, `shared/FilterChip.test.tsx` | type and city values with modes; "Add \"sk\"" |
| AC-5 | unit + page | `lib/vendors.test.ts`, `vendors/page.test.tsx`, VendorsManager test | URL in, URL out, clear |
| AC-6 | component (MSW) | VendorsManager test | archived rows, date and note |
| AC-7 | component (MSW) | VendorsManager and `[id]/_components/VendorDetail.test.tsx` | confirm, toast, list again; failure kept; page goes back |
| AC-8 | component (MSW) + page | `new/_components/NewVendor.test.tsx`, `lib/vendor-form.test.ts`, `new/page.test.tsx` | required messages; one create; goes to the page |
| AC-9 | component | VendorDetail test, `admin/_components/FormPage/*.test.tsx` | header, At a glance, Details summary, layout 2 |
| AC-10 | component (MSW) + unit | VendorDetail test, `lib/vendor-form.test.ts` | footer states, changed fields only, errors |
| AC-11 | component | VendorDetail test | linked lists, counts, none; WhatsApp and Call |
| AC-12 | unit + page + component | `lib/auth/index.test.ts`, the three page tests, VendorsManager and VendorDetail tests | read only, no actions, `/403`, not found |
| AC-1, AC-7, AC-8, AC-10 | E2E | `.maestro/11_admin/ad03_vendors.yaml` | add, edit, archive (tag `full`, test API) |

Red (December 3rd, 2026), against empty stubs: role areas 3 failed (no `vendors` area or menu item); `lib/vendors` 13 of 13 failed; VendorsManager 14 of 14 (nothing rendered); FilterChip 1 (no "Add"); NewVendor, VendorDetail and the new and `[id]` page tests 28 failed. The list page and its test, and the two FormPage test files, were written after their code.
Green: full run 203 files, 1250 tests passed; lint, typecheck, format check and build clean. Two tests changed on purpose: the admin menu now lists Vendors for every staff role (`lib/auth/index.test.ts`, `AdminShell/index.test.tsx`).

## Implementation notes

- The client was regenerated from the API's `main` (M3-09 filter modes; the M4 quotation routes came along).
- `src/lib/vendors.ts` was split: the form rules live in `src/lib/vendor-form.ts` (200-line limit).
- Archive drops the vendor's page from the cache instead of asking again, so the page does not flash "Vendor not found".
- Deviations from the mockup: "Archive vendor" is an outline button, not a "⋯" menu; the Hotels and vehicles line says "Linked on the hotel or vehicle page" until M3-02b; "Give both the code and the number, or neither." is the second phone's hint.
- Not done here: the visual check at 375 and 1280 px and a run of `ad03_vendors` need the running API and a signed-in super admin.
