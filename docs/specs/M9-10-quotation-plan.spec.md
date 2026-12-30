# M9-10 Quotation plan in the form and on the customer pages

Status: implemented (December 30th, 2026)
Approved: December 30th, 2026 (owner, in chat: "keep suggestions, approved")
Repo: web
Related spec: API `M9-10-quotation-pdf-design` and `M9-12-quotation-production-readiness` (both merged); changes web `M4-03`, `M4-11`, `M4-06` and `M5-02`
Drafted: December 30th, 2026, from `docs/milestones/M9-owner-requests.md` (M9-10, web slice 2 of 2; slice 1 is `M9-10-hide-service-prices`)

## Goal

Staff write a day-by-day plan on a quotation, starting from a copy of a trip.
The customer reads the same content on the share page and My quotes as in the PDF.

## Non-goals

- The PDF, its photo header, and the WhatsApp text: the API makes them. The web pages get no header photo, because the API sends none.
- Changing the welcome, closing words or terms: they are fixed text from the API.
- Photos, formatted text or separate timed stops in a quotation's day: the API keeps plain text only.
- "My itineraries": it still shows the trip's own days, not the quotation's plan.
- The booking receipt (M9-11).

## Acceptance criteria

- AC-1 Given a new or draft quotation, when staff open its Plan, then they can fill in title, departure city, adults,
  children, days, included and not included. All are optional, and a quotation with no plan saves as today.
- AC-2 Given staff choose a trip in "Start from a trip", then its title, departure city, Day 0 choice, days and lists fill
  the form, ready to edit. Nothing is saved, and adults, children and services do not change.
- AC-3 Given the plan already has content, when staff start from a trip, then the app asks before replacing it.
  Cancel keeps everything as it was.
- AC-4 Given the days, when staff add, edit, move or delete one, then the days renumber. With "Starts the night before"
  on, the first is Day 0. Each day has the fields under Form rules; a line starting with "- " is a bullet.
- AC-5 Given the plan is changed, when staff save and reopen the quotation, then the same content shows in the same order.
  A cleared field or list stays empty. A duplicate opens with the plan copied.
- AC-6 Given a saved draft, when only the plan changes, then the totals stay the saved ones and no new prices are looked up.
- AC-7 Given a field breaks its rule, when staff save, then its step opens, the message is under the field and the focus is
  on it; for a day, that day opens.
- AC-8 Given a quotation that is no longer a draft, or a role that only reads, when it is opened, then the plan shows
  without edit buttons. Empty parts are left out.
- AC-9 Given a quotation with a plan, when a customer opens the share link or My quotes, then both show the content under
  Customer pages, in that order, and an empty part has no heading.
- AC-10 Given an older quotation without a plan, when a customer opens it, then the title is "Quotation QT-2026-0001",
  there is no day-by-day part, and the service names show under Included.

## Form rules

| Field | Rule |
| --- | --- |
| Title | up to 120 characters |
| Departure city | up to 80 characters |
| Adults, children | whole numbers: 1 to 1,000, and 0 to 1,000; children need adults |
| Days | up to 31 |
| A day | title (required, 120), details (8,000), meals, night in (80), travel time (80) |
| Included and not included | up to 40 lines together, 200 characters each |

## Customer pages

| Order | Part | Shows |
| --- | --- | --- |
| 1 | Title and status line | the API's title; status line as today |
| 2 | Guest details | guest, expected departure, departing from, persons ("10 adults + 2 children"), valid until |
| 3 | Welcome | the API's text |
| 4 | Day by day | number, date if known, title, details with bullets, meals, night in, travel time |
| 5 | Included, Not included | the API's lines; they replace today's list of services |
| 6 | Total | the total, then "for 10 adults + 2 children", or "PKR 40,000 a person for 12 adults" ("about" when not exact) |
| 7 | Notes, terms, closing words | as the API sends them |

From 1024 px the Total card stays beside the content, as today. Download PDF, WhatsApp and call do not change.

## Affected modules

