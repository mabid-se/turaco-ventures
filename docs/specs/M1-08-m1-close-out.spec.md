# M1-08 M1 close-out

Status: implemented
Approved: December 16th, 2026 (owner in chat: "1 a - approved").
Implemented: December 16th, 2026 (uncommitted, for the owner's review; AC-9 added the same day).
Repo: web
Related spec: M1-02-about-and-contact-pages (differences 1 and 2 of its visual check), API `M1-10-remove-public-start-city`
Drafted: December 16th, 2026 (owner: "About and contact: do whatever is left"; "startCity remove: do it yourself").

## Goal

Close M1: fix the two differences the M1-02 visual check found, and show a trip's departure cities from
`departureCities`, so the API can drop the old one-city field `startCity`.

## Non-goals

- Offering the departure cities in the quick quote form: a later slice if the owner wants it.
- The lead's own `startCity` (where the guest starts, sent with a quote request): a different field, unchanged.
- Removing `startCity` from the API: API `M1-10`, released after this slice.

## Acceptance criteria

- AC-1 Given `/about`, then "Trips for every kind of traveller" sits on the sand band (`bg-muted`), as in mockup
  `m1-11-about.html`. On `/` the same section stays on the page background, as in `m1-01-landing.html`.
- AC-2 Given any form label that ends in "(optional)", then "(optional)" shows in regular weight and the muted colour,
  as in the mockups (for example Email, Your city and Message on `/contact`). Screen readers read the same label.
- AC-3 Given a trip with several departure cities, when a trip card shows "From", then it shows the first city
  and how many more, for example "Lahore +1" (Q1 A).
- AC-4 Given a trip page, then the hero says "Departs from <cities>", and the price card says
  "Per person, from <cities>" and "Departs <cities>", with the cities joined as AC-5.
- AC-5 Given the cities Lahore, Islamabad and Karachi, then the joined text reads "Lahore, Islamabad or Karachi";
  two read "Lahore or Islamabad"; one reads "Lahore".
- AC-6 Given the "Request booking" dialog on a trip, then its trip line says "from <cities>" (AC-5).
- AC-7 Given the trip page's search title and description, and the admin lead form that fills the start city from
  a chosen trip, then they use the first departure city ("3 Days from Lahore"), as `startCity` did.
- AC-8 Given the generated API types without the trip's `startCity` (API `M1-10`), then the web still typechecks:
  nothing reads it any more.
- AC-9 Given `/about`, then "Turaco Ventures in numbers" shows after "Our story" on a sand band, as in mockup
  `m1-11-about.html`, without its badge: 2018 (Founded in April), Trips run 235, Travellers 7,380, Destinations 14.

## Affected modules

- `src/app/(public)/_components/AudienceTiles.tsx`, `src/app/(public)/about/page.tsx`, new
  `about/_components/AboutFigures.tsx` (the four figures sit at its top, the one place to edit them)
- `src/app/_components/shared/form/` (new `LabelText`, used by the shared label and the `ChoiceField` and
  `LinesField` legends); three admin labels written by hand (day stops, attraction photo, receipt photo)
- `src/app/_components/shared/TripCard.tsx`, `src/app/(public)/trips/[slug]/_components/` (hero, price card)
- `src/lib/trips.ts` (the two city helpers), `booking-request.ts`, `seo.ts`, `quote-page.ts`
- Generated types (`openapi/openapi.json`, `schema.d.ts`, `schemas.ts`) from the API's `M1-10` export

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listPublicTrips`, `getPublicTrip` (unchanged) | as today | `departureCities` instead of `startCity` |

`departureCities` has been in the public trip responses since API M3-05. The types are generated from the API's
`M1-10` export, so the web is released first and the API after it.

## Data and transaction behavior

Not applicable: display only; no new requests or cache keys.

## Authorization behavior

Not applicable: public pages; no role change.

## Error behavior

- A trip with an empty city list (not expected: the API requires at least one) hides "From" and "Departs".

## Observability behavior

Not applicable: no new events.

## Decisions

- Q1 A: a card shows the first city and how many more ("Lahore +1"); the trip page shows every city (AC-4).
- Owner, December 16th, 2026 ("add dummy figures then I will update with the actual ones"): the figures section
  comes back without its "Placeholder numbers" badge; this replaces M1-02 Decision 4. The owner's figures the same
  day: started April 2018, 235 trips run, 7,380 travellers; Destinations counts the 14 places the trips cover.

## Assumptions

- The two differences are from the M1-02 visual check of November 15th, 2026 (results in that spec).
- After the merge, the M1-02 spec can be set to `implemented` (its other checks were done December 16th, 2026).
- The type sync also brings API `M7-11` (rich text) into the generated types: request limits and descriptions only;
  the admin forms keep their own limits, so nothing on screen changes until web `M7-15`.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `about/page.test.tsx`, `AudienceTiles.test.tsx` | the sand band on /about; plain by default |
| AC-2 | Component | `TextField`, `ChoiceField`, `LinesField` tests | "(optional)" muted and regular; same label name |
| AC-3 | Component | `TripCard.test.tsx` | the first departure city and how many more |
| AC-4 | Component | `TripHero.test.tsx`, `PriceCard.test.tsx` | departs from every departure city |
| AC-5 | Unit | `src/lib/trips.test.ts` | joins the cities; first city and how many more |
| AC-6 | Unit | `src/lib/booking-request.test.ts` | names every departure city in the trip line |
| AC-7 | Unit | `seo.test.ts`, `trips.test.ts`, `quote-page.test.ts` | the first of several departure cities |
| AC-8 | Repo check | `npm run typecheck` | clean after `npm run generate:type` |
| AC-9 | Component | `AboutFigures.test.tsx`, `about/page.test.tsx` | four figures; after "Our story" |

Red (December 16th, 2026): 21 trip tests failed with "from undefined" (the code still read `startCity`, now gone
from the types and fixtures), and 5 failed for the band (`data-tone` "plain") and the label ("(optional)" not in its
own element).

Green (December 16th, 2026): full run 398 test files, 2,869 tests passed (with AC-9); lint, typecheck and format
check clean.
