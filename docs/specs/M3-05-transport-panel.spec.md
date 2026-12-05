# M3-05 Transport panel

Status: approved
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: API M3-04-vehicles-and-rates, API M3-09-vendor-code-and-list-filters; web M3-08-m3-mockups (round 3, PC), M3-03-destinations-panel (content list, editor), M3-04-hotels-panel (rate dialog)

## Goal

Staff manage the vehicles we hire at `/admin/transport`: list, add, edit details and photos, day rates, publish and archive, as the approved mockups `m3-07` and `m3-05` show. These rates are the ones M4 quotations use.

## Non-goals

- Quoting with the rates: M4. Assigning a vehicle to a trip run: M6.
- Restoring an archived vehicle or rate (no API route). Phone and tablet layouts beyond layout 2: M8-09, M8-10.

## Acceptance criteria

- AC-1 Given 6 active vehicles, when staff open `/admin/transport`, then the shared content list shows "6 vehicles", Active and Archived tabs, and rows: name, type ("Van (Hiace)"), passenger seats, vendor name or "None" (the API's row has no code), Published or Draft, Price shown or Price hidden, and the actions.
- AC-2 Given search, the Type chip (Car, Van (Hiace), 4x4 jeep, Coaster, Bus) and the Status chip, each with Include or Exclude, then the list follows them and keeps them in the URL.
- AC-3 Given "Add vehicle", then `/admin/transport/new` shows Details only; on save the toast "Vehicle added" / "Add photos and a day rate, then publish it." appears and the vehicle page opens.
- AC-4 Given the Details dialog, then it holds name, type, passenger seats, description (the M3-03 text editor), features (up to 20), vendor (optional, active Transport vendors), Published and Price shown; Save sends only the changed fields and toasts "Details saved".
- AC-5 Given "Edit photos", then the M3-01 photo editor saves the vehicle's photos ("Photos saved").
- AC-6 Given the Day rates card, then each rate shows "PKR 18,000 a day", "Always" or its dates, the season label and, for the super admin, the cost price; with none it says the vehicle is not quoted or shown until it has a rate.
- AC-7 Given "Add day rate" or a rate's Edit, then the rate dialog from M3-04 asks price per day, optional valid from and to, season label and (super admin only) cost price; save toasts "Rate saved"; Archive asks first and toasts "Rate archived".
- AC-8 Given the vehicle page, then the header, At a glance (status, cover, type, seats, vendor, lowest day rate, changed by) and the "Ready for the website" checks show as the mockup.
- AC-9 Given archive, read-only roles, `/new` for them and an unknown id, then they behave as M3-03 AC-12 with the vehicle's texts ("Archive Toyota Prado?", "Vehicle archived", "Vehicle not found").

## Affected modules

- New routes: `src/app/admin/transport/` (list), `new/`, `[id]/`, with route `_components`.
- `src/hooks/`: vehicle list and vehicle page (detail, rates); `src/lib/vehicles.ts` (list state, texts, form rules).
- `src/lib/auth/index.ts`: Transport in the menu under Content.
- The rate dialog from M3-04 moves to `src/app/admin/_components/` so hotels and vehicles share it.
- Reused: the content list, the text editor, `PhotoEditor`, `FormSection`, `AtAGlance`, `ConfirmDialog`, `MoneyText`.
- Mockups: `m3-07-content-list.html` (Transport), `m3-05-vehicle-form.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listAdminVehicles` | `page`, `pageSize` 20, `q`, `type[]` + mode, `status[]` + mode, `archived` | 200 `data`, `meta` |
| `getAdminVehicle` | id | 200 detail with images and rates; 404 |
| `createVehicle` / `updateVehicle` | Details fields; `vendorId` may be `null` | 201 / 200; 400 |
| `replaceVehicleImages` | the whole list | 200; 400 |
| `createVehicleRate` / `updateVehicleRate` / `archiveVehicleRate` | price per day, dates, label, `costPrice` (super admin only) | 201 / 200; 409 dates clash |
| `listVendors` | options for the vendor picker | 200 |

All also answer 401, 403, 404 and 429.

## Data and transaction behavior

- Rates save one at a time; each answer refreshes the vehicle detail. Details and photos as M3-03.
- Money shows through `formatPKR`; `costPrice` is never sent by other roles.

## Authorization behavior

Super admin and operations change vehicles and rates; admin, sales and accounts read. Only the super admin sees and sends the cost price (decision 30). The API decides every call.

## Error behavior

- List and page states as M3-03, with "No vehicles yet" ("Add the cars, vans, jeeps, coasters and buses we hire, each with a day rate."), "No vehicles match", "We could not load the vehicles".
- 409 rate: the M3-04 rate message. Other failures keep the dialog open with the API's message.

## Observability behavior

No analytics events. Cost prices never go to logs. No console errors.

## Assumptions

- Motion follows DESIGN.md "Motion". Maestro `11_admin/ad06_transport.yaml` (add vehicle and day rate; tag `full`).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | component (MSW) + unit | `transport/_components/VehiclesManager.test.tsx`, `lib/vehicles.test.ts` | rows, filters, URL |
| AC-3, AC-4 | component (MSW) + hook + unit | `new/_components/NewVehicle.test.tsx`, `[id]/_components/VehicleDetail.test.tsx`, `hooks/use-vehicle-form.test.ts`, `lib/vehicles.test.ts` | add, changed fields, vendor picker, rules |
| AC-5 | component (MSW) | VehicleDetail test | photo editor opens |
| AC-6, AC-7 | component (MSW) + unit | `[id]/_components/DayRates.test.tsx`, `admin/_components/RateDialog.test.tsx`, `lib/rates.test.ts` | rates, cost price, archive, 409 |
| AC-8, AC-9 | component + page | VehicleDetail test, page tests | glance, archive, read only, 403, 404 |
| AC-3, AC-7 | E2E | `.maestro/11_admin/ad06_transport.yaml` | vehicle and rate |

Red then green (December 5th, 2026): each new test file first failed on its missing module, `vehicles.test.ts` on the
missing helpers, and the menu tests on the missing Transport item; then all passed. `use-vehicle-form.test.ts` was
added after the hook, because jsdom cannot type into the empty text editor (see the notes). Final run: 242 test
files, 1496 tests; lint, typecheck, format check and build clean.

## Implementation notes (December 5th, 2026)

- The rate dialog moved to `src/app/admin/_components/RateDialog.tsx` with its form hook `hooks/use-rate-form.ts` and
  rules in `lib/rates.ts` (`rateValidity`, `rateLine` and `RATE_CLASH` moved there from the hotel files). The form
  calls the price `price`; each page maps it to `pricePerNight` or `pricePerDay`. Hotel tests unchanged apart from
  the moved rate rule tests.
- The Details form rules live in `src/lib/vehicles.ts` with the list and texts (as the spec's Affected modules say).
- The Day rates card is a list of rows (as the hotel rates), not the mockup's PC table; the same facts show.
- The add page's component test cannot type the description (an empty MDXEditor takes no keys in jsdom, as M3-03
  found); `use-vehicle-form.test.ts` sends a whole vehicle, and `ad06` adds one in a browser.
- The list rows show the vendor's name (the API's row has no code); the page shows name and code.
- Not shown, because the API's vehicle detail has no such field: "changed by" in At a glance (only the date).
- "View on website" opens the public `/transport` page.
- Not done here: the visual check at 375 and 1280 px and an `ad06` run (need the running API).
