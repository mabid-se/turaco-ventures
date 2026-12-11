# M6-04b Expense edit and read view

Status: approved
Repo: web
Related spec: web M6-08 (mockup `m6-03` edit and read views, `m6-02` row menu), web M6-03 (add form) and M6-04 (Q2 A). API: M6-02 (implemented).
Drafted: December 11th, 2026. Owner's answers the same day: Q1 A to Q3 A. Notes: `M6-04b-expense-edit-and-read-view-notes.md`.
Approved: December 11th, 2026 (owner, in chat: "1 a,2 a, 3 a - approved").

## Goal

One expense opens on its own page: people who may change it get the add form filled in, everyone else a read view.
Operations sees until when it may still edit its own expenses.

## Non-goals

- Changes to the add form (web M6-03), the list or its day totals (web M6-04, API M6-02b).
- Moving an expense to another run. Any API change. Any total worked out in the browser.

## Acceptance criteria

AC-1 Way in (Q2, Q3)
Given the Expenses tab row menu "Actions for Fuel, PKR 5,400"
When it opens
Then it lists View for every role with the tab; Edit for super admin and accounts on every row, and for operations
on the rows it added; Archive as M6-04 AC-7.

AC-2 Read view
Given the read page of an expense
When it has loaded
Then it shows a back link with the run title, "Expense" with a "Read only" badge, "Added by Usman Tariq on December
10th, 2026, 7:52 AM", "PKR 5,400", then Category, Paid by, When, Added by, Note and Receipt, and "Back to the trip run".

AC-3 Read view by role
Given the read view
When it shows
Then super admin and accounts see "Super admins and accounts can always change an expense." with Edit; operations
past its window sees AC-6's closed text; admin sees the details only.

AC-4 Receipt
Given an expense with a receipt photo
When its thumbnail "View the receipt photo" is tapped
Then the M6-03 viewer opens as M6-04 AC-6; without a photo, Receipt reads "No receipt photo".

AC-5 Edit form
Given the edit page
When it has loaded
Then it shows "Edit expense", AC-2's added-by line and the M6-03 form filled in, without quick-add chips; a saved
photo reads "Receipt added" and "Added December 10th, 2026, 7:52 AM"; without one the row has "New photo" and "From
gallery"; the button reads "Save changes". Field rules as M6-03 AC-3 and AC-6.

AC-6 Operations' edit window
Given operations edits its own expense of a run that ends December 11th, 2026
When the edit page shows
Then it reads "You can edit this until December 12th, 2026, 11:59 PM. After that it is read only; accounts can still
change it." After that time the page shows the read view with "Expenses can be edited until 24 hours after the trip
ends" and "This one could be edited until December 12th, 2026, 11:59 PM. Ask accounts if it needs a change."

AC-7 Category no longer in use
Given an expense in Tips, which was turned off
When the edit form shows
Then Category shows Tips, marked "Not in use", beside the active categories; saving without changing it keeps Tips.

AC-8 Save
Given a valid change
When "Save changes" is tapped
Then it reads "Saving…" once; a cleared note or removed photo is saved as empty; on success the toast "Expense
updated" reads "PKR 5,400 · Fuel · Cash" from the API's answer, with "Back to the trip run", and the form keeps the
saved values.

AC-9 Archive
Given super admin or accounts on the edit page
When "Archive expense" is confirmed in the M6-04 AC-7 dialog
Then the page goes to the run's Expenses tab with M6-04's "Expense archived" toast.

AC-10 Refusals
Given a save the API refuses
When it answers
Then a 400 shows under its field as M6-03; a 403 shows its message at the top of the form (Error behavior).

## Affected modules

