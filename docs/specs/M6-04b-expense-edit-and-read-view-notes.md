# M6-04b Expense edit and read view: notes

Spec: `docs/specs/M6-04b-expense-edit-and-read-view.spec.md`.

## Found while drafting (December 11th, 2026)

- The generated client already has `getExpense` and `updateExpense` (`PATCH /admin/expenses/:id`, every field
  optional, `note` and `receiptUrl` cleared with `null`); no sync needed. The slice does not wait for API M6-02b.
- Mockup `m6-03` (`?mode=edit`, `?mode=read`): the header line "Added by Usman Tariq on December 10th, 2026, 7:52 AM"
  shows in both; edit has no quick-add chips and its photo row reads "New photo" and "From gallery"; "Archive
  expense" is hidden for operations; the toast in edit reads "Expense updated" with only "Back to the trip run".
- Mockup `m6-03` read view: operations sees the closed-window text; super admin and accounts see "Super admins and
  accounts can always change an expense." with Edit; admin sees the details only. Sales sees the M6-03 sales text.
- Mockup `m6-02` row menu: Edit for super admin, accounts and operations (only on some rows, so its own); Archive
  hidden for operations; admin has no menu, so nothing leads admin to the read view (Q2).
- The mockup header says the edit route "is set in web M6-04"; admin lists elsewhere use `/admin/leads/[id]/edit`
  (Q1). The `m6-03` header and spec M6-03's non-goals still name web M6-04; mockups are not edited outside a mockup
  task, so this note and M6-04's notes are the pointer.
- `editableUntil` is the end of the day after the run's end date, Pakistan time (API M6-02 Q2); the API also keeps
  the rule on save, so the web's read-or-edit choice only saves a refused save.
- The API checks a category only when it changes (API M6-02 AC-4), so an expense in a turned-off category can be
  saved unchanged; the form lists it marked "Not in use", the M6-04 dialog's wording (AC-7).
- `getExpense` is not nested under the run; the page checks `tripRun.id` so a mistyped link does not show another
  run's expense under this run's title.
- New wording not in the mockup: "No receipt photo" (AC-4), "We could not load the expense" and "Expense not
  found" with "Back to the trip run" (API M6-02's 404 message).
- Maestro: `ad15` and `ad16` exist; this slice adds `ad17`.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Routes | A `/<expenseId>` and `/<expenseId>/edit`; B `?mode=edit` | A | A |
| Q2 | Admin's way to the read view | A View in the row menu; B category link; C none | A | A |
| Q3 | Operations' Edit item | A own rows only; B every row, API 403 | A | A |

Owner, December 11th, 2026: "1 a,2 a, 3 a - approved" (both this spec and API M6-02b approved the same day).

## Built (December 11th, 2026)

- Three spec gaps found while building, fixed in the spec first: the back link takes the run title from
  `getExpense` (`tripRun`), so `getTripRun` is not called; a load 403 shows M6-04's not-assigned text; a saved photo
  reads "Receipt added" and "Added December 10th, 2026, 7:52 AM" (mockup `m6-03`).
- `ArchiveExpense` and `NotAssigned` left the Expenses tab's file (it was at 199 lines) for `[id]/_components`;
  `ArchiveExpense` takes `onArchived` so the edit page goes back to the Expenses tab.
- M6-04's test "shows admin and operations the rows without actions" became the AC-1 row menu tests: every role with
  the tab now has View (Q2 A).
- The sales line moved to `EXPENSES_NOT_FOR_SALES` in `src/lib/expenses.ts`, shared with the add page.
- Two tests were wrong, not the code: the category field shows "Fuel" only once the categories load (now waits), and
  `ErrorState`'s title is text, not a heading.
