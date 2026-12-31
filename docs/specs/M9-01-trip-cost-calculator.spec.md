# M9-01 Trip cost calculator screens

Status: implemented
Approved: December 31st, 2026 (owner, in chat: "keep suggestions approved", the recommended answer to every question)
Repo: web
Related spec: API `M9-01-trip-cost-calculator` (merged); web `M9-11-lead-profession` (built first, it regenerates the client)
Drafted: December 31st, 2026, from `docs/milestones/M9-owner-requests.md` (M9-01, web part)

## Goal

The super admin works out what a trip costs a person in the app instead of in Excel, types a selling price beside it and sees the profit.

## Non-goals

- The app never suggests, rounds or sets a selling price.
- No price for each departure city on the website, and no costs for quotations without a trip. Both may be later slices.
- No import of the Excel sheet, no export, and no list of archived versions.

## Acceptance criteria

- AC-1 Given the super admin on a trip's page, when they press "Costs", then the trip's cost page opens. It shows the trip's
  price now, the cost versions (newest first) and other companies' prices.
- AC-2 Given the versions, then each shows its days, people, total and, for each city, the cost, selling price and profit a
  person. A loss is marked in words and colour. No selling price reads "No selling price yet".
- AC-3 Given "Add version", then the form starts with the lines under New version. Lines can be added, renamed, moved and
  removed, and each type asks only for its own fields.
- AC-4 Given a version being typed, when typing pauses, then line totals and results update from the API. Nothing is saved.
- AC-5 Given warnings such as "Hotel nights add up to 9; a 7-day trip has 6", then they show beside the results, and the version can
  still be saved.
- AC-6 Given a version, when it is saved, copied or archived, then the page shows the result and the others stay as they were.
  Archiving asks first. Leaving a changed form asks first.
- AC-7 Given a saved selling price, when "Use this price" is pressed, then the app asks, showing the old and new trip price.
  After "yes" the trip has the new price, the version shows the price used and its date, and the website is refreshed.
- AC-8 Given a city without a selling price, or unsaved changes, then "Use this price" is off and says why.
- AC-9 Given other companies' prices, when the list is saved, then it shows with its average. It can be emptied.
- AC-10 Given any other role, then there is no "Costs" button, and the cost page's address shows the 403 page.

## New version

| Part | Starts with |
| --- | --- |
| Days | the trip's days |
| Vehicles, staff | 1 and 0 |
| Paying guests, km a litre, petrol price | empty |
| Lines | Booking, Fuel, Tax and tolls, Food, Hotel, Jeeps, BBQ and bonfire; prices empty |
| Cities | the trip's departure cities, with 0 extra km and no extra amount |

To start from older numbers, copy a version instead.

## Form rules

| Field | Rule |
| --- | --- |
| Days | 1 to 30 |
| Paying guests, vehicles, km a litre | whole numbers, 1 to 1,000 |
| Staff | 0 to 1,000 |
| Prices | whole rupees; a selling price or a company's price is 1 or more |
| Lines, cities, companies | up to 40, 10 and 30; each city once |
| Line name, company name; city; note | 100; 60; 200 characters |

A person line counts guests and staff, unless "Paying guests only" is ticked.

## Affected modules

