# M3-04 Hotels panel

Status: implemented
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: API M3-03-hotels-room-types-and-rates, API M3-09-vendor-code-and-list-filters; web M3-08-m3-mockups (round 2, Q12 C), M3-03-destinations-panel (content list, editor)

## Goal

Staff manage hotels at `/admin/hotels`: list, add, edit details and photos, room types with their nightly rates, publish and archive, as the approved mockups `m3-07` and `m3-04` show. These rates are the ones M4 quotations use.

## Non-goals

- Quoting with the rates: M4. Seasonal rate logic beyond saving the dates and label.
- Restoring an archived hotel, room type or rate (no API route). Phone and tablet layouts beyond layout 2: M8-09, M8-10.

## Acceptance criteria

- AC-1 Given 9 active hotels, when staff open `/admin/hotels`, then the shared content list (M3-03) shows "9 hotels", Active and Archived tabs, and rows: name, destination, stars ("No rating"), vendor name or "None" (the API's row has no code), Published or Draft, Price shown or Price hidden, and the actions.
- AC-2 Given search, the Destination chip (the active destinations) and the Status chip (Published, Draft, Price shown, Price hidden), each with Include or Exclude, then the list follows them and keeps them in the URL.
- AC-3 Given "Add hotel", then `/admin/hotels/new` shows Details only; on save the toast "Hotel added" / "Add photos and a room type with a rate, then publish it." appears and the hotel page opens.
- AC-4 Given the Details dialog, then it holds name, destination, address, star rating (optional, 1 to 5), amenities (up to 30), vendor (optional, active Hotel vendors), Published and Price shown; Save sends only the changed fields and toasts "Details saved".
- AC-5 Given "Edit photos", then the M3-01 photo editor saves the hotel's photos ("Photos saved").
- AC-6 Given the Room types and rates card (design C), then each room type is a row "Deluxe double · Up to 2 guests · from PKR 9,500 a night · 2 rates" that opens to its rates: price, "Always" or the dates, season label and, for the super admin, the cost price.
- AC-7 Given "Add room type" or "Rename or change guests", then a dialog asks name and guests per room; save toasts "Room type added" / "Add a nightly rate for it." or "Room type saved". A room type with no rate shows "No rate yet. Quotations and the website use a room type only once it has a rate.".
- AC-8 Given "Add rate" or a rate's Edit, then a dialog asks price per night, optional valid from and to (collapsed), season label and, for the super admin only, cost price; save toasts "Rate saved" / "Deluxe double: PKR 13,000 a night from June 1st, 2026 to August 31st, 2026.".
- AC-9 Given "Archive room type" or a rate's Archive, then a confirm asks first; the toasts are "Room type archived" and "Rate archived", and the row leaves the card.
- AC-10 Given the hotel page, then the header, At a glance (status, cover, destination, stars, vendor, room types and lowest rate, changed by) and the "Ready for the website" checks show as the mockup.
- AC-11 Given archive, read-only roles, `/new` for them and an unknown id, then they behave as M3-03 AC-12 with the hotel's texts ("Archive Karim Hotel Skardu?", "Hotel archived", "Hotel not found").

## Affected modules

- New routes: `src/app/admin/hotels/` (list), `new/`, `[id]/`, with route `_components` (Details, room types, rate dialogs).
- `src/hooks/`: hotel list and hotel page (detail, room types, rates); `src/lib/hotels.ts` (list state, texts, form rules).
- `src/lib/auth/index.ts`: Hotels in the menu under Content (the `content` areas from M3-03).
- Reused: the content list (M3-03), `PhotoEditor`, `FormSection`, `AtAGlance`, `ConfirmDialog`, `MoneyText`, `ComboboxField`.
- Mockups: `m3-07-content-list.html` (Hotels), `m3-04-hotel-form.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listAdminHotels` | `page`, `pageSize` 20, `q`, `destinationId[]` + mode, `status[]` + mode, `archived` | 200 `data`, `meta` |
| `getAdminHotel` | id | 200 detail with images, room types, rates; 404 |
| `createHotel` / `updateHotel` | Details fields; `vendorId`, `starRating` may be `null` | 201 / 200; 400 |
| `replaceHotelImages` | the whole list | 200; 400 |
| `createHotelRoomType` / `updateHotelRoomType` / `archiveHotelRoomType` | name, capacity | 201 / 200; 409 same name |
| `createHotelRate` / `updateHotelRate` / `archiveHotelRate` | price, dates, label, `costPrice` (super admin only) | 201 / 200; 409 dates clash |
| `listAdminDestinations`, `listVendors` | options for the pickers | 200 |

All also answer 401, 403, 404 and 429.

## Data and transaction behavior

- Room types and rates save one row at a time (M3-08 decision); each answer refreshes the hotel detail.
- Money shows through `formatPKR`; the lowest rate comes from the API's rates, never a saved total.
- `costPrice` is never sent by roles other than the super admin (the API answers 403 otherwise).

## Authorization behavior

Super admin and operations change hotels, room types and rates; admin, sales and accounts read. Only the super admin sees and sends the cost price (decision 30). The API decides every call.

## Error behavior

- List and page states as M3-03, with "No hotels yet", "No hotels match", "We could not load the hotels".
- 409 room type: "This hotel already has a room type called Deluxe double". 409 rate: "Another rate already covers these dates. Only one rate can have no dates." Both in the dialog.
- Other failures keep the dialog open with the API's message.

## Observability behavior

No analytics events. Cost prices never go to logs. No console errors.

## Assumptions

- The 409 texts above are the web's plain words for the API's 409 reasons (same room type name; a second rate with no dates, or dates that share a day).
- Motion follows DESIGN.md "Motion". Maestro `11_admin/ad05_hotels.yaml` (add hotel, room type and rate; tag `full`).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | component (MSW) + unit | `hotels/_components/HotelsManager.test.tsx`, `lib/hotels.test.ts`, `lib/content-list.test.ts` | rows, filters, URL, destination ids |
| AC-3, AC-4 | component (MSW) + unit | `new/_components/NewHotel.test.tsx`, `[id]/_components/HotelDetail.test.tsx`, `lib/hotel-form.test.ts` | add, changed fields, pickers, rules |
| AC-5 | component (MSW) | HotelDetail test | photos saved |
| AC-6 to AC-9 | component (MSW) | `[id]/_components/RoomTypes.test.tsx` | rows, add, rename, rates, cost price, archive, 409 |
| AC-10, AC-11 | component + page | HotelDetail test, page tests | glance, archive, read only, 403, 404 |
| AC-3, AC-7, AC-8 | E2E | `.maestro/11_admin/ad05_hotels.yaml` | hotel, room type, rate |

Red then green (December 5th, 2026): each new test file first failed on the missing module (`content-list` on
`allowed.includes is not a function`), then passed. Final run: 231 test files, 1431 tests; lint, typecheck, format check
and build clean.

## Implementation notes (December 5th, 2026)

- The form rules live in `src/lib/hotel-form.ts` (as `destination-form.ts`); `src/lib/hotels.ts` keeps the list and texts.
- The content list's chips also take a check, so the Destination chip keeps any destination id from the URL.
- `SwitchCard` and `SectionTitle` moved to `admin/_components/FormPage/SwitchCard.tsx`, `ReadyChecks` to `AtAGlance`.
- Not shown, because the API's hotel detail has no such field: "changed by" in At a glance (only the date).
- "View on website" opens the public `/hotels` page: the hotel detail has no destination slug to filter by.
- Not done here: the visual check at 375 and 1280 px and an `ad05` run (need the running API).

