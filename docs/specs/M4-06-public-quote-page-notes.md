# M4-06 notes

Research trail and owner Q&A for `M4-06-public-quote-page.spec.md`.

## Findings while drafting (December 9th, 2026)

- The generated client has `getPublicQuote` (`GET /api/v1/public/quotes/{token}`): 200 `PublicQuoteDto`, 404, 429. No
  API change is needed. Amounts are whole PKR; `issuedOn`, `travelStartDate` and `validUntil` are calendar dates.
- API M4-06: every status can be shared (Q2 A); a link keeps working after `validUntil` and shows `expired` (Q4 A);
  unknown, replaced and archived tokens all answer 404 `Quote not found`; the answer carries `Cache-Control: no-store`.
- Mockup `m4-05` (approved December 6th, 2026, round 4): badges Valid, Draft, Accepted, Declined, Expired ("keeps Valid
  and Declined as drawn"); states Loading, Not found, Too many. "Ask on WhatsApp" replaced a longer label that did not
  fit at 375 px. +92 305 3554532 is WhatsApp only (never a `tel:` link); +92 330 5978097 takes calls.
- The accepted line in the mockup has a date ("on November 17th, 2026"), but `PublicQuoteDto` has no accepted date: Q1.
- The mockup draws only "A trip" for "Quotation for"; the hotel, transport and custom wording in the spec is new.
- The mockup has no state for a 500 or a network failure; the spec adds one in the style of the trip page's error part.
- `robots.ts` already disallows `/q/` (M1-07); the page adds its own noindex like `/admin` and `/account`.
- Next hides the message of a server-side error in production, so `error.tsx` cannot tell a 429 from a 500. The page
  draws the 429 band itself; only other failures reach the error part.
- The page is loaded on the server (no-store), like the trip pages. The API's per-IP limit (60 a minute) then counts the
  web server's requests, not each visitor's. Fine for today's traffic; revisit in M7 if the limit is ever hit.
- The "Not found" WhatsApp button cannot name a quote number (there is none), so it opens WhatsApp with no message.

## Questions and answers

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Accepted date on the page | A no date; B API adds it first | A | B (owner: "can we add in api alongside?"; then "can we do both the date and filter in api alongside?"): API `M4-14-quote-decided-date-and-lead-filters` adds `decidedOn` |
