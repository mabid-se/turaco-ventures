# M4-08 notes

Research trail and owner Q&A for `M4-08-dashboard-insights.spec.md`.

## Findings while drafting (December 9th, 2026)

- The generated client has `getAdminDashboardInsights` (`GET /api/v1/admin/dashboard/insights?from=&to=`): 200
  `DashboardInsightsResponseDto`, 400, 401, 403. No API change was needed for the first draft; the owner's Q1 C then added API `M4-14` (below).
- API M4-08 decisions: success rate is confirmed out of handled (Q1 A); a lead counts in the month it was received
  (Q2 A); no dates means this Pakistan month (Q3 A); at most 24 months. `byTrip` and `byCity` are the top 10 plus one
  `isOther` row; highlights are null when nothing is confirmed; `topPerson` is always null for sales.
- API M4-08 implementation notes: list links add `status=invalid&statusMode=exclude` so totals match; the list's city
  filter is "contains". The leads list has no trip filter, so the API's AC-9 skips trips: Q1.
- The web leads list already reads `createdFrom`, `createdTo`, `assignee`, `source`, `city` and the `...Mode=exclude`
  forms from the address (`src/lib/lead-inbox.ts`), so no list change is needed.
- Mockup `m4-06` (approved December 6th, 2026, round 5): period buttons and one date-range field on the heading's line;
  five tiles; highlights; People table with a Team row (admins); Month by month (only past one month), By trip, By
  source, By city; solid confirmed and faded rest per item; legend, tooltips, "Show as a table"; states ready, loading,
  error, empty, bad custom dates. The mockup's source label "Website (quick quote)" is not used: a website lead may
  also be a contact-form message, so the spec keeps the leads list's "Website".
- The chart colours exist as tokens (`--chart-1` to `--chart-5`; ocean is chart-2, navy chart-3, pine chart-4,
  terracotta chart-5). The mockup sizes bars with `grow-<n>` classes written in the HTML; the app cannot build class
  names from numbers, so bars need another way that keeps the no-`style` rule (for example SVG sizes). No chart package
  is in `package.json` and none is asked for.
- `react-day-picker` is installed; the shared `DateField` uses the shadcn Calendar. A range field is new.
- The API now fills `openQuotations` on `GET /admin/dashboard` (API M4-04 Q5 A), but the web shows no card for it and
  `NoLeadAccess` still says quotations come later: Q2.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Trip bars without a trip filter on the list | A not links; B period only; C API trip filter first | A | C (owner: "shouldn't we add filters in api") |
| Q2 | Open quotations card | A later slice; B in this slice | B | B |

## Owner's answers (December 9th, 2026)

1. "M4-08 Q1 shouldn't we add filters in api / Q2 b", with M4-06 "Q1 can we add in api alongside?".
2. Then: "can we do both the date and filter in api alongside?" One API slice, `M4-14-quote-decided-date-and-lead-filters`
   (drafted the same day in the API repo), built before web M4-06 and M4-08.
3. "Filters" (plural) is read as a trip filter and an exact city filter (`cityIs`), so city bars and "Other cities"
   match too; the inbox's "Customer's city" box stays "contains". The spec was revised: every bar is a link (AC-6), a
   Trip chip in the inbox (AC-9), the exact city chip (AC-11), the Open quotations card (AC-10).
4. The Trip chip lists every trip from `listAdminTrips` (sales may read trips, M3). The card's "View quotations" opens
   `/admin/quotations?status=sent`, which matches the API's open count (shown status sent, not expired).
