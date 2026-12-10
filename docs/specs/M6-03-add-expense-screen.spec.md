# M6-03 Add expense screen

Status: approved
Repo: web
Related spec: web M6-08 (mockup `m6-03`, add view), web M6-01 and M6-02 (run page). API: M6-02 (expenses, implemented).
Drafted: December 11th, 2026. Owner's answers the same day: Q1 A to Q4 A. Notes: `M6-03-add-expense-screen-notes.md`.
Approved: December 11th, 2026 (owner, in chat: "approved - run prompt b").

## Goal

Staff on a trip add an expense from their phone with one thumb: amount, category, how it was paid, when, a note and
an optional receipt photo, in under 20 seconds.

## Non-goals

- Edit, read and archive views, the Expenses tab and Manage categories (web M6-04). The install banner (web M6-07).
- Saving offline and sending later. Any API change. Any total worked out in the browser.

## Acceptance criteria

AC-1 Way in (Q2)
Given the run page for super admin, accounts or operations
When it shows
Then its header has "Add expense" to `/admin/trip-runs/<id>/expenses/new`; not for admin, sales, or operations whose
Overview got "You are not assigned to this trip run".

AC-2 Header and defaults
Given the add page opens
When the run has loaded
Then it shows a back link with the run title, "Add expense", the run's status, dates and people; the amount is
focused, Paid by is "Cash", Date is today and Time is now (Pakistan time).

AC-3 Amount
Given the amount is empty, 0, has decimals or is over 10,000,000
When Save is tapped
Then it reads "Enter an amount from PKR 1 to PKR 10,000,000." under the field; the number keypad opens on phones.

AC-4 Category
Given the active categories from the API
When the category list opens
Then it lists them by name with a search; none chosen on Save reads "Choose an active expense category".

AC-5 Quick add (Q3)
Given the chips Toll, Fuel and Breakfast
When one is tapped
Then it is pressed and fills the category (Toll, Fuel, Meals) and the note ("Motorway toll", "Diesel", "Breakfast"),
both still editable; a chip whose category is not in the active list is hidden.

AC-6 When and note
Given the date, time and note fields
When a later day, a time after now or a note over 500 characters is tried
Then later days cannot be picked, a future time reads "The time cannot be in the future." and the note stops at 500.

AC-7 Receipt photo
Given "Take photo" (camera) or "From gallery"
When a JPEG, PNG or WebP of up to 5 MB is picked
Then it uploads with name, size, percent and "Cancel upload", then reads "Receipt added" with a thumbnail and "Remove
the receipt photo"; another file reads "Use a JPEG, PNG or WebP photo of up to 5 MB."

AC-8 Photo failed or still uploading (Q1)
Given a photo that failed, or one still uploading
When the form shows
Then a failure reads "The photo did not upload. Check the signal and try again; the expense can be saved without
it." with "Try again" and "Remove photo"; while uploading, Save is disabled with "Wait for the photo or cancel it."

AC-9 Receipt viewer (Q4)
Given a photo was added
When its thumbnail is tapped
Then the photo opens full screen titled "Receipt photo", as DESIGN.md's receipt viewer; close returns to the thumbnail.

AC-10 Save
Given a valid form
When Save expense is tapped
Then it reads "Saving…" and cannot be tapped again; on success the form clears to AC-2 and a toast "Expense saved"
shows "PKR 4,500 · Fuel · Cash" from the API's answer, with "Add another" and "Back to the trip run".

AC-11 Who may add
Given the add page
When admin or sales opens it
Then the form is replaced by the text for that role (Error behavior); a customer goes to `/403`.

## Affected modules