- `src/app/admin/quotations`: the form (steps and phone stepper) and the read view. The form's rules in `src/lib` and `src/hooks`.
- `src/app/(public)/_components/quote`: the content shared by `/q/[token]` and `/account/quotes/[id]`.
- Generated client: regenerated first. Slice 1's stand-in for the new API's answer is then removed from the code and test handlers.
- The three mockups of Q1. `docs/reference/full-test-flow.md` part 7, the same in both repos.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getQuotationPlan` | trip id | `200` plan; `401` `403` `404` |
| `createQuotation`, `updateQuotation` | today's fields and the plan | `201` / `200`; `400` `401` `403` `404` `409` `413` |
| `getQuotation` | id | the plan fields |
| `getPublicQuote`, `getMyQuote` | token / id | the content under Customer pages |

## Data and transaction behavior

- The quotation and its plan are saved together with the one save button. A draft sends only what changed.
- The plan is a copy: changing the trip later does not change the quotation.
- Day dates, the price a person and the total come from the API; the web never works them out.
- The save button stays off while saving, as today. After a save, all admin data refreshes (M9-05).

## Authorization behavior

| Role | Plan |
| --- | --- |
| `super_admin`, `admin` | write on every draft |
| `sales` | write on drafts of their own leads |
| `operations`, `accounts` | read only |
| customer, or a guest with the link | the customer pages only |

The API enforces these rules; the web only hides the buttons.

## Error behavior

| Case | What staff see |
| --- | --- |
| The trip's plan is loading | the button is busy; the form stays usable |
| The trip is missing or archived (`404`) | "Trip not found"; the plan stays as it was |
| The trip's plan cannot load | a message with "Try again"; the plan stays as it was |
| The quotation is too large (`413`) | "Request is too large"; the form keeps its content |
| Other failed saves | as today: field messages, Reload on `409`, or a toast that keeps the form |

The customer pages keep their loading, not found, "Too many requests" and failure screens.

## Observability behavior

No new events or logs. Titles, plans and names are never logged.

## Assumptions

- The new API is live before this slice is; until then it is built and tested against the API's `main`.
- Motion follows DESIGN.md "Motion". Both customer pages stay noindex.

## Decisions

Owner, December 30th, 2026:

- Q1 A: mockups `m4-03`, `m4-05` and `m5-02` are updated and approved by the owner first; the code starts after that.
- Q2 A: the plan is a new step "Plan" after Services. The trip chosen in Services is offered first in "Start from a trip".
  On a phone it is a few short steps: title and people, days, included.
- Q3 A: a new quotation never copies a plan by itself; staff press "Start from a trip".
- Q4 A: a new quotation starts with the lead's adults and children. Staff can clear them; then no persons and no price a
  person show.

## Test evidence

Mockups: `Tests: n/a (HTML mockups)`. Plan for the code:

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-4, AC-7 | component | `src/app/admin/quotations/_components/QuotationBuilder.test.tsx`, a new plan test beside it | fields; days and Day 0; marked field opens |
| AC-1, AC-7 | component | `src/app/admin/quotations/_components/QuotationStepper.test.tsx` | the same on a phone |
| AC-2, AC-3 | component | the new plan test | copy fills the form; ask first; `404` and retry |
| AC-5, AC-6 | component | `NewQuotation.test.tsx`, `EditQuotation.test.tsx` | what is sent; cleared fields; no new prices; `413` |
| Form rules | unit | `src/lib/quotation-rules.test.ts`, `src/lib/quotation-builder.test.ts` | limits; request bodies |
| AC-8 | component | `QuotationView.test.tsx` | plan without buttons; empty parts |
| AC-9, AC-10 | component, page | `PublicQuote.test.tsx`, `src/app/(public)/account/quotes/[id]/page.test.tsx` | order; persons; price a person; older quotation |
| AC-1 to AC-10 | browser | 375 and 1280 px | form, read view and both customer pages looked at |

The new plan test is `src/app/admin/quotations/_components/PlanStep.test.tsx`; the plan's rules are also in
`src/lib/quotation-plan.test.ts`, `quotation-steps.test.ts` and `quotation-answers.test.ts`.

- Red: the five rule files failed first (no `quotation-plan` module, no "plan" step); then 20 form and read view tests (no Plan
  step or card); then 14 customer page tests (old headings, no days).
- Green: 406 test files, 3,085 tests; lint, typecheck, format check and build clean.
- Browser: form, phone steps, read view, share page, My quotes and an older quotation looked at in 375 and 1280 px with
  test data in place of the API; no sideways scroll.