- New routes `src/app/admin/trip-runs/[id]/expenses/[expenseId]` (read) and `[expenseId]/edit` (Q1 A).
- The M6-03 form and photo row move to `src/app/admin/trip-runs/[id]/_components` to serve add and edit.
- `TripRunExpenses/ExpenseDays.tsx`: the row menu (AC-1). DESIGN.md Motion. Maestro `ad17`.
- `src/hooks/use-expense.ts`: one expense and its update; MSW handlers. `src/lib/expenses.ts`: form values from an
  expense, the window line. `src/lib/auth/index.ts`: the page links.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getExpense` | `id` | `ExpenseDto` (`tripRun` gives the back link's title; `addedBy`, `editableUntil`, `createdAt`); 403; 404 |
| `listExpenseCategories` | `active=true` | `{ data }`: id, name |
| `presignExpenseReceipt` | as M6-03 | as M6-03 |
| `updateExpense` | `id`; amount, categoryId, paymentMethod, spentAt, note, receiptUrl (`null` clears) | 200 `ExpenseDto`; 400; 403; 404 |
| `archiveExpense` | `id` | as M6-04 |

## Data and transaction behavior

- Key `['admin', 'expenses', <expenseId>]`. A save or archive refreshes it, the run's expense lists and its summary.
- An expense whose `tripRun.id` is not the page's run shows as not found.
- The read or edit choice uses `editableUntil` and `addedBy` from the API; the API still decides on save.

## Authorization behavior

| Role | Read page | Edit page |
| --- | --- | --- |
| Super admin, accounts | yes, with Edit | the form, with Archive |
| Operations | its runs only | its own rows until `editableUntil`, else the read view (AC-6) |
| Admin | yes | the read view |
| Sales | M6-03's sales text | M6-03's sales text |
| Customer | `/403` | `/403` |

## Error behavior

| Case | Shows |
| --- | --- |
| Loading | a skeleton header and details |
| 404, or another run's expense | "Expense not found" with "Back to the trip run" |
| Load 403 (operations not on the run) | M6-04 AC-10's not-assigned text |
| Load failed, offline or 5xx | "We could not load the expense" with "Try again" |
| Save 403 | the API's message: "You are not assigned to this trip run", "You can edit only the expenses you added" or "Expenses can be edited until 24 hours after the trip ends" |
| Save offline or 5xx | "We could not reach the server. Please try again in a minute. What you typed is kept." |
| 401 | `/login?next=` with the page, as M2-03 |

## Observability behavior

No new logging; no amounts, notes or photo addresses in logs or the console; no console errors.

## Decisions (owner, December 11th, 2026)

- Q1 A: `/admin/trip-runs/<id>/expenses/<expenseId>` reads and `.../edit` edits, as leads do.
- Q2 A: View is in the row menu for every role with the Expenses tab, so admin reaches the read view (AC-1).
- Q3 A: operations sees Edit only on the rows it added, as the mockup (AC-1).

## Implementation notes

- Both routes render one page component; the M6-03 fields, photo row, Archive and not-assigned state are shared.
- An untouched date and time keep the saved instant; the window shows the minute before `editableUntil`. Not
  checked in a browser: the pages need the API (375 and 1280 px with the owner's review).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component (MSW) | `[id]/_components/TripRunExpenses/index.test.tsx` | View, Edit and Archive per role; own rows |
| AC-2, AC-5, AC-6, errors | Component (MSW) | `[expenseId]/_components/ExpensePage.test.tsx` | header, read or edit per role and window, 404, 403, failed |
| AC-2 to AC-4 | Component | `[expenseId]/_components/ExpenseReadView.test.tsx` | details, notes per role, receipt, no photo |
| AC-5, AC-7 to AC-10 | Component (MSW) | `[expenseId]/_components/EditExpenseForm.test.tsx` | filled form, Not in use, save, toast, archive, 400, 403, offline |
| AC-1, AC-5, AC-6, AC-8 | Unit | `src/lib/expenses.test.ts`, `src/lib/auth/index.test.ts` | form from expense, body, window line, who edits; the links |
| AC-1, AC-8 | Maestro | `ad17_edit_expense.yaml` | edit the note, "Expense updated"; written, not run (needs the test API) |

Red (December 11th, 2026): 9 tests failed on missing behavior; the 3 new component files on their missing modules.

Green (December 11th, 2026): the full run passed, 343 test files and 2373 tests; `npm run lint`, `npm run typecheck`
and `npm run format:check` clean.