- New route `src/app/admin/trip-runs/[id]/expenses/new` (page, form, photo row); the run header (AC-1).
- `src/app/admin/trip-runs/[id]/_components`: the receipt viewer, reused by web M6-04.
- `src/hooks`: the add-expense and categories hooks, a one-photo receipt upload hook; their MSW handlers.
- `src/lib/auth/index.ts`: area `expense-adding` and the page link. `src/lib/expenses.ts`: the form and quick-add list.
- Reused: `ComboboxField`, `DateField`, `SegmentedControl`, `FormAlert`; DESIGN.md chip row, Motion. Maestro `ad15`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getTripRun` (M6-01) | `id` | title, status, dates, people; 404 |
| `listExpenseCategories` | `active=true` | `{ data }`: id, name |
| `presignExpenseReceipt` | `contentType`, `sizeBytes` | 201 `uploadUrl`, `fileUrl`; 400; 503 |
| `createExpense` | `id`; `amount`, `categoryId`, `paymentMethod`, `spentAt`, `note`, `receiptUrl` (the photo's `fileUrl`) | 201 `ExpenseDto`; 400; 403; 404 |

## Data and transaction behavior

- Categories: key `['admin', 'expense-categories', 'active']`. A save refetches the run's summary (M6-02) and its expense lists (prefix `['admin', 'trip-runs', <id>, 'expenses']`).
- `spentAt` is the chosen Pakistan date and time sent as UTC. An empty note is not sent.

## Authorization behavior

| Role | Button (AC-1) | Add page |
| --- | --- | --- |
| Super admin, accounts | yes | the form |
| Operations | yes, unless the Overview got 403 | the form; the API decides if the run is theirs (Q2) |
| Admin, sales | no | the text of AC-11 |
| Customer | no | `/403` |

## Error behavior

| Case | Shows |
| --- | --- |
| Run loading | a skeleton header and form |
| Run 404 | "Trip run not found", as M6-01 |
| Categories failed | "We could not load the categories" with "Try again" in the category field |
| Admin | "Admins read expenses but do not add them. Super admins, accounts and operations add expenses." |
| Sales | "Sales do not see expenses. They are for super admins, admins, accounts and operations." |
| Save 400 with fields | the API's message under amount, category or photo ("Upload the receipt photo first") |
| Save 403 | the API's message at the top of the form ("You are not assigned to this trip run") |
| Offline or 5xx | "We could not reach the server. Please try again in a minute. What you typed is kept." with "Try again" |
| 401 | `/login?next=` with the page, as M2-03 |

## Observability behavior

No new logging; no amounts, notes or photo addresses in logs or the console; no console errors.

## Decisions (owner, December 11th, 2026)

- Q1 A: Save waits for a photo still uploading; every field stays editable meanwhile (AC-8).
- Q2 A: the API decides who is assigned; the run page reuses its Overview's 403 to hide the button (AC-1).
- Q3 A: a quick-add chip whose category is renamed or switched off is hidden (AC-5).
- Q4 A: the receipt viewer is built here and reused by web M6-04 (AC-9).

## Implementation notes

- The milestone's 20-second target is the owner's check on a mid-range phone (M7), not an automated test.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component (MSW) | `[id]/_components/TripRunView.test.tsx` | Add expense per role; hidden after the 403 |
| AC-2 to AC-11, errors | Component (MSW) | `expenses/new/_components/AddExpense.test.tsx` | defaults, fields, chips, Save waits, toast, roles, 400, 403, offline |
| AC-7 to AC-9 | Component (MSW) | `ReceiptPhoto.test.tsx`, `[id]/_components/ReceiptViewer.test.tsx` | upload, cancel, remove, wrong file, failed; viewer opens, Escape, focus |
| AC-7, AC-8 | Unit | `src/hooks/use-receipt-upload.test.ts` | progress, cancel, retry, 503, sign in |
| AC-3 to AC-11 | Unit | `src/lib/expenses.test.ts`, `src/lib/auth/index.test.ts` | limits, future time, UTC, chips, toast line, file rules; `expense-adding` |
| AC-1, AC-5, AC-10 | Maestro | `ad15_add_expense.yaml` | add with Fuel, "Expense saved"; written, not run (needs the test API) |

Red (December 11th, 2026): 5 files failed on their missing modules; 4 tests on missing behavior (the area, no "Add
expense"). Two photo tests, added after the code, failed with their guard removed.

Green (December 11th, 2026): the full run passed, 338 test files and 2288 tests; `npm run lint`, `npm run typecheck`
and `npm run format:check` clean.
