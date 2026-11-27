# M2-13 Searchable selects

Status: implemented
Repo: web
Related spec: M2-05-website-leads-inbox (reuses the shared dropdown), M2-07-profile-page
Approved: November 26th, 2026

## Goal

Every single-choice select on the built screens becomes one shared searchable dropdown (the shadcn Combobox: a popover with a search box and a list), as decision 34 asks. Guests on the quote form and staff later on the admin screens pick from long lists by typing.

## Non-goals

- The motion on built screens: its own slice, `M2-14-motion-on-built-screens`, after the motion rules of M2-12 (Q1 A); moved to M8 as `M8-02-motion-on-built-screens` (owner, November 28th, 2026; decision 37).
- The multi-select filter chips with Include and Exclude (leads inbox, staff list): built in M2-05 and M2-06.
- New selects, new options or changed form rules. Options, defaults and validation stay as they are.
- Admin screens: none of the built admin screens has a select yet.

## Acceptance criteria

- AC-1 Given the "Destination" field on `/request-quote`, when the guest clicks or taps it, then a list opens under it with a search box focused and the current choice marked as selected.
- AC-2 Given the list is open, when the guest types "hun", then only options whose label contains it show (any case); with no match the list shows "No matches".
- AC-3 Given the list is open, when the guest uses the keyboard, then Arrow keys move, Enter picks, Escape closes without a change and focus returns to the field.
- AC-4 Given the guest picks an option, then the field shows its label, the list closes and the form sends that option's value, as before.
- AC-5 Given an empty field with a placeholder, then the placeholder shows muted; given a required field left empty on submit, then the field is marked invalid and the inline error shows below it, as today.
- AC-6 Given grouped options (hotels by destination on `/request-quote`), then group headings show, search looks in every group, and a group with no match is hidden.
- AC-7 Given a list of fewer than 8 options (for example "Sort by" on `/trips`), then no search box shows; arrow keys and typing the first letter still work (Q3 A).
- AC-8 Given a disabled field (for example "Hotel" before a destination is chosen), then it does not open.
- AC-9 Given every page listed under Affected modules, then each select there is the shared dropdown, and the page's existing tests pass (updated for the new way of choosing).
- AC-10 Given the "Phone" field on `/contact`, then the country code and the number sit in one box with one border and one focus ring; an error marks the whole box and shows one message (Q4 A).
- AC-11 Given a phone 375 px wide, then the list fits the screen width, each option is at least 44 px tall and the search box does not zoom the page (16 px text).

## Affected modules

- New shared field in `src/app/_components/shared/form/` (single choice, flat or grouped options, built on `ui/popover` and `ui/command`, which exist). It replaces `SelectField` and `NativeSelectField`.
- `CityField`, and `PhoneField` (the country code as the dropdown, joined to the number in one box). Every form with a phone gets it.
- `/request-quote`: `TripNeedFields`, `ItemNeedFields`. The quote dialog: `QuoteItemFields`.
- `/trips`: `TripFilterCard`. `/destinations`: `DestinationFilterCard`.
- `docs/design/DESIGN.md`: the Phone field, City field and select rows point to the shared dropdown; the Phone row describes the joined box.

## API contract

Not applicable: no API change; the options come from the data these screens already load.

## Data and transaction behavior

- Form values and what each form sends stay the same. Fields wired with `register` today are wired through react-hook-form's `Controller` instead.
- "Sort by" on `/trips` and `/destinations` still writes the same URL parameter.

## Authorization behavior

Not applicable: public forms and filters; no role or route change.

## Error behavior

- Field errors show inline under the field, as the current select fields do (AC-5).
- No loading state of its own: a field whose options are still loading stays disabled, as today.

## Observability behavior

- No new analytics events. No console errors or warnings when the list opens, filters or closes.

## UI text

| Where | Text |
| --- | --- |
| Search box placeholder and label | "Search" plus the field's label in lower case, for example "Search destination" |
| No match | "No matches" |

## Mockup reference

The Combobox in `m2-10-lead-detail.html` (status and assignee) and `m2-12-profile.html` (country code, city): trigger, search box, check on the selected option. The M1 mockups get this look in the M2-12 refresh. The phone field differs from `m2-12`, which shows two boxes side by side: one joined box (Q4 A).

## Dependencies

