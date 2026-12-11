# M6-06 Reports and CSV export: notes

Spec: `docs/specs/M6-06-reports-and-csv-export.spec.md`.

## Found while drafting (December 11th, 2026)

- The generated client already has `getTripRunsReport` and `exportTripRunsReportCsv` (API M6-06, implemented); no
  sync needed. The report is not paginated; `from` and `to` are required, at most 366 days apart (API Q2 A).
- Row fields: `expected`, `balanceDue` and `expectedProfit` are `null` without a quotation ("None" in the mockup).
  Totals add these only over runs with a quotation (API AC-3), but give no count of those runs: that is Q1.
- `spentByCategory` has the same shape as the run summary's, so the Overview's `SpentByCategory` list (web M6-02)
  serves both pages; `SummaryCard` likewise.
- Mockup `m6-04`: states Ready, Loading, None in range, Error, Range too long (400) and the CSV toast. In the empty
  state the quotation part, the table and the categories hide; the CSV button stays. In the 400 state the button hides.
- The mockup menu puts Reports in the Operations group after Trip runs; sales and operations get the 403 page.
- `DateRangeChip` (shared) already takes presets; the trip runs list uses it with "This month" and "Next 3 months".
  The report uses "This month", "Last month" and "This year".
- `formatPKR` already writes a loss as "- PKR 25,000", as the mockup.
- New wording not in the mockup: the CSV failure toast "We could not download the CSV" (as M6-05's receipt toast).
- Maestro: `ad14` to `ad18` exist; this slice adds `ad19`.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | "Only the 2 runs with a quotation" count | A count rows with Expected, display only; B drop the number; C add it to the API | A, hide with none | A |

Owner, December 11th, 2026: "a, approved".
