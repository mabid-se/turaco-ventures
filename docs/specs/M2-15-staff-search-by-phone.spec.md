# M2-15 Staff search by phone

Status: implemented
Repo: web
Related spec: M2-06 (staff list, `SearchBox`). API: `M2-15-staff-search-by-phone` (built, pull request #60).
Drafted: November 30th, 2026. Notes: `M2-15-staff-search-by-phone-notes.md`.
Approved: November 30th, 2026 (owner)
Implemented: December 1st, 2026. Still open: the Maestro run (needs the test API).

## Goal

On `/admin/staff` the super admin finds a staff member by phone number as well as by name or email, as the approved mockup `m2-11-staff.html` shows.

## Non-goals

- Any change to how the web sends the search: the text goes to the API's `q` as typed. The API matches the phone (`0300 1112233`, `+92 300 1112233`, `3001112233`).
- Phone search on the Invites tab (an invite has no phone).
- Other changes to the staff page, its filters or its motion (M2-06).

## Acceptance criteria

AC-1 Search box hint
Given the Staff tab, When it renders, Then the search box "Search staff" shows the hint "Name, email or phone".

AC-2 Phone search
Given a super admin types a phone such as `0300 1112233` in the box, When the short pause passes or they press Enter,
Then the API is asked with that text as `q` from page 1, and the matching staff row shows with its phone.

AC-3 No match
Given a search that matches nobody, When the list renders, Then it shows "Nobody matches these filters" and "Try another name, email or phone, or clear the filters."

## Affected modules

- `src/app/admin/staff/_components` (`StaffFilters`, `StaffList` and their tests).
- Generated client after `npm run generate:type` (only the `q` description changes).
- Maestro flow `.maestro/11_admin/ad02_staff.yaml`: one search by the sales person's phone.
- Mockup `m2-11-staff.html` (reference only; its hint already reads "Name, email or phone").

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listStaff` `GET /api/v1/admin/staff` | `q` as typed (now also matched against the phone), with the M2-06 filters and pages | 200 `StaffListResponseDto`, unchanged; 400, 401, 403 |

Depends on API `M2-15-staff-search-by-phone`. Its `openapi.json` must describe `q` as also matching the phone before this slice is built.

## Data and transaction behavior

No change from M2-06. `q` stays in the URL and the query key; a new search goes back to page 1.

## Authorization behavior

No change from M2-06: super admin only; everyone else goes to `/403`. The API enforces it.

## Error behavior

No change from M2-06, except the no-match line in AC-3.

## Observability behavior

No new logging. The typed phone never goes to logs or the console.

## Decisions (owner, November 30th, 2026)

- Q1 A: only the main phone matches, the one the staff list shows; the second phone does not. The API spec carries it.

## Assumptions

- The mockup's no-match line still says "name or email"; the app follows the new hint, and the mockup stays as reference (no mockup edit in this slice).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component | `StaffManager.test.tsx` | search box hint reads "Name, email or phone" |
| AC-2 | Component (MSW) | `StaffManager.test.tsx` | a phone search sends `q` as typed from page 1 and shows the matching row |
| AC-3 | Component (MSW) | `StaffManager.test.tsx` | no-match line names phone |
| AC-2 | Maestro | `.maestro/11_admin/ad02_staff.yaml` | search the sales person by phone, then open their actions |

Red: `StaffManager.test.tsx` 2 failed, 18 passed. AC-1: the hint was "Name or email"; AC-3: no text "Try another name, email or phone, …". The AC-2 test passed before the code: the web already sent `q` as typed, and only the API changed.

Green: staff tests 46 passed; full run 189 test files, 1150 tests. `npm run lint`, `npm run typecheck` and `npm run format:check` clean. Maestro `ad02_staff.yaml` now searches by `STAFF_SALES_PHONE`; not run (needs the test API).

## Implementation notes

- Types generated from the API's `main` `openapi.json` (the local API checkout was on M4-03, without pull request #60). It also brings API M4-01 and M4-02 changes; the lead test fixture gained `archivedAt: null`.
- The Maestro flow finds the sales person by phone instead of by name; `STAFF_SALES_PHONE` is in `env.example` and `.maestro/README.md`.