- New route `/admin/trips/[id]/costs` with its components, hooks and rules. The trip page gets the "Costs" button.
- `src/lib/auth`: a new area `trip-costs` for the super admin.
- A new mockup, `docs/design/mockups/m9-01-trip-costs.html`, approved before any code.
- `docs/reference/full-test-flow.md`, the same in both repos: steps for the calculator.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listTripCosts` | trip id | `200` trip price, versions, companies; `404` |
| `previewTripCost` | the version being typed | `200` totals and warnings; `400` `404` |
| `getTripCost` | version id | `200` version; `404` |
| `createTripCost`, `updateTripCost` | the version; on a change, only what changed | `201` / `200`; `400` `404` |
| `duplicateTripCost`, `archiveTripCost` | version id | `201` / `200`; `404` |
| `useTripCostPrice` | version id, city id | `200` version and new trip price; `400` `404` |
| `replaceTripCompanyPrices` | the whole list | `200` list and average; `400` `404` |

## Data and transaction behavior

- Every total, cost, profit and average comes from the API. The web never works one out.
- An older preview never replaces a newer one. The last results stay while the next ones load.
- Buttons are off while saving. After a save all admin data refreshes (M9-05). Only "Use this price" also refreshes the website.
- City ids change when the cities are saved, so "Use this price" always takes them from the latest answer.

## Authorization behavior

`super_admin` only, for the button, the page and every request. The API enforces it; the web only hides the way in.

## Error behavior

| Case | What the owner sees |
| --- | --- |
| Loading, or the load fails | placeholders; a message with "Try again" |
| Trip or version missing or archived (`404`) | "Trip not found" or "Version not found", with a way back |
| No versions yet | "No cost versions yet" and "Add version" |
| Unfinished or refused values (`400`) | the message under the field; the first one takes the focus |
| The preview fails | the last results stay, with "Try again" |
| A save fails | a toast; the form keeps its content |

## Observability behavior

No new events. Costs, prices and company names are never logged.

## Assumptions

- The API's M9-01 is live before this slice is released.
- Everything can also be edited on a phone, without sideways scrolling.
- Motion follows DESIGN.md "Motion". The page is noindex, like all of `/admin`.

## Decisions

Owner, December 31st, 2026:

- Q1 A: costs have a page of their own, opened with a "Costs" button on the trip.
- Q2 A: a version is edited on one page, with all lines, the results beside them and one Save.
- Q3 A: versions are compared as cards, side by side on a computer. A line-by-line table can be added later.
- Q4 A: one mockup design, which the owner corrects and approves before the code.
- Mockup `m9-01-trip-costs.html` approved (owner, in chat: "yes approved"), with these two answers:
  - A new version shows no results until every field is filled in, because the API's preview needs them all.
  - "Save version" goes back to the version cards.

## Test evidence

Mockup: `Tests: n/a (HTML mockup)`. Plan for the code; test files sit beside the new files.

| AC | Level | Test |
| --- | --- | --- |
| AC-1, AC-2 | component | page, versions, loss, no selling price, empty, error |
| AC-3, form rules | unit, component | starting lines; fields of each type; limits; what is sent |
| AC-4, AC-5 | component | results after a pause; warnings; older answer ignored |
| AC-6 | component | save, copy, archive, leaving a changed form |
| AC-7, AC-8 | component | question, new price, website refreshed; button off with its reason |
| AC-9 | component | save, average, empty list |
| AC-10 | component, page | no button; 403 for the other four staff roles |
| AC-1 to AC-10 | browser | 375 and 1280 px looked at |

Rules and what is sent: `src/lib/trip-costs.test.ts`, `src/lib/trip-cost-rules.test.ts`. Screens: `TripCosts.test.tsx`,
`VersionEditor.test.tsx`, `CompanyPrices.test.tsx` and `page.test.tsx` in the `costs` folder. The Costs button:
`src/app/admin/trips/[id]/page.test.tsx`.

- Red: the rule, screen, page and role tests failed first (missing files and area). The Costs button test was not
  confirmed failing first.
- Green: 412 test files, 3,173 tests; lint, typecheck, format check and build clean.
- Browser: list, form, menu, questions, save and "Use this price" at 375 and 1280 px, with test data in place of the API; no
  sideways scroll. Not yet tried against the real API (steps 3.8 to 3.13 of `docs/reference/full-test-flow.md`).
- Found in the browser and fixed: Back left a changed form without asking (the unit test had passed), line totals were not
  aligned, and the form's cards were too wide on a phone.
- The open version is in the address (`?version=`), so Back returns to the cards.
