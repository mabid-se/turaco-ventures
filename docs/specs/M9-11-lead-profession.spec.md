# M9-11 Profession on the lead form and lead page

Status: implemented
Approved: December 31st, 2026 (owner, in chat: "keep suggestions approved", the recommended answer to every question)
Repo: web
Related spec: API `M9-11-booking-receipt-pdf` (live); changes web `M4-02` and `M2-05`
Drafted: December 31st, 2026, from `docs/milestones/M9-owner-requests.md` (M9-11, web part)

## Goal

Staff can save a customer's profession on a lead, so the booking receipt can print it.

## Non-goals

- The website's public forms never ask for it.
- No profession in the leads list, its search or its filters: the API sends it only on the lead's own page.
- The receipt itself: the API already prints a saved profession.

## Acceptance criteria

- AC-1 Given the Add lead form, when staff fill in "Profession (optional)" and save, then the lead is saved with it.
  Left empty, the lead saves as today.
- AC-2 Given a lead with a profession, when staff open Edit details, then the field holds it. A changed value is saved.
- AC-3 Given a lead with a profession, when staff empty the field and save, then the saved profession is removed.
- AC-4 Given more than 80 characters, when staff save, then "Use at most 80 characters" shows under the field and nothing is sent.
- AC-5 Given a lead with a profession, when its page opens, then the Contact card shows "Profession" after "Lives in".
  Without one, there is no such line.
- AC-6 Given the field, then the text under it reads "Printed on the receipt. Fill it in only if the customer agrees."
- AC-7 Given the public quote and contact forms, then they have no profession field.

## Affected modules

- `src/app/admin/leads`: the form's Customer card (after City) and the lead page's Contact card.
- `src/lib/lead-form.ts`: the field's rule and what is sent.
- Generated client, regenerated first from the API's `main`. It also brings the M9-01 operations, which this slice does not use.
- `docs/reference/full-test-flow.md`, the same in both repos: one step for the profession.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `createLead` | today's fields and `profession` | as today |
| `updateLead` | the changed fields; `null` removes the profession | as today |
| `getLead` | id | today's fields and `profession` |

## Data and transaction behavior

As today: one save, only changed fields are sent on an edit, and all admin data refreshes afterwards (M9-05).

## Authorization behavior

As the lead form today: `super_admin`, `admin` and `sales`. Other roles cannot open leads. The API enforces it.

## Error behavior

As the lead form today. A `400` for `profession` shows under the field.

## Observability behavior

No new events. The profession is never logged.

## Decisions

Owner, December 31st, 2026:

- Q1 A: no new mockup; the owner looks at the built form.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-4 | unit | `src/lib/lead-form.test.ts` | sent, left out, removed, too long |
| AC-1, AC-4, AC-6 | component | the Add lead form's test | field, text under it, message |
| AC-2, AC-3 | component | the Edit lead form's test | filled in; cleared sends `null` |
| AC-5 | component | `LeadFacts.test.tsx` | shown, and left out |
| AC-7 | component | the public forms' tests | no such field |
| AC-1, AC-5 | browser | 375 and 1280 px | form and lead page looked at |

AC-1 and AC-4 are in `NewLead.test.tsx`, AC-2 and AC-3 in `EditLead.test.tsx`, AC-7 in `ContactForm.test.tsx` and
`QuickQuote.test.tsx`.

- Red: 10 of the 11 new lead tests failed first (no field, no line, not sent). The eleventh, "has no such line without one",
  and the two AC-7 tests check that something is absent, so they passed from the start.
- Green: 406 test files, 3,098 tests; lint, typecheck and format check clean.
- Browser: Add lead (filled in, and with the 80 character message) and the lead page looked at in 375 and 1280 px with test
  data in place of the API; no sideways scroll and no console errors.
