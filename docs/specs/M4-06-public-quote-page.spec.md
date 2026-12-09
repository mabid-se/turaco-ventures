# M4-06 Public quote page

Status: implemented
Repo: web
Related spec: API `M4-06-share-link-and-public-quote` (built), API `M4-14-quote-decided-date-and-lead-filters` (`decidedOn`; built first, Q1 B). Web `M4-04-quotation-sharing` (makes the link), `M4-08-dashboard-insights` (built in the same go).
Drafted: December 9th, 2026, to be built in one go with M4-08 (owner). Notes: `M4-06-public-quote-page-notes.md`.
Approved: December 9th, 2026 (owner, in chat: "approved run prompt b").
Decisions (owner, December 9th, 2026): Q1 B: the API adds the accepted date (`decidedOn`) in `M4-14`, before this slice.

## Goal

A customer opens the link staff sent (`/q/[token]`) on their phone, without signing in, and reads the quotation: services, prices, total, validity and terms, with one tap to ask on WhatsApp or call.

## Non-goals

- No accept or decline button, no "viewed" tracking, no PDF download (the PDF route is staff-only).
- No change to how links are made or replaced (M4-04). No customer account view of quotes (M5).
- The mockup's "Mockup only" state switch is not built.

## Acceptance criteria

AC-1 Read the quote
Given a valid link, when anyone opens `/q/<token>`, then the page shows the band (number, status badge, "Prepared for Hamza Iqbal · issued November 16th, 2026"), "Your trip", "What is included", "Notes", "Terms" and the Total card.
It shows only what the API sends: no lead number, phone, email, costs or staff names.

AC-2 Services and totals
Given the quote's lines, then each shows its description, "2 × PKR 45,000" and its line total.
The Total card shows Subtotal, Discount ("- PKR 3,000") and Total exactly as the API sends them; the page adds nothing up.

AC-3 Status lines
Given the status, then the badge and the line above "Your trip" follow the Status table (UI states). A sent quote shows "Valid" and no line.

AC-4 Ask or call
Given any loaded quote, then "Ask on WhatsApp" opens WhatsApp to +92 305 3554532 with "Assalam o Alaikum, about my quotation QT-2026-0014", and "Call +92 330 5978097" opens the phone.

AC-5 Wrong or old link
Given a token the API answers 404 for (unknown, replaced or archived), then the page shows "Quote not found" ("This link may be old or mistyped, or a newer link replaced it. Message us and we will send you the right one.") with "Ask on WhatsApp" and "Go to the home page", and the response is a 404.

AC-6 Too many requests
Given the API answers 429, then the page shows "Too many requests" ("Please wait a minute, then load the page again.") with "Load again", which loads the page again.

AC-7 Server or network failure
Given the API answers 500 or cannot be reached, then the page shows "We could not load your quotation" ("Check your connection and try again.") with "Try again".

AC-8 Never stored
Given a link was replaced, when the old link is opened again, then the page asks the API again (never a cached copy) and shows AC-5.

AC-9 Not for search engines
Given any `/q/` page, then it carries noindex and the title "Quotation QT-2026-0014 | Turaco Ventures" ("Quotation | Turaco Ventures" when not found); robots.txt already disallows `/q/`.

## UI states

| Status (API) | Badge | Line above "Your trip" |
| --- | --- | --- |
| `sent` | Valid | none |
| `draft` | Draft | "This is a draft" "Prices may still change. We will send you the final quotation." |
| `accepted` | Accepted | "You accepted this quotation on November 17th, 2026" (`decidedOn`; without it, no date) "We will contact you about the booking and the advance payment." |
| `rejected` | Declined | "This quotation was declined" "Message us on WhatsApp if you would like a new one." |
| `expired` | Expired | "This quotation expired on <validUntil>" "Prices may have changed since then. Message us on WhatsApp and we will send a new one." |

