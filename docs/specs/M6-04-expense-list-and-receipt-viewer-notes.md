# M6-04 Expense list and receipt viewer: notes

Spec: `docs/specs/M6-04-expense-list-and-receipt-viewer.spec.md`.

## Found while drafting (December 11th, 2026)

- The generated client already has `listTripRunExpenses`, `archiveExpense`, `getExpense`, `updateExpense` and the
  three category operations; no sync needed.
- `ExpenseListDto` is `{ data, meta }` only: no per-day count or amount. The mockup's day totals are "as the sample
  gives them" and spec M6-08 says every subtotal comes "as the API would send it", so the API has to add them or
  the web has to decide what to show (Q1).
- The mockup `m6-03` header gives edit, read and archive to web M6-04; spec M6-03's non-goals say the same. With
  the list, filters, pages, viewer, archive and categories this spec already has 10 criteria, so edit and read are
  proposed as web M6-04b (Q2).
- Mockup `m6-02` row menu: admin sees none; operations sees Edit only; Archive is for super admin and accounts.
  "Manage categories" is hidden for admin and operations. The API matches (API M6-02 Authorization).
- `editableUntil` is the end of the day after the run's end date, Pakistan time (API M6-02 Q2); it matters only to
  the edit view (web M6-04b).
- The headline "23 expenses · PKR 214,350" uses the summary's `expenseCount` and `spent` (API M6-05), which every
  role with the tab can read (operations sees spending). Filtered lists keep the whole-run headline; the page footer
  gives the filtered count from `meta`.
- The Category filter lists every category (active or not), because old expenses keep a turned-off category.
- The receipt viewer was built in M6-03 with `title` and `details`; it is reused unchanged.
- Admin lists page with "Showing 21 to 40 of 134" (`ListPages`); the expense list does the same with pages of 50,
  the API's largest page.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Day totals | A API adds them; B page adds shown rows; C count only | A | A |
| Q2 | Edit and read views | A new slice M6-04b; B keep here | A | A |

Owner, December 11th, 2026: "keep the suggestions, but stay alinged with docs".

Recorded the same day: API `M6-02b-expense-day-totals` (proposed; spec not drafted yet) in the API milestone and
PROGRESS; web `M6-04b-expense-edit-and-read-view` in the web milestone and PROGRESS. Web M6-04 waits for API M6-02b.
The mockup `m6-03` header and spec M6-03's non-goals still name web M6-04 for edit and read; mockups are not edited
outside a mockup task, so this note is the pointer.

Checked against the docs after the answers:

- Mockup `m6-02`: the headline, day heading, row, filter, empty, no match, error, not assigned, archive dialog,
  toast and categories dialog words are copied into the spec as the mockup has them (rename: "New name for Meals",
  "Save name"; add: "For example: Porter"; the not assigned line added to AC-10).
- Spec M6-08 Q7 A: one category and one method; DESIGN.md's filter chip allows several picks and Include or
  Exclude, but `listTripRunExpenses` takes one `categoryId` and one `paymentMethod`, so the chips pick one.
- Spec M6-08 "Every total, subtotal and profit comes ... as the API would send it" and AGENTS.md "Never calculate
  totals": Q1 A keeps the day totals on the API.
- API M6-02 Authorization: archive and categories for super admin and accounts; admin reads; operations no archive.
  The AC-10 table follows it and the mockup's role classes.
- AGENTS.md: list pages have loading, empty and error states; DESIGN.md Motion is built with the screen.
- `formatCalendarWeekday` gives "Thursday"; with `formatCalendarDate` the day heading reads as the mockup.

What API M6-02b is asked for: on `GET /admin/trip-runs/:id/expenses`, a `days` list of `{ date (Pakistan day),
count, amount }`, newest first, over every expense the filters match (not only the page), archived ones left out.

## Built (December 11th, 2026)

- The tab row moved out of `TripRunView` into `TripRunTabs` (arrow keys move between tabs; only the chosen tab is in
  the Tab order). The tab replaces the history entry; a filter adds one, as the admin lists do.
- `useContentList` was not reused: its `tab` is Active or Archived, which clashes with `?tab=expenses`.
- The "· Today" separator sits outside its span: inside it, the heading's accessible name lost the space.
- The test that pressed the Date chip again after a preset was wrong about the shared chip (its panel stays open
  after a preset); the step was removed, not the behavior.
- Not checked in a browser: the run page needs the API; a 375 and 1280 px check belongs with the owner's review.
