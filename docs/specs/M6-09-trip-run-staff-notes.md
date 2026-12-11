# M6-09 Trip run staff: notes

Drafted December 12th, 2026. Spec `docs/specs/M6-09-trip-run-staff.spec.md`.

## Where this comes from

- API M6-01b (approved December 12th, 2026): staff on a run; operations then see and add expenses, and read the trip summary, only on runs they are on. Its decisions Q1 A to Q7 A shape this slice (who assigns, only active operations, the creator added, every staff role still lists every run, only added people checked, operations changes only runs it is on, removed people lose the run's expenses).
- Web M6-08 listed staff on a run as a non-goal, so no approved mockup shows it (Q1).

## Found while drafting

- The web's `openapi/openapi.json` has neither `replaceTripRunStaff` nor `listTripRunStaffOptions` yet; the API repo's working copy has them (not merged). The build waits for the merge and `npm run generate:type`.
- The web never decided access from `createdBy`; it only reacts to the API's 403 with `NotAssigned`. So nothing to undo, but `NotAssigned` says "Ask an admin", which is wrong after M6-01b (admins cannot assign): AC-8.
- "Add expense" currently shows to every operations user and the API refuses it; with `staff` on the run the web can hide it (AC-8).
- `listTripRunStaffOptions` needs `trip-runs:update` in the API spec, so admin, sales and accounts get 403. The leads "Assigned to" chip has the same shape (`me`, `none`, ids, include or exclude) and is reused (Q2).
- "Me" means nothing for the super admin (only operations can be on a run), so it shows for operations only.
- Stale after the build: web M6-02, M6-03 and M6-08 notes say operations' runs are "the runs it created, until API M6-01b".

## Owner answers (December 12th, 2026)

- The owner answered "1 a, 2 b, 3 a, 4 a" (all recommendations), then "approved".
- Q2 B changes API M6-01b after it was implemented (branch `M6-01b-TripRunStaff`, not merged yet): `GET /admin/trip-runs/staff-options` moves from `trip-runs:update` to `trip-runs:read`, so admin, sales and accounts get the names too. The API spec, its route-permissions test, the API M6 endpoint tables and `requirements-full.md` change with it. Done in the API repo, not here.
- Q1 A: the mockup step comes first; the build waits for its approval and for the API merge.
- Later the same day: API M6-01b merged (pull request #90) without the Q2 B change, so it became its own API slice, `M6-01c-staff-options-for-every-staff-role`, recorded in both repos.
