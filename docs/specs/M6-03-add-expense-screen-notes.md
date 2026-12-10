# M6-03 Add expense screen: notes

Spec: `docs/specs/M6-03-add-expense-screen.spec.md`.

## Found while drafting (December 11th, 2026)

- The generated client already has `listExpenseCategories`, `createExpense` and `presignExpenseReceipt`; no sync
  needed for this slice.
- The mockup `m6-03` header comment splits the screen: add in web M6-03; edit, read and archive in web M6-04; the
  install banner in web M6-07 (M6-08 Q5 A).
- The `m6-02` run header has "Add expense" for super admin, accounts and operations; admin and sales do not see it.
- API M6-02: admin reads but gets 403 on add; sales and customers 403; operations adds only on runs it is assigned to
  (until API M6-01b: the runs it created). The web does not copy that rule (Q2).
- `presignExpenseReceipt` is its own route (not the M3-07 photo route), JPEG, PNG or WebP up to 5 MB; the existing
  `usePhotoUploads` hook calls the M3-07 route with many files, so the receipt gets a one-photo hook.
- The API allows 5 minutes of phone clock drift on `spentAt`; the web refuses any time after now.
- The mockup draws no message for a future time; AC-6's "The time cannot be in the future." is new wording.
- The mockup's Save does not change while the photo uploads (Q1).

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Save while the photo uploads | A wait; B save without it | A | A |
| Q2 | Operations not assigned to the run | A 403 on save, hide the button after the Overview's 403; B 403 on save only | A | A |
| Q3 | Quick chip whose category is renamed or inactive | A hide it; B fill only the note | A | A |
| Q4 | Receipt viewer | A now, reused by M6-04; B in M6-04 | A | A |

Owner, December 11th, 2026: "keep the suggestions, but stay alinged with docs".

Checked against the docs after the answers:

- Spec M6-08 AC-5: the amount is first and focused on open; one large Save in thumb reach. Added to AC-2.
- Spec M6-08 AC-6 and the mockup's saved state (a card fixed at the bottom, `role="status"`): success is a toast with
  "Add another", not a panel. AC-10 follows it; the form clears so the same expense is not saved twice.
- AGENTS.md and skill `mobile-first-form`: toast on success; a failed save keeps what was typed. Admin forms show a
  failed save in `FormAlert` (`NewTripRun`, `EditTripRunDialog`), so the offline alert gets "Try again", as the
  skill's retry button.
- Skill `mobile-first-form` "Do not block the form on slow image uploads": the upload starts when the photo is
  picked and every field stays editable; only Save waits (Q1 A).
- Skill `image-upload` asks a `ConfirmDialog` before deleting a photo. Removing a photo on the add form loses
  nothing saved, and the approved mockup has no confirm, so "Remove the receipt photo" acts at once.
- DESIGN.md receipt viewer: the title is "Receipt: Fuel, PKR 5,400" for a saved expense (web M6-04); on the add form,
  before saving, it reads "Receipt photo" (AC-9).
- `roles-and-routes.md` section 4: admin reads expenses, sales has none, operations and accounts add. AC-11 follows.

## Built (December 11th, 2026)

- The quick-add list sits in `src/lib/expenses.ts`, not `constants.ts` as first drafted: `constants.ts` is at its
  200-line limit, and `src/lib/trip-runs.ts` keeps its own fixed lists the same way.
- The page link `addExpenseLink` sits beside `tripRunPageLink` in `src/lib/auth/index.ts`, as the other admin links.
- The admin menu's icon map needs one icon per area, so `expense-adding` gets Compass, as the trip run areas.
- Sonner's toast buttons call `setPointerCapture`, which jsdom lacks; the test stubs it, as `QuickQuote.test.tsx` does.
- The Save-waits and photo-sent tests were added after the code; each failed with its guard removed, then passed.
