# M3-02b Vendor links and bank accounts

Status: implemented
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: API M3-01b-vendor-bank-accounts, API M3-03-hotels-room-types-and-rates, API M3-04-vehicles-and-rates; web M3-02-vendors-panel (Q1 A), M3-08-m3-mockups (Q8 B)

## Goal

On the vendor page, staff link the vendor's hotels and vehicles, and keep the bank accounts and wallets we pay it in, as the approved mockup `m3-02` shows.

## Non-goals

- Picking the vendor from the hotel or vehicle form: M3-04 and M3-05.
- Paying a vendor or choosing an account on a trip: M6.
- Hotels and vehicles that are archived: not shown, not linkable.

## Acceptance criteria

- AC-1 Given a vendor with the Hotel type, when an editor opens "Link a hotel", then a searchable list shows active hotels by name and destination; a hotel linked elsewhere also shows "now Hunza Apricot Guest House".
- AC-2 Given a hotel with no vendor, when the editor picks it and presses "Link hotel", then the button shows "Linking", the toast "Hotel linked" / "Attabad Lakeside Huts now belongs to this vendor." appears and the hotel joins the list.
- AC-3 Given a hotel linked to another vendor, then the dialog warns "Attabad Lakeside Huts is linked to Hunza Apricot Guest House. Linking moves it to this vendor." and the button reads "Move and link".
- AC-4 Given a linked hotel, when the editor presses "Unlink", then the toast "Hotel unlinked" / "Karim Hotel Skardu has no vendor now." appears and the hotel leaves the list.
- AC-5 Given a vendor with the Transport type, then "Link a vehicle" works the same as AC-1 to AC-4 for vehicles. Without the type, the card says "Add the Transport type in Details to link this vendor's vehicles here".
- AC-6 Given the Bank accounts and wallets card, then it shows "Meezan Bank (default) · 2 accounts"; each row shows bank or wallet, title, number (with Copy), branch and notes; the first row has the "Default" badge.
- AC-7 Given "Edit" on the card (super admin, accounts), then a dialog lists the accounts with Add (up to 10, "2 of 10"), edit in a small row dialog, move up and down, and remove; "Save accounts" sends the whole list once.
- AC-8 Given the account row dialog, then bank or wallet, account title and account number are required; spaces and dashes are removed; the number takes 6 to 34 letters or digits; the same number twice shows "This account number is already in the list".
- AC-9 Given a save, then the footer states and "Saving" work as M3-02 AC-10, the toast is "Bank accounts saved" / "The first one is the default." and the card shows the new list.
- AC-10 Given operations, then the card is read only with "Read only. The super admin and accounts change these."; admin and sales never see the card or its link in At a glance.

## Affected modules

- `src/app/admin/vendors/[id]/_components/`: the links card and its dialogs, and the bank accounts card and its dialogs.
- `src/hooks/`: vendor links (hotel and vehicle search, link, unlink) and bank accounts (read, save).
- `src/lib/auth/index.ts`: `vendor-bank-accounts` (super admin, operations, accounts) and `vendor-bank-editing` (super admin, accounts) areas.
- Reused: `FormSection`, `AtAGlance`, `ConfirmDialog`, `ComboboxField`, `TextField`, `TextareaField`.
- Mockup: `m3-02-vendor-form.html` (Hotels and vehicles, Bank accounts and wallets).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listAdminHotels` | `q`, `pageSize` 50 | 200 rows with `vendor` |
| `listAdminVehicles` | `q`, `pageSize` 50 | 200 rows with `vendor` |
| `updateHotel` / `updateVehicle` | `{ vendorId }`, or `null` to unlink | 200; 400, 404 |
| `listVendorBankAccounts` | vendor id | 200 list in order; 403, 404 |
| `replaceVendorBankAccounts` | `bankAccounts` (up to 10, kept rows carry `id`) | 200 list; 400, 403, 404 |

All also answer 401 and 429.

## Data and transaction behavior

- Link and unlink refresh the vendor page (its `hotels` and `vehicles`) and the hotel or vehicle lists.
- Bank accounts have their own query key; Save replaces it with the answer. The vendor detail is not asked again.
- Rows are edited in memory until "Save accounts" (as the mockup says: "The list is saved with Save accounts").
- Buttons stay disabled while a call runs. No optimistic updates.

## Authorization behavior

| Role | Links | Bank accounts |
| --- | --- | --- |
| Super admin | link and unlink | read and edit |
| Operations | link and unlink | read only |
| Accounts | read | read and edit |
| Admin, sales | read | not shown |

The API is the gatekeeper: a 403 shows its message in the dialog.

## Error behavior

- Search: "No matches"; a failed search shows "We could not reach the server. Please try again in a minute." in the list.
- Link, unlink and save failures keep the dialog open with the API's message; field errors go on their row.
- Bank accounts load error: "We could not load the bank accounts" with "Try again", inside the card only.
- A new vendor (no id yet) shows "Save the details first." in both cards, as the mockup.

## Observability behavior

No analytics events. Account numbers, titles and phones never go to logs. No console errors.

## Assumptions

- Linking is the hotel's or vehicle's `vendorId` (M3-08 saving check); no new API route.
- The hotel and vehicle rows carry the vendor's name, not its code, so the picker shows the name where the mockup shows "TVN-004".
- Motion follows DESIGN.md "Motion" for the dialogs and rows.
- Maestro `11_admin/ad03_vendors.yaml` gains the save accounts steps (tag `full`).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-4 | component (MSW) | `vendors/[id]/_components/VendorLinks.test.tsx` | search, link, move warning, unlink |
| AC-5 | component (MSW) | VendorLinks test | vehicles; no Transport type |
| AC-6 | component (MSW) | `vendors/[id]/_components/BankAccounts.test.tsx` | summary, rows, default, copy |
| AC-7, AC-9 | component (MSW) | BankAccounts test | add, move, remove, one PUT, toast |
| AC-8 | unit + component | `lib/vendor-bank-accounts.test.ts`, BankAccounts test | rules and messages |
| AC-10 | unit + component + page | `lib/auth/index.test.ts`, BankAccounts test, `vendors/[id]/page.test.tsx` | read only, hidden |
| AC-7, AC-9 | E2E | `.maestro/11_admin/ad03_vendors.yaml` | add an account, save the list |

Red (December 5th, 2026): 22 new tests failed for the missing behavior: `lib/vendor-bank-accounts` could not be imported; the role areas had no `vendor-bank-accounts` (TypeError in `canSee`); VendorLinks 8 of 8 (no "Link a hotel" combobox), BankAccounts 11 of 11 and the page's 3 bank tests (no "Bank accounts and wallets" region).
Green: VendorLinks 8, BankAccounts 11, the vendor page tests and the lib tests pass. Full run 206 files, 1281 tests; lint, typecheck, format check and build clean. One full run first had 5 time-outs in untouched files (`QuoteDialog`, `StaffManager`); they pass alone and in the next full run.

## Implementation notes

- The picker fetches up to 50 active hotels or vehicles once and searches them in the list (no `q` per keystroke); the vendor's own are left out.
- Linked hotel and vehicle names link to `/admin/hotels/<id>` and `/admin/transport/<id>`, which M3-04 and M3-05 build.
- The generated client types bank account `branch` and `notes` as objects (the API's OpenAPI lacks `type: string`); one cast in `src/lib/vendor-bank-accounts.ts` covers it until the API fixes its schema (logged in the API's open items).
- The Maestro flow does not link a hotel or vehicle: that needs one on the test API.
- Not done here: the visual check at 375 and 1280 px and an `ad03` run (need the running API).

