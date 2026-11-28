# M2-05 Website leads inbox: notes

## Revision of November 28th, 2026 (Q1 A)

The draft of November 26th, 2026 was written before mockup round 3 and API `M2-13-leads-inbox-support`. Q1 A said to revise it after both. Both are done (round 3 approved November 26th, API M2-13 merged November 28th, PR #53), so the spec was redrafted against them.

What changed against the first draft:

- Columns follow the approved `m2-09`: Received on, Name/Contact (with the lead number), Request and Persons, Expected Dates (end date and days), Status centred, Assigned to.
- Filters follow design A (smart chips): Status, Assigned to, Source and Request are searchable multi-selects with Include and Exclude; city, destination and the dates move into a "More filters" dialog; Open, New, Finished and All tabs.
- Sorting (received on, name, expected dates) and rows per page (10, 20, 50), both in the URL.
- Search also finds lead numbers.
- Q3 (staff names) is settled: API M2-13 added `GET /admin/staff/options` (`listStaffOptions`) for the super admin and admins.
- "No response" counts as open (API M2-13 Q2 A, owner): the Open tab and the first visit ask for five statuses, not four. The mockup still lists it under Finished; the mockup is reference only and is not edited in this slice.
- Motion is in this slice (decision 37, DESIGN.md "Motion").

## Checked on November 28th, 2026

- The web's generated client does not yet hold `leadNumber`, the `…Mode` parameters, `sort` or `listStaffOptions`; the API's committed `openapi.json` does. The build starts with `npm run generate:type`.
- The API repo's working copy (branch `M2-14-ProfileFields`) already adds `image` to staff options; `main` does not. Initials only until API M2-14 is merged.
- The built `Combobox` (M2-13) is single-select and 196 lines long, so the multi-select chip is a new shared component.

## Owner answers (November 28th, 2026)

- Q2 B: one spec for the inbox and the lead detail ("one spec"). The detail (`m2-10`) moved in as AC-10 to AC-16; the spec is longer than the usual 120 lines because of this choice. No `M2-05b` slice is created.
- Q4 A: "Clear filters" goes back to the Open tab, as the approved `m2-09` shows.
- The `m2-10` open item (telling history notes from staff notes by their text) is settled by the API's note `kind` (API M2-13 Q3 A).
- In `m2-10`, "Oldest first" is a label, not a toggle: notes always show oldest first.
