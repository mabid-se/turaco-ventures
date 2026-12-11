# M6-02 Trip run overview: notes

Spec: `docs/specs/M6-02-trip-run-overview.spec.md`.

## Found while drafting (December 11th, 2026)

- The generated client already has `getTripRunSummary` (`TripRunSummaryDto`); no sync needed for this slice.
- API M6-05 (implemented): super admin, admin and accounts read every run; operations reads assigned runs only (until
  API M6-01b: the runs it created), with every payment figure and both profits `null`; others 403 "You are not
  assigned to this trip run"; sales and customers 403; archived runs 404.
- The summary has no quotation number; the "Expected (QT-2026-0031 total)" label takes it from `getTripRun`, which
  the page already loads (M6-01).
- `balanceDue` is negative when overpaid; the Payments mockup and the DESIGN.md summary card read "Fully paid" at or
  below 0, so the Overview does the same.
- The mockup's bars use fraction widths of the category's share of all spending (`w-9/20`, `w-1/4` down to
  `w-1/100`); the web rounds to 5% steps, as class names must be fixed text.
- The mockup's no-quotation text says "This run started from scratch", but a run from a departure has no quotation
  either (Q4).
- The run page from M6-01 has no tab row yet; only Overview exists until M6-04 (Q1).

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Tab row with only Overview | A tab row now; B none until M6-04 | A | A |
| Q2 | Sales has no summary and no Payments tab yet | A header and Details only; B the mockup's sales box | A | A |
| Q3 | Operations on a run it is not assigned to | A the API's 403 message in Overview; B hide the tab row | A | A |
| Q4 | No-quotation text for departure runs | A one text for both; B two texts by source | A | A |

Owner, December 11th, 2026: "keep the suggestions, but stay alinged with docs".

Checked against the docs after the answers:

- `docs/reference/roles-and-routes.md` section 4: sales has no trip summary; operations has no payments (decision 26).
  Q2 A and AC-8 follow it.
- `docs/design/DESIGN.md` summary card row: profit in `text-success`, a loss reads "Loss" with "- PKR 94,350" in
  `text-destructive`, a missing figure shows muted words, never 0. AC-2 to AC-5 follow it.
- Milestone M6: "Profit/loss on the summary equals payments received minus expenses recorded" is the API's `profit`;
  the web shows it as sent.
- The mockup `m6-02` header comment: "?tab=expenses and ?tab=payments in the app; sales opens on Payments" stays for
  M6-04 and M6-05 (Q1 A). The mockup is not edited (not a mockup task); Q4 A's wording is recorded in the spec.
