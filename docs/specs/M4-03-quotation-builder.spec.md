# M4-03 Quotation builder

Status: implemented
Repo: web
Related spec: API `M4-03-quotation-crud-and-preview`, `M4-02-pricing-logic`, `M4-10-drop-quotation-level` (all built). Web `M4-02` (the lead page), `M4-09` round 3 (mockups), `M4-11-quotation-status-and-list` (next).
Drafted: December 8th, 2026. Owner's answers the same day (Q1 B, Q2 A, Q3 A, Q4 A). Notes: `M4-03-quotation-builder-notes.md`.
Approved: December 8th, 2026 (owner, in chat: "approved"). Implemented: December 8th, 2026 (Prompt B).

## Goal

Sales and admins turn a lead into a priced draft quotation: they pick services, see the rates fill in and the total update from the server as they edit, save it, and change the draft later.

## Non-goals

- Mark as sent, accepted or rejected, Duplicate, the read view of a quotation that is not a draft, and `/admin/quotations` with its menu item: `M4-11-quotation-status-and-list` (Q1 B).
- Share (PDF, link, WhatsApp text): M4-04 and M4-05. Dashboard numbers: M4-08.
- No Quick or Detailed choice (API M4-10). The browser never adds up a price or a total.
- Designs A, B and C in the mockup (kept there, not chosen).

## Acceptance criteria

AC-1 Quotations on the lead page
Given a lead page, when it loads, then a Quotations card lists the lead's quotations, newest first (number, status, type, valid until, total), each opening its page.
Its "Create quotation" opens `/admin/quotations/new?leadId=<id>`.

AC-2 New quotation filled in from the lead
Given a lead with a request, when the new page opens, then the lead summary ("The lead asked for ...") shows and the builder is filled in:
type from the request (General becomes Custom), travel start date, a trip service, one hotel service per chosen hotel and one transport service per chosen vehicle, with nights and days as Q4 A.

AC-3 Steps
Given the builder from 1024 px, when it opens, then Details, Services, and Discount and notes show one at a time; a closed step shows its summary ("3 services · PKR 200,500").
The lead summary and the Totals panel stay beside it. Below 1024 px it is the stepper in UI states.

AC-4 Details and services
Given the builder, when staff edit, then Details has Type (four cards), Travel start and Valid until ("Empty: 7 days after it is made").
Services has "Add a service" (Trip, Hotel, Transport, Extra), one service open at a time, "Remove service", and the fields in UI states.

AC-5 Rates fill in, own price
Given a finished hotel, transport or trip service with no price typed, when the totals update, then its price shows the API's price: "Rate on December 4th, 2026: PKR 7,000" (trip: "Departure price: PKR 45,000").
A typed price shows "Your price" and is sent for this quotation only; "Use the rate" removes it.

AC-6 Live totals
Given any change in the builder, when staff stop typing for a moment, then one preview request runs ("Updating the totals").
The panel shows each line, subtotal, discount and total from the answer; an older answer never replaces a newer one.
A service missing a choice is left out of the preview and shows "Not priced yet" (Q3 A).

AC-7 Totals cannot be worked out
Given a preview answer of 400, then each error shows on its field (Error behavior) with "Fix the marked fields to see the totals." above the totals.
Given a failed preview (500, network), then the panel shows "We could not update the totals." with "Try again".

AC-8 Cost and margin
Given the super admin, when the totals show, then "Only you see this" adds cost total and margin, or "Cost and margin: not known" when the API sends none; each hotel and transport service shows its cost.
Other roles never see a cost.

AC-9 Create quotation
Given a valid new quotation, when staff press "Create quotation", then one `createQuotation` request runs while the button is busy and off.
The toast "Quotation QT-2026-0015 created" shows (adding "TV 2611.58 is now Quoted." when the lead was New or In discussion) and the draft's page opens.

AC-10 Change a draft
Given `/admin/quotations/<id>` of a draft, when it opens, then the builder is filled in from the saved services and shows the saved totals until something changes; "Save draft" stays off until then.
When staff press "Save draft", then one `updateQuotation` sends only the changed parts (services only if a service changed) and the toast "QT-2026-0014 saved" shows.

## UI states

| Part | Shows |
| --- | --- |
| Trip service | Trip (search), Departure (empty: a private trip on the travel start date), Adults, Children, Price a person, Child price (optional: "A child price shows adults and children apart.") |
| Hotel service | Hotel (search), Room type, Rooms, Nights, Price a room a night |
| Transport service | Vehicle (search), Vehicles, Days, Price a day |
| Extra service | Description, Quantity, Unit price |
| Discount and notes | Discount (PKR); Notes and terms (optional): "Shown on the PDF and the public quote page." |
| Below 1024 px | Numbered steps: Details, one per service (a trip takes two: who travels, then the price), Discount and notes, Review (services with Change, Add a service, totals, the save button); Back, Next and the total in a bottom bar |
| Page | Loading, "We could not load this quotation" with Try again, "Quotation not found" (Error behavior) |
| Motion | DESIGN.md: steps grow and shrink, the totals fade in on each answer, pickers open as popovers |

## Affected modules

