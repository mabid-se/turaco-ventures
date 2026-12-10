# M6-01 Trip runs list and create: notes

Spec: `docs/specs/M6-01-trip-runs-list-and-create.spec.md`.

## Found while drafting (December 10th, 2026)

- The generated client already has every trip run operation (`listTripRuns`, `createTripRun`, `getTripRun`,
  `updateTripRun`, `archiveTripRun`); no sync needed for this slice.
- API M6-01 fills title, dates, customer, people and trip on `createTripRun` from `quotationId` or `departureId`;
  "any field sent wins". There is no endpoint that returns those values before saving (Q1).
- The quotation's first trip line fills the run; without one the title is the quotation number and people come from
  the lead (API M6-01 implementation notes). A departure fills people from its seats taken when above 0.
- `listQuotations` takes `status=accepted` and `q`; its row has the number, the lead's name and the total, but no trip
  title (the mockup picker shows "Hunza & Attabad Lake in winter"; with Q1 A the trip title comes from `getQuotation`).
  Operations may read every quotation (`quotations:read:all`).
- Departures are listed only inside `getAdminTrip` (`AdminDepartureDto`: `startDate`, `seatsTaken`, `status`); there is
  no list of departures across trips (Q2).
- The 409 "This quotation already has a trip run" has no run id, and `listTripRuns` cannot filter by quotation (Q3).
- The web already has the Day 0 date helpers from M1-04 and M3-07 (`src/lib/trips.ts`, `src/lib/trip-content.ts`).
- Concurrent edits answer 409 "This trip run was just changed; reload and try again" (API M6-01 notes).
- Writers: super admin and operations (API M6-01 Q1 A). Admin, sales and accounts read every run.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Fill the form when a source is picked | A web fills; B API fills on save; C API preview first | A | A |
| Q2 | Departure picker across trips | A trip then departure; B API list of departures first | A | A |
| Q3 | "Open it" on the 409 | A message only; B API returns the run id | A | A |
| Q4 | "Upcoming trip runs" dashboard card has no M6 slice | A here as AC-12; B later slice `M6-09` | A | A |

Owner, December 10th, 2026: "keep the suggestions, but stay alinged with docs" (Q1 to Q3). Then "apprpoved - run
pormpt b" with Q4 still open: taken as Q4 A under "keep the suggestions".

Checked against the docs after the answers:

- The API's fill rules (`turaco-api/src/trip-runs/trip-runs.logic.ts`): a quotation's title is its first trip line's
  trip title, else the quotation number; people from the line, else the lead; a departure's people are its seats taken
  when above 0; the end date follows the trip's length and Day 0. The web follows the same rules (Q1 A). The mockup's
  sample titles such as "Skardu & Shangrila (Usman Tariq)" are typed by staff, not filled.
- Q2 A differs from the approved `m6-01` (one departure picker). The mockup is not changed in this slice (AGENTS.md).
- Roles: `roles-and-routes.md` section 4 and API M6-01 agree (super admin and operations write; admin, sales and
  accounts read). Routes match section 9. The trip runs Status filter takes several values with Include and Exclude,
  as the staff list filters rule in `cross-cutting.md` asks.
- Not owned by any slice (asked as Q4): the dashboard's "Upcoming trip runs" card. Web M2-04 and the M2 milestone keep
  it hidden "until M6 makes it real", `m2-07` previews it, and `NoLeadAccess` still tells operations and accounts that
  trip runs "show here once those parts of the system are ready". The API's dashboard count is real (API M6-01 AC-9).
