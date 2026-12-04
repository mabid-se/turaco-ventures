# M3-07 Itinerary, inclusions and departures

Status: approved
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: API M3-06-itinerary-inclusions-departures, API M3-10-trip-next-departure-and-day-zero; web M3-08-m3-mockups (round 3, PC, Q4 D), M3-06-trips-panel, M1-04-trips-list-and-detail (Day 0)
Notes: `docs/specs/M3-07-itinerary-inclusions-departures-notes.md`

## Goal

On the trip page, staff build the day-by-day itinerary, the included and not included lists, and the departures people can join, as the approved mockup `m3-06` shows. With M3-06, operations can publish a 5-day trip without developer help.

## Non-goals

- Seats taken counted from bookings: they are typed by hand for now (mockup note); bookings come in M5 and M6.
- Several departure cities per departure (the trip's cities are in M3-06 Details).
- Deleting a departure: cancelled and completed dates stay listed, because leads may point at them.

## Acceptance criteria

- AC-1 Given the Itinerary card, then it shows "3 of 3 days" and each day as "Day 1 · Islamabad to Naran" with meals, night and travel time; with none, "No days yet".
- AC-2 Given "Edit itinerary" (design D), then a dialog lists the days with "Add day" (up to 30), move up and down, remove, and "Edit day"; "Save itinerary" sends the whole list once and toasts "Itinerary saved" / "3 days, shown on the trip page.".
- AC-3 Given "Edit day", then a dialog asks title, details (text editor), timed stops (up to 15, time and label, "Pakistan time; they need not be in order"), meals (Breakfast, Lunch, Dinner), night in and travel time; title and details are required.
- AC-4 Given the day count differs from the trip's duration, then the dialog says "This trip has 3 days; the itinerary has 4. Remove a day, or change the duration in Details, then save." and Save stays off.
- AC-5 Given the switch "Starts the night before (Day 0)" in the itinerary dialog, when it is on, then the first day reads "Day 0" and the next "Day 1"; the public trip page shows it as M1-04 does.
- AC-6 Given "Edit included and not included", then two line lists (up to 40 lines in all, 200 characters each) with add, move and remove are saved once; the toast is "Inclusions saved".
- AC-7 Given the Departures card, then departures show by date: "May 6th, 2027 · Thursday to Saturday", "18 of 20 taken", "PKR 16,500 (base)" or "PKR 18,000 Own price", and the status (Scheduled, Cancelled, Completed).
- AC-8 Given "Add departure" or a row's Edit, then a dialog asks start date (today or later for a new one), seats in total, seats taken (not more than the total), own price (empty means the base price) and status; it shows "Ends May 15th, 2027 (3 days, Thursday to Saturday).".
- AC-9 Given a save, then the toast is "Departure saved" / "May 13th, 2027: 6 of 20 seats taken."; a 409 shows "This trip already has a departure on May 13th, 2027. Pick another date, or change that departure.".
- AC-10 Given a flexible trip, then the card says "A flexible trip has no fixed departures. Change the trip type to Scheduled or Both in Details to add dates." and hides "Add departure"; older dates stay listed.
- AC-11 Given read-only roles, then the three cards show their read views with no Edit or Add; At a glance shows "3 of 3 days · 5 included · 4 not included" and the next departure with seats left.

## Affected modules

- `src/app/admin/trips/[id]/_components/`: the itinerary card and its dialogs, the inclusions card, the departures card and dialog.
- `src/hooks/`: itinerary, inclusions and departures saves; `src/lib/trips-admin.ts` (rules and texts).
- Reused: `FormSection`, `AtAGlance`, the text editor, `ChoiceField`, `DateField`, `MoneyText`, `formatDate`, the departure range helpers in `src/lib/trips.ts`.
- Mockup: `m3-06-trip-form.html` (Itinerary, Included, Departures).

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `replaceTripDays` | `days` (up to 30; title, details, meals, night, travel time, stops up to 15) and the Day 0 switch (API M3-10) | 200 days; 400, 404 |
| `replaceTripInclusions` | `inclusions` (up to 40; `included` or `excluded`, text) | 200 list; 400, 404 |
| `createTripDeparture` | start date, seats total, seats taken, own price | 201; 400, 404, 409 same date |
| `updateTripDeparture` | changed fields; own price may be `null`; status | 200; 400, 404, 409 same date |

All also answer 401, 403 and 429. The days, inclusions and departures arrive with `getAdminTrip` (M3-06).

## Data and transaction behavior

- Itinerary and inclusions are edited in memory and saved as a whole; departures save one at a time (M3-08 decision).
- Each answer updates the trip in the cache; the trips list is refreshed after departure changes.
- The end date and weekdays are shown from the start date and duration, as on the public page; nothing worked out is saved.

## Authorization behavior

Super admin and operations edit; admin, sales and accounts read (decision 29). The API decides every call.

## Error behavior

- Each card on a new trip shows "Save the details first. Then you can add …" as the mockup.
- Failures keep the dialog open with the API's message; field errors go on their day, line or field.
- Network failure: "We could not reach the server. Please try again in a minute."

## Observability behavior

No analytics events. No console errors.

## Decisions (owner, December 4th, 2026)

- Q1 A: API `M3-10-trip-next-departure-and-day-zero` lets the itinerary start at Day 0. This slice starts after it is merged and the client is regenerated; the switch's field name comes from that API spec.

## Assumptions

- Motion follows DESIGN.md "Motion". Maestro `11_admin/ad07_trips.yaml` gains a 5-day itinerary and a departure (tag `full`).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-4 | component (MSW) + unit | `[id]/_components/Itinerary.test.tsx`, `lib/trips-admin.test.ts` | days, dialog, one PUT, count warning |
| AC-5 | component + unit | Itinerary test, `lib/trips.test.ts` | Day 0 as Q1 |
| AC-6 | component (MSW) | `[id]/_components/Inclusions.test.tsx` | lists, limit, one PUT |
| AC-7 to AC-10 | component (MSW) | `[id]/_components/Departures.test.tsx` | rows, dialog rules, toast, 409, flexible |
| AC-11 | component | TripDetail test | read views, glance |
| AC-2, AC-8 | E2E | `.maestro/11_admin/ad07_trips.yaml` | 5-day itinerary, departure |