- No new packages: `cmdk` and the shadcn Command and Popover are installed.
- None blocking: built from the approved `m2-10` and `m2-12` mockups before M2-12 (Q2 A). M2-05 reuses it.

## Assumptions

- One shared field covers both the Radix select and the native select, so both old files are removed once no screen uses them.
- The admin Command palette in the top bar stays as it is.
- "Other countries" in the phone field still shows the "Country code" input below the box, as today.

## Decisions

- Q1 A: this spec covers selects only; the motion is `M2-14-motion-on-built-screens`, after M2-12 (owner, November 26th, 2026); moved to M8 as `M8-02-motion-on-built-screens` (owner, November 28th, 2026; decision 37).
- Q2 A: the shared dropdown is built here first, from the approved mockups; M2-05 reuses it (owner, November 26th, 2026).
- Q3 A: a search box only from 8 options: Destination, Hotel, Trip, City and Country code get one; Sort by, Room type and Who is travelling do not (owner, November 26th, 2026).
- Q4 A: the phone country code becomes the dropdown, and code and number act as one field (owner, November 26th, 2026).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | component | shared/form/ new field test | opens with search focused and the choice selected |
| AC-2 | component | same | filters by label; shows "No matches" |
| AC-3 | component | same | arrows, Enter picks, Escape closes and returns focus |
| AC-4 | component | same | picking shows the label and calls onChange with the value |
| AC-5 | component | same | placeholder; aria-invalid and inline error |
| AC-6 | component | same | group headings; search hides empty groups |
| AC-7 | component | same | no search box under 8 options |
| AC-8 | component | same | disabled field does not open |
| AC-9 | component | TripNeedFields, ItemNeedFields, QuoteItemFields, TripFilterCard, DestinationFilterCard, CityField, PhoneField tests | existing tests pass through the new field |
| AC-10 | component | PhoneField test | one box; one focus ring; whole box invalid with one message |
| AC-11 | visual | skill visual-check at 375 and 1280 px | list width, 44 px options, no zoom |

Done (November 26th, 2026). The shared field is `ComboboxField` (with the `Combobox` it exports for the phone box); the quote form wires it through `request-quote/_components/FormChoice`.

| Step | File | Result |
| --- | --- | --- |
| Red | `shared/form/ComboboxField.test.tsx` (stub field) | 8 failed (8): no combobox named by the label |
| Green | same | 8 passed (8) |
| Red | `shared/form/PhoneField.test.tsx` | 3 failed, 1 passed: no "Search country code", no "Phone" group, onChange not called with "other" |
| Green | same | 4 passed (4) |
| Red | `shared/form/CityField.test.tsx` | 2 failed, 1 passed: no "Search pickup city", no "Which city?" after picking |
| Green | same | 3 passed (3) |
| Red | `TripFilter.test.tsx`, `DestinationFilter.test.tsx` (new test each) | 2 failed, 27 passed: the sort option had no `aria-checked` |
| Red | `QuoteForm.test.tsx` (choosing by opening the list and clicking the option) | 25 failed, 8 passed |
| Green | `src/app/(public)` and `shared/form` | 68 files, 328 tests passed |
| All | `npm test` | 169 files, 930 tests passed; `npm run lint`, `npm run typecheck`, `npm run format:check` clean |

AC-11 visual check (Playwright, dev server without the API): at 375 px on `/contact` the country code list opens inside the screen (34 to 322 px), options are 44 px, the search box is 16 px and focused, and there is no sideways scroll. After Escape, focus is back on the trigger and only the box shows the 3 px ring (AC-10). At 1280 px on `/request-quote` the Destination list is as wide as its field (353 px); with 2 options (no API) it has no search box and the list itself takes focus (AC-7). There is no sideways scroll at either width. The only console messages come from the Turnstile iframe. Screenshots are in `.playwright-mcp/m2-13-*.png` (not committed). The first run showed the list at the popover's 288 px instead of the field's width (`w-72` sorted after the new utility), so the utility became `min-w-trigger`.

Also changed: the `min-w-trigger` utility (`globals.css`, `mockup.js`, DESIGN.md), the DESIGN.md rows (searchable dropdown, Phone field, City field, filter sort), the comment in `.maestro/08_request_quote/rq01_request_quote_smoke.yaml` (its steps, tap, type and Enter, still work). Removed: `SelectField`, `NativeSelectField` with their tests, and the unused `ui/select.tsx`.
