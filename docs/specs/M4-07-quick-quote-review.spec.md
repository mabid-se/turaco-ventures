# M4-07 Quick quote stepper and "Quick quote" tag

Status: implemented
Repo: web
Related spec: API `M4-11-quick-quote-required-fields` (built, merged in PR #82) and `M4-13-quick-quote-rules` (Q1 A; built and merged December 7th, 2026). Web `M1-05` (hotel and vehicle dialog) and `M1-06` (request-a-quote page), both replaced here; `M4-09-m4-mockups` Q8, Q10.
Approved: December 7th, 2026 (owner, in chat: "1 a, 2 a - approved")
Drafted: December 7th, 2026. Notes: `M4-07-quick-quote-review-notes.md`.

## Goal

A guest asks for a quote in four short steps, on `/request-quote` or in a dialog behind every quote button. Staff see these website requests marked "Quick quote" so they know to call back.

## Non-goals

- The contact form (`/contact`): unchanged; its messages get no tag.
- Staff lead forms (M4-02) and quotations (M4-03 on).
- Analytics: `quote_request_sent` stays with M7-03 (M1-06 Q4).
- API changes: API `M4-13-quick-quote-rules` (Q1 A).

## Acceptance criteria

AC-1 Four steps
Given `/request-quote` or the quote dialog
When it opens
Then it shows four numbered steps: What you need, When and who, About you, How we reach you. One step shows at a time; finished steps show a tick and can be reopened.

AC-2 Step 1, what you need
Given step 1
When the guest picks A trip, A hotel or Transport
Then one searchable list shows for it: "Which trip", "Which hotel" or "Which vehicle", with the "not sure" choice last, as the mockup (UI states).

AC-3 Step 2, when and who
Given step 2
When it opens
Then it shows the date fields for the step 1 choice (UI states), Adults (1 or more) and Children (0 or more, hint "Under 10.").

AC-4 Steps 3 and 4, about you
Given steps 3 and 4
When they open
Then step 3 has Your name, Phone (WhatsApp) with country code and Email (optional); step 4 has Your city and "How should we contact you?" (WhatsApp, Call), both required, a Note (optional), the spam check and "Send request".

AC-5 Next checks the open step
Given an open step with a missing or bad field
When the guest presses Next or Send request
Then that step's fields show inline errors, "Please check the marked fields." shows, focus moves to the first error and nothing is sent.

AC-6 Send
Given a valid step 4
When the guest presses "Send request"
Then one `createQuoteRequest` request runs (button "Sending…", busy); a retry sends the same `submissionKey`; on 201 the steps are replaced by "Thank you, we have your request" with a short summary.

AC-7 Outcomes
Given the answer
When it is 409, 429, 400 with field errors, or a failure
Then: 409 shows "We already have this request" with the item and date; 429 the "too many requests" alert with WhatsApp; 400 opens the step of the first named field and marks it; a failure shows the toast "We could not send your request" and keeps every answer.

AC-8 Where the dialog opens
Given any "Request a quote" button on the site (not the footer link)
When the guest presses it
Then the dialog opens: with that trip (and the departure, from a departure row), hotel or vehicle chosen on their pages and cards; empty everywhere else (Q2 A). Below 640 px it is a sheet from the bottom.

AC-9 The page keeps its links
Given a link to `/request-quote` (the footer, Instagram, ads, WhatsApp), with or without `?need=` and `trip=`, `hotel=` or `vehicle=`
When it opens
Then the same stepper shows on the page, filled in from the link, beside "What happens next" and "Prefer to talk?".

AC-10 "Quick quote" tag
Given a lead with source Website and request trip, hotel or transport
When it shows in the inbox (table rows, phone cards), on the board (cards, split-view rows and panel) or on the lead page header
Then an outline badge "Quick quote" shows. A contact-form message (request general) or a staff-added lead has none.

## UI states

| Part | Shows |
| --- | --- |
| Step 1 "not sure" choices | Trip: "My own trip, or not sure yet". Hotel and vehicle: "Not sure, suggest one" |
| Step 2, trip | Departure (the trip's dates, or "My own dates"); "Around when? (optional)" for own dates or no trip: left empty, no date is sent (Q3) |
| Step 2, hotel / transport | "Around when?" (a calendar date, from today) and Nights / Days |
| Sent | "One of our team will contact you on WhatsApp at <phone>, usually within a day." (Call: "calls you") |
| Failed | Toast "We could not send your request": "Your details are still here. Try again, or send them on WhatsApp." |
| Footer | Back and Next end the step (not sticky), so the WhatsApp button never covers Next |

## Affected modules

- `src/app/(public)/request-quote` and its `_components`: the stepper replaces the two-step form.
- `src/app/(public)/_components/quote-dialog`: the stepper in a dialog replaces the M1-05 hotel and vehicle form.
- Quote buttons: `SiteHeader` (and `MobileMenu`), trip `PriceCard`, `TripCta`, `TripDepartures`, hotel and vehicle results,
  `DestinationHotels`, and the home, destination, about, contact and listing buttons (Q2 A).
- `src/hooks` (quote form state), `src/lib/quote-*` (rules, request body); old two-form helpers removed.
- The tag: `src/lib/leads.ts` and the inbox, board and lead page `_components`.
- Motion as DESIGN.md "Motion" (step change). Maestro `08_request_quote`, `06_hotels`, `07_transport` flows updated.
- Mockup: `m4-07-quick-quote.html` (approved December 6th, 2026); tag in `m2-09`, `m4-01`, `m2-10`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `createQuoteRequest` `POST /api/v1/public/quote-requests` | `requestType`, the item, dates, `adults`, `children`, name, phone, email, `city`, `preferredContact`, `notes`, Turnstile, honeypot, `submissionKey` | 201; 400 field errors; 409; 429 |
| Public trip, hotel and vehicle lists | as today (`getQuoteOptions`) | the step 1 lists and departures |
| `listLeads`, `getLead` | as today | `source`, `requestType` for the tag |

Run `npm run generate:type` after API M4-13 is merged: the web's types still mark `city` and `preferredContact` optional. A "not sure" choice sends no trip, hotel or vehicle; days, rooms and vehicle count are left out (Q1 A).

## Data and transaction behavior

- `submissionKey` is made once a form fill and kept for retries; a new fill after "Sent" gets a new one.
- Answers survive Back, Next and reopening a step; closing the dialog clears them.
- The page's lists are server-loaded every five minutes, as today; the dialog uses the same lists.
- Hotel check-out is the check-in plus the nights (a calendar date, not a total). Nothing is priced on the web.

## Authorization behavior

The form is public (guests and signed-in customers). The tag shows to every role that sees leads (M2-05); the API decides what each role sees.

## Error behavior

As AC-5 and AC-7. A list that fails to load: "We could not load every option. Tell us in the notes, or ask on WhatsApp." (as M1-06). Spam check unavailable: the WhatsApp alert and Send off, as today.

## Observability behavior

No new events. No names, phones, emails, cities or notes in logs or the console; a failed send logs only the operation and status in development, as today.

## Decisions (owner, December 7th, 2026)

- Q1 A: API `M4-13-quick-quote-rules` lets website requests say "not sure" and leave out days, rooms and vehicle count. This slice is built after it.
- Q2 A: every "Request a quote" button opens the dialog; only the footer link and outside links go to the page.
- Q3 (API M4-13 Q1 A): a trip's date is optional. A guest who does not know when leaves "Around when?" empty; the web never fills in a date (not today, not any other). Hotel and transport dates stay required.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Component | four steps; ticks; reopen a finished step; heading focused on change |
| AC-2 | Component | cards switch the list; "not sure" last |
| AC-3 | Component | trip departure vs own dates; trip date optional, none sent when empty; Nights / Days; children hint |
| AC-4 | Component | step 3 and 4 fields; email optional; city and contact required |
| AC-5 | Component | Next with errors: inline, alert, focus, no request |
| AC-6 | Component (MSW) | request body; busy; same `submissionKey` on retry; sent summary |
| AC-7 | Component (MSW) | 409, 429, 400 opens the right step, failure toast keeps answers |
| AC-8 | Component | header empty; trip, departure, hotel, vehicle chosen |
| AC-9 | Component | page prefill from the URL; help column |
| AC-10 | Component (MSW) | tag on website trip/hotel/transport leads only, in each view |
| AC-6, AC-9 | Maestro | `rq01`: four steps on `/request-quote` and send; `ht01`, `tp01`: a card opens the dialog |

Built December 8th, 2026. Red first for each part: `quick-quote.test.ts` and `quick-quote-request.test.ts` (modules
missing), `QuickQuote.test.tsx`, `QuoteDialog.test.tsx`, then the page, card and AC-10 tests (`Unable to find ... Quick
quote`). Green: 263 test files, 1621 tests; lint, typecheck and format check clean. Removed: the M1-05 dialog, the M1-06
form and their rules; `quote-form.ts` and `quote-page.ts` keep only what the staff lead form uses.
