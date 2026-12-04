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