- New routes `src/app/admin/quotations/new` and `src/app/admin/quotations/[id]`, with route-local builder components.
- `src/app/admin/leads/[id]/_components`: the Quotations card.
- `src/hooks`: lead quotations, quotation, preview, create, update, and the trip, hotel and vehicle pickers; MSW handlers.
- `src/lib/auth/index.ts`: quotation links and a `quotation-building` area; no menu item (M4-11). Its icon in `AdminNav.tsx`.
- `src/lib/quotation-builder.ts`, `quotation-answers.ts`, `quotation-rules.ts`, `quotation-steps.ts`: form values, bodies, checks and steps.
- Maestro `.maestro/11_admin/ad09_create_quotation.yaml`.
- Mockups (approved December 6th, 2026): `m4-03-quotation-builder.html` (design D and the phone stepper), the `m2-10-lead-detail.html` Quotations card.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listQuotations` | `leadId`, `pageSize` 50 | rows for AC-1 |
| `previewQuotation` | the create body, finished services only (Q3 A) | lines, subtotal, discount, total; `costTotal`, `margin`, `unitCost` (super admin); 400 |
| `createQuotation` | `leadId`, `type`, `travelStartDate`, `validUntil` when set, `discount`, `notes`, `items` (a price only when typed) | 201 detail; 400, 404 |
| `getQuotation`, `updateQuotation` | id; the changed fields only | detail with each line's `choices`; 400, 404, 409 |
| `getLead` | as today | the request facts for AC-2 |
| `listAdminTrips`, `getAdminTrip`, `listAdminHotels`, `getAdminHotel`, `listAdminVehicles` | `q`, not archived, published or not (Q2 A) | the pickers; departures and room types |

## Data and transaction behavior

- Create and save refetch the lead's quotations, the quotation and the lead (its status and history change).
- Preview saves nothing. Only the latest answer shows. A saved draft sends no preview until something changes (AC-10).
- Prices, line totals, totals and the looked-up rate come only from the API. A price is sent only when staff typed it.
- The children line of a split trip is not a service: its trip service holds the child price.
- Dates are calendar dates (`formatCalendarDate`), money through `formatPKR`. Buttons are off while their request runs.

## Authorization behavior

| Role | Lead card, Create quotation | New and draft pages | Cost and margin |
| --- | --- | --- | --- |
| Super admin, admin | every lead | yes | super admin only |
| Sales | their own leads | their own leads' quotations (the API answers 404 for others) | no |
| Operations, accounts | no lead pages (M2-05) | the 403 card: "Your role can read quotations but not make them." (the read view: M4-11) | no |

The routes are noindex. Hiding a button is not security: the API checks every request.

## Error behavior

| Case | Shows |
| --- | --- |
| 400 on preview or save | each message under its field (for example "The discount cannot be more than the subtotal", "No rate for Deluxe double on December 4th, 2026", "Choose an active room type"); on save also "Please check the marked fields." and focus on the first |
| 404 lead on the new page (missing, archived, not theirs) | "Lead not found" with Back to leads |
| 404 quotation | "Quotation not found": "It may be on a lead that is not yours, or the link is wrong." |
| 409 on save | "Only a draft quotation can be changed" with Reload |
| Save fails (500, network) | toast "We could not save the quotation": "Your changes are still here. Check your connection and try again."; the form is kept |
| Lead card | loading; "No quotations yet"; "We could not load the quotations." with Try again |
| 401 | `/login?next=` with the page's URL, as M2-05 |

## Observability behavior

No new logging. No names, phones, prices or notes in logs or the console; no console errors.

## Assumptions

- Leaving with unsaved changes gives no warning (as M2-07 Q2 A). Cancel goes back to the lead page.
- Departures offered: scheduled ones, today or later. A lead's past or cancelled departure is left empty.
- "Add a service" turns off at 50 services (the API's limit).

## Decisions (owner, December 8th, 2026)

- Q1 B: two specs; status, Duplicate, the read view and the list come in `M4-11-quotation-status-and-list`.
- Q2 A: the pickers offer every trip, hotel and vehicle that is not archived, published or not.
- Q3 A: finished services are totalled; an unfinished one shows "Not priced yet" until its choices are made.
- Q4 A: hotel nights are the lead's days minus 1 and vehicle days the lead's days (1 when the lead has no days).

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | Component (MSW) | `LeadQuotations.test.tsx` | rows and links; Create quotation; empty, loading, error |
| AC-2 | Unit | `quotation-builder.test.ts` | values from the lead and the draft; bodies; only changes |
| AC-2 | Component (MSW) | `NewQuotation.test.tsx` | filled in from the lead; General becomes Custom; Cancel |
| AC-3, AC-7 | Unit | `quotation-steps.test.ts`, `quotation-rules.test.ts`, `quotation-answers.test.ts` | steps; checks; first marked field; API fields |
| AC-3, AC-4 | Component | `QuotationBuilder.test.tsx`, `QuotationStepper.test.tsx` | one step open with summaries; add, open and remove services; stepper Back and Next |
| AC-5 | Component (MSW) | `ServiceFields.test.tsx` | rate hint; typed price sent; Use the rate |
| AC-6 | Hook (MSW) | `use-quotation-preview.test.ts` | one request after the pause; latest answer wins |
| AC-7, AC-8 | Component (MSW) | `QuotationTotals.test.tsx` | 400 on fields; failure and Try again; cost for super admin only |
| AC-9 | Component (MSW) | `NewQuotation.test.tsx` | request body; busy; toast; page opens |
| AC-10 | Component (MSW) | `EditQuotation.test.tsx` | filled in; saved totals; only changes sent; Save off when unchanged |
| Roles | Component | both page tests | 403 card for operations and accounts |
| AC-1, AC-9, AC-10 | Maestro | `ad09_create_quotation.yaml` | from a new lead, add an extra, see the total, create, save draft (needs the test API; not run yet) |

Each test was seen failing first (missing module or behavior), then passing. On December 8th, 2026: 277 test files, 1,707 tests; lint, typecheck and format check clean.
