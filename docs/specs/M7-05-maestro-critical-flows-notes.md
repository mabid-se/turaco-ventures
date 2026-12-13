# M7-05 Maestro critical flows: notes

Drafted December 12th, 2026. Spec `docs/specs/M7-05-maestro-critical-flows.spec.md`.

## Where this comes from

- Milestone M7: "All critical Maestro flows pass in CI" for quote request, login per role, create quotation,
  add expense and record payment.
- Found while drafting: CI runs only `smoke` flows and has no API. `rq01` accepts the failure toast, so nothing
  proves a lead is made. Sign-in flows exist for the customer (`au01`) and the super admin (inside the `ad` flows);
  admin, sales, operations and accounts have none. The API seed makes only the first super admin.
- The API's own CI already runs a throwaway Postgres 17 service; the web's critical workflow copies that pattern.

## Owner answers (December 12th, 2026)

- Q1 Where do the critical flows run in CI? A: a separate workflow with Postgres and the API repo, nightly and on
  demand; B: the same on every pull request (about 10 minutes more each); C: no CI, run locally before each release.
  Owner: "1 a (when it will run? on every PR?)". Answer given: nightly and by "Run workflow", not on pull requests;
  pull requests keep the smoke run. B stays possible later if the owner wants it.
- Q2 Where do the role accounts come from? A: the API test seed; B: the owner invites four test staff by hand.
  Owner: "2 a (i will add the dummy users)". Settled as: in CI the API test seed makes them on the throwaway
  database; on the laptop the owner adds them to the Neon dev database once and puts them in `.maestro/env/env`.
- Owner asked whether test records go into Neon. Answer given: CI uses a temporary Postgres inside GitHub's runner,
  deleted after each run; local runs write to Neon dev `turaco_dev` (archived test rows and test leads stay);
  never Production. The seed runs only on a database whose name ends in `_test`.
- New API slice `M7-10-e2e-test-seed` recorded in both repos the same day (the API lines went into API commit
  `d2d6a62`, M6-01c). Then "Approved" (December 12th, 2026).
