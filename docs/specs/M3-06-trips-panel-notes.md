# M3-06 Trips panel: notes

Spec: `docs/specs/M3-06-trips-panel.spec.md`. Mockups: `m3-07-content-list.html` (Trips), `m3-06-trip-form.html`.

## Drafting (December 4th, 2026)

- The mockup's trips list shows the next departure on each row ("next May 6th, 2027"), but the API's
  `AdminTripListItemDto` has no departure field; only `getAdminTrip` carries the departures.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Next departure in the trips list rows | A an API slice adds it to each row; B leave the column out, show it on the trip page | A | A |

Owner's words (December 4th, 2026): "M3-06 1. keep suggestion". Recorded as API
`M3-10-trip-next-departure-and-day-zero` in both repos (milestone slice list and PROGRESS); this slice waits for it.
