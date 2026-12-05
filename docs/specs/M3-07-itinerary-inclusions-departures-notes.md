# M3-07 Itinerary, inclusions and departures: notes

Spec: `docs/specs/M3-07-itinerary-inclusions-departures.spec.md`. Mockup: `m3-06-trip-form.html`.

## Drafting (December 4th, 2026)

- M1-04 left a note: "M3's trip form must allow a Day 0 in the itinerary". The public trip page already shows a Day 0
  (`src/lib/trips.ts`), but the API's `replaceTripDays` takes no day number and numbers days from 1
  (`trip-content.logic.ts`: `dayNumber: index + 1`), so no Day 0 can be saved today.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Day 0 (the Naran trip leaves Islamabad on Thursday night; Friday is Day 1) | A an API slice adds a "starts the night before" switch; B no Day 0, the night bus is written in Day 1 | A | A |

Owner's words (December 4th, 2026): "M3-07 1. keep suggestion". Recorded as API
`M3-10-trip-next-departure-and-day-zero` in both repos, together with M3-06 Q1; this slice waits for it.

## Build (December 5th, 2026)

- The new-trip page shows Details only (M3-06), so the "Save the details first" lines are its intro text; the three
  cards appear once the trip exists.
- With Day 0 on, the itinerary needs one day more than the duration (as API `buildItinerary`); the count reads
  "3 of 4 days, from Day 0" and the warning "This trip has 3 days and Day 0; …". An empty itinerary saves (the API
  takes it), so the warning shows only for 1 day or more. With fewer days it says "Add a day" instead of "Remove a day".
- The mockup's dialog title is "Departure"; the build says "Add departure" or "Change departure". Status shows only for
  a saved departure (the API's create takes none; a new one starts Scheduled).
- A saved departure keeps a past date (so it can be marked Completed); a changed date must be today or later.
- In tests the text editor takes no typing while empty (jsdom), so adding a whole new day is covered by the Maestro
  flow; the component test checks that a new day asks for its title and details.
