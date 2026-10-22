# M0-02 Format helpers
Status: implemented
Repo: web
Related spec: none
Approved: October 22nd, 2026

## Goal
Implement pure formatting helpers in `src/lib/format` for dates, calendar dates, money and slugs so all UI formatting in later slices uses one consistent, tested source.

## Non-goals
- Build UI screens, forms or layouts.
- Add API client, network calls or TanStack Query usage.
- Implement `MoneyText` in this slice (it is planned for M0-05 shared components unless explicitly reprioritized).
- Add additional date/time helpers beyond `formatDate` and `formatCalendarDate`.

## Acceptance criteria
AC-1 (formatDate output and timezone)
Given an ISO instant string,
When `formatDate` formats it,
Then the output is `MMMM do, yyyy` (for example `May 12th, 2026`) using `Asia/Karachi` timezone.

AC-2 (formatDate ordinal coverage)
Given ISO instants that map to days 1, 2, 3, 4, 11, 12, 13, 21, 22, 23 and 31,
When `formatDate` is called,
Then each output uses the correct ordinal suffix (`st`, `nd`, `rd`, `th`) in the final string.

AC-3 (midnight UTC boundary)
Given an ISO instant near midnight UTC that falls on the next calendar day in Pakistan,
When `formatDate` is called,
Then the returned date matches the Pakistan day and not the UTC day.

AC-4 (calendar date no shift)
Given a date-only value in `YYYY-MM-DD` format,
When `formatCalendarDate` is called,
Then it returns `MMMM do, yyyy` for that same calendar date with no timezone shift.

AC-5 (invalid date safety)
Given invalid input for `formatDate` or `formatCalendarDate`,
When the helper is called,
Then it returns `N/A` and never returns `Invalid Date`.

AC-6 (money formatting)
Given numeric rupee values,
When `formatPKR` is called,
Then it accepts integers and decimal inputs, rounds to the nearest whole rupee, and returns values like `PKR 12,500` with thousands separators and no decimal places.

AC-7 (money edge cases)
Given `0`, a large rupee value and negative values used in profit calculations,
When `formatPKR` is called,
Then values format correctly and deterministically, and negative values render as `- PKR 1,500`.

AC-8 (slug helper)
Given user-facing text,
When `slugify` is called,
Then it returns a URL-safe slug string with these rules: lowercase, trim whitespace, convert internal spaces/separators to `-`, remove punctuation/symbols, collapse repeated hyphens, trim leading/trailing hyphens, normalize Latin diacritics (for example `é` -> `e`, `ü` -> `u`) and remove remaining non-ASCII characters.

AC-9 (test-first and co-located tests)
Given this slice follows strict TDD,
When implementation is done,
Then unit tests for all above behaviors are written first, are co-located under `src/lib/format`, and pass.

## Affected modules
- `src/lib/format/formatDate.ts`
- `src/lib/format/formatCalendarDate.ts`
- `src/lib/format/formatPKR.ts`
- `src/lib/format/slugify.ts`
- `src/lib/format/index.ts` (if needed for exports)
- `src/lib/format/*.test.ts`

## API contract
Not applicable: this slice is pure local formatting utilities and does not use API endpoints.

## Data and transaction behavior
- Pure functions only; no side effects, no network, no local storage, no router state.
- No query keys, mutations, optimistic updates or invalidation in this slice.
- Outputs are deterministic for a given input.

## Authorization behavior
Not applicable: no routes, no role checks and no auth-sensitive behavior.

## Error behavior
- Invalid date/date-only input must return `N/A` and must not surface `Invalid Date`.
- `formatPKR` must avoid returning malformed outputs (for example `NaN`) for supported inputs and must round decimal inputs to whole rupees.
- `slugify` must return a safe string for supported inputs and never throw for normal string usage.

## Observability behavior
Not applicable: helper calls do not emit analytics or telemetry events in this slice.

## Open questions
None. Resolved in `docs/specs/M0-02-format-helpers-notes.md`.

## Test evidence
Pre-implementation plan:

| AC | Level | File | Planned test name |
|---|---|---|---|
| AC-1 | Unit (Vitest) | `src/lib/format/formatDate.test.ts` | `formats iso instant as May 12th, 2026 in Asia/Karachi` |
| AC-2 | Unit (Vitest) | `src/lib/format/formatDate.test.ts` | `formats required ordinal suffix days correctly` |
| AC-3 | Unit (Vitest) | `src/lib/format/formatDate.test.ts` | `uses Pakistan day for near-midnight UTC instant` |
| AC-4 | Unit (Vitest) | `src/lib/format/formatCalendarDate.test.ts` | `formats YYYY-MM-DD without timezone shift` |
| AC-5 | Unit (Vitest) | `src/lib/format/formatDate.test.ts`, `src/lib/format/formatCalendarDate.test.ts` | `returns safe fallback for invalid date input` |
| AC-6 | Unit (Vitest) | `src/lib/format/formatPKR.test.ts` | `formats integers and rounds decimals to whole PKR values` |
| AC-7 | Unit (Vitest) | `src/lib/format/formatPKR.test.ts` | `formats zero, large and negative values with - PKR pattern` |
| AC-8 | Unit (Vitest) | `src/lib/format/slugify.test.ts` | `slugifies with lowercase, hyphen normalization and ascii-safe output` |
| AC-9 | Process evidence | test run output in implementation PR | `shows red -> green progression per helper` |

Post-implementation evidence (October 22nd, 2026, Node v24.13.1, npm 11.8.0):

RED (tests before implementation):
- `npm test -- src/lib/format/formatDate.test.ts src/lib/format/formatCalendarDate.test.ts src/lib/format/formatPKR.test.ts src/lib/format/slugify.test.ts`
- Result: `Test Files 4 failed (4)`, `Tests no tests`. All four suites failed to resolve their helper modules (`./formatDate`, `./formatCalendarDate`, `./formatPKR`, `./slugify`) because the implementation files did not exist yet.

GREEN (minimum implementation):
- The same targeted command after adding the helpers: `Test Files 4 passed (4)`, `Tests 24 passed (24)`.
- `npm run lint` → exit 0, no warnings.
- `npm run typecheck` → exit 0.
- `npm test` → `Test Files 6 passed (6)`, `Tests 26 passed (26)`.
- No branch was created and no commit was made in this task.