| Part | Shows |
| --- | --- |
| Your trip | Quotation for (Trip: "A trip", Hotel: "A hotel stay", Transport: "Transport", Custom: "A custom package"), Travel date, Prepared for, Valid until |
| Empty parts | No travel date, notes or discount: that row or section is left out |
| Total card | "Prices in Pakistani rupees. Valid until December 1st, 2026.", then the two buttons; sticky beside the services from 1024 px, below them on phones |
| Loading | The band and card shapes as grey blocks ("Loading your quotation") |
| Layout | The public header, footer and floating WhatsApp button, as every public page |
| Motion | DESIGN.md: sections fade up on load; none with reduced motion |

## Affected modules

- New route `src/app/(public)/q/[token]` with its page, loading, not-found and error parts and route `_components`.
- `src/lib/api/public.ts`: a loader for the public quote.
- `src/lib/constants.ts`: the quote's WhatsApp message.
- Maestro: a step in `.maestro/11_admin/ad09_create_quotation.yaml` that opens the copied link.
- Mockup (approved December 6th, 2026): `m4-05-public-quote.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `getPublicQuote` | path `token`, no sign-in | 200 `number`, `status`, `type`, `issuedOn`, `customerName`, `travelStartDate`, `validUntil`, `decidedOn` (API M4-14), `items[]`, `subtotal`, `discount`, `total`, `notes`, `terms[]`; 404; 429 |

## Data and transaction behavior

- The page is drawn on the server on every visit, never cached (the API also sends `no-store`).
- Dates are calendar dates (`formatCalendarDate`); money goes through `formatPKR`. Totals are the API's.
- Read only: the page sends nothing.

## Authorization behavior

Anyone with the link, signed in or not, sees the same page. The 43-character token is the only key; the API decides what is shown.

## Error behavior

As AC-5, AC-6 and AC-7. A token that is not 43 URL-safe characters still goes to the API, which answers 404.

## Observability behavior

A failed load logs only the operation and status, as the other public pages. Never the token, name or prices; no console errors.

## Assumptions

- The page loads on the server, so the API's per-visitor limit sees the web server, as for the trip pages (notes).
- The 429 band is drawn by the page itself, not the error part, because Next hides server error details in production.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2 | Component | `PublicQuote.test.tsx` | band, sections, lines, totals as sent; no staff data |
| AC-3 | Component | `PublicQuote.test.tsx` | badge and line for each status; accepted with and without `decidedOn` |
| AC-4 | Component | `PublicQuote.test.tsx` | WhatsApp link with the number; call link |
| AC-1, AC-5 to AC-8 | Page (MSW) | `q/[token]/page.test.tsx` | loads on each visit; 404 not found; 429 band; 500 throws for the error part |
| AC-5 | Page | `q/[token]/page.test.tsx` | not-found message and both buttons |
| AC-6 | Page (MSW) | `q/[token]/page.test.tsx` | Too many requests; Load again opens the same page |
| AC-7 | Page | `q/[token]/page.test.tsx` | error page message; Try again |
| AC-9 | Page | `q/[token]/page.test.tsx` | noindex and title |
| AC-1 | Maestro | `ad09_create_quotation.yaml` | open the copied link signed out (needs the test API) |

Red (December 9th, 2026): the page and component tests failed to import the missing route and `getPublicQuote`.

Green (December 9th, 2026, full local run with both slices): 290 test files, 1,875 tests; lint, typecheck and format check clean. Maestro not run (needs the test API).

Implementation notes:
- Every AC-5 to AC-7 test sits in `q/[token]/page.test.tsx`; the 429 band is drawn by the page itself, because Next hides a server error's details from `error.tsx` in production.
- The page is `force-dynamic` (no cache, AC-8); `connection()` cannot run in Vitest.
- Motion: the sections fade in as the content swaps in (the app has no scroll-reveal utility before M8).
- `ad09_create_quotation.yaml` opens the copied link; the page needs no sign-in, so the flow does not sign out.
