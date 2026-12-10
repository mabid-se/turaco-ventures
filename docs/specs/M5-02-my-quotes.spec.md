# M5-02 My quotes

Status: implemented
Repo: web
Related spec: API `M5-01-me-quotes`, `M5-06-link-earlier-leads-to-account` AC-8 (both built). Web `M4-06` (public quote page), `M5-01` (account frame), `M5-10` (mockups).
Drafted: December 10th, 2026.
Approved: December 10th, 2026 (owner, in chat: "1 (M5-03) a, 2 (m5-05) a, 3 (m5-06) b. Approved.")

## Goal

A signed-in customer lists the quotations sent to them, opens one in the same layout as the public quote page, and downloads its PDF. A quote request they send while signed in is tied to their account.

## Non-goals

- No accepting or declining from the account; staff record the answer (API M5-01 non-goal).
- No share link, no staff data (cost, margin, vendors).
- Drafts and archived quotations never show (the API leaves them out).

## Acceptance criteria

AC-1 List
Given `/account/quotes`, when it loads, then it shows "6 quotations, newest first" and, from 1024 px, a table: Number, For (Trip, Hotel, Transport), Status, Issued, Travel date, Valid until, Total.
Below 1024 px each quote is a card with the same facts. A row or card opens `/account/quotes/[id]`.

AC-2 Status words
Given the list or the detail, then statuses read as the public page: Valid (sent), Accepted, Declined (rejected), Expired.

AC-3 Pages
Given more than 20 quotations, when the customer moves pages, then the page is kept in the URL (`?page=2`) and "Showing 21 to 26 of 26" shows.

AC-4 Detail
Given `/account/quotes/[id]`, when it loads, then it shows the `m4-05` content in the account frame: number and status, "Your trip", travel date, prepared for, valid until, what is included with prices, notes, terms and the total panel.

AC-5 Status line
Given an accepted, declined or expired quote, then a line above the content explains it (UI states). A valid quote shows none.

AC-6 Download PDF
Given the detail, when the customer presses "Download PDF", then the PDF downloads as `QT-2026-0031.pdf` while the button shows "Downloading…" and is off. On a phone it opens or saves as the browser does.

AC-7 Contact
Given the detail, then "Ask on WhatsApp" (with the quote number in the message) and "Call +92 330 5978097" show under the total.

AC-8 Signed-in quote request
Given a signed-in customer, when they send the quick quote or contact form, then it is sent with their session, so the API links the lead to their account (API M5-06 AC-8). Guests send as today.

AC-9 Empty, loading, error
Given no quotations, then "No quotes yet" with "When we prepare a quotation for you, it shows up here." and "Get a quote".
Loading shows skeleton rows; a failure shows "We could not load your quotes" with "Try again".

AC-10 Not found
Given an id that is not theirs, a draft or unknown, when the detail loads, then "Quote not found" shows: "This quotation is not in your account. It may belong to another account, or the link is old." with "All quotes".

## UI states

| Part | Shows |
| --- | --- |
| Accepted | "You accepted this quotation on December 9th, 2026" / "We will contact you about the booking and the advance payment." |
| Declined | "This quotation was declined on December 9th, 2026" / "Message us on WhatsApp if you would like a new one." |
| Expired | "This quotation expired on December 15th, 2026" / "Prices may have changed since then. Message us on WhatsApp and we will send a new one." |
| PDF failed | toast "We could not download the PDF" / "Please try again in a minute." |
| Motion | DESIGN.md: rows fade in; detail fades in; none with reduced motion |

## Affected modules

- New `src/app/(public)/account/quotes/page.tsx` and `[id]/page.tsx` (with `loading`, `not-found`), route-local list components.
- The public quote content (`q/[token]/_components`: `PublicQuote`, `QuoteStatusNote`, `QuoteTotal`) moves to `src/app/(public)/_components/quote/` so both routes use it.
- `src/hooks`: my quotes list and detail, PDF download; `use-quote-request.ts` and `use-contact-form.ts` (AC-8); MSW handlers.
- `src/lib/constants.ts`: the My quotes tab goes live.
- Mockup (approved December 10th, 2026): `m5-02-my-quotes.html`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `listMyQuotes` | `page`, `pageSize` 20 | rows (`id`, `number`, `status`, `type`, `issuedOn`, `travelStartDate`, `validUntil`, `total`), `meta` |
| `getMyQuote` | `id` | the public quote fields, `decidedOn`; 404 |
| `getMyQuotePdf` | `id` | PDF file; 404 |
| `createPublicQuoteRequest`, `createPublicContactLead` | bodies as M4-07, M1-02 | unchanged; sent with the session when signed in |

## Data and transaction behavior

- Read only; query keys shared with the M5-01 overview. Page in the URL.
- The PDF is fetched once per press; the button is off while it runs.
- Every amount and the shown status come from the API.
- AC-8: signed-in posts go through the site's own `/api/v1` path, which carries the session cookie.

## Authorization behavior

Customers only, own quotations (API M5-01 AC-1). Staff are sent to Profile (M5-01 AC-3). Signed out: `/login?next=`. Noindex.

## Error behavior

| Case | Shows |
| --- | --- |
| List fails | AC-9 error with "Try again" |
| 404 detail | AC-10 |
| 400 (bad id in the URL) | AC-10 |
| PDF fails or network down | UI states toast |
| 401 | `/login?next=` with the page's URL |

## Observability behavior

No new logging. No quote numbers, names or prices in logs or the console; no console errors.

## Assumptions

- Page size 20, as the admin lists.
- AC-8 needs no API change: API M5-06 AC-8 reads the optional session on both public form routes.

## Implementation notes

- Only the shared quote body moved: `QuoteContent`, `QuoteStatusNote` and `QuoteTotal` now live in `src/app/(public)/_components/quote/`. `PublicQuote` keeps the share page's own band in `q/[token]`.
- The declined line shows its date whenever the API sends `decidedOn`, on the share page too (mockup `m5-02`).
- The detail page reads the quote on the server (`getMyQuote`, with the session cookie forwarded), so 404 and 400 use Next's `not-found`. Pages change through `router.push('?page=N')`.
- AC-8: one helper, `usePublicApi()` in `use-me.ts`, picks the client when a form is sent: the session client if signed in, the API origin for a guest or when the session can't be read. Its tests are in `use-me.test.ts`, not in the form hooks' test files.
- My quotes joins the account tabs and the header menu. A missing travel date shows "Not set" in the table.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-3, AC-9 | Component (MSW) | `account/quotes/_components/MyQuotes.test.tsx` | table, cards, status words, pages through the URL, one page; empty, loading, error and Try again |
| AC-1, AC-3 | Page | `account/quotes/page.test.tsx` | band, My quotes tab current, page from the URL, bad page is 1, staff to Profile |
| AC-4, AC-5, AC-7, AC-10 | Page (MSW) | `account/quotes/[id]/page.test.tsx` | content with cookie; status line per status; PDF, WhatsApp, call; 404 and 400 not found; staff |
| AC-6 | Component (MSW) | `_components/quote/DownloadQuotePdf.test.tsx` | one request, file name, busy, failed toast, network down |
| AC-8 | Unit (MSW) | `src/hooks/use-me.test.ts` | session client when signed in (a quote request arrives on the page's origin); API origin for a guest or unreadable session |
| AC-4 | Component, page | `q/[token]/_components/PublicQuote.test.tsx`, `q/[token]/page.test.tsx` | public page unchanged after the move |
| AC-1 | Component | `AccountTabs.test.tsx`, `SiteHeader/AccountMenu.test.tsx` | My quotes tab and menu item |

Red (December 10th, 2026): the four new test files failed on their missing modules; `use-me.test.ts` failed 3 (`usePublicApi` not a function); the signed-in quote request went to the API origin (MSW unhandled); `AccountTabs.test.tsx` failed 2 and `AccountMenu.test.tsx` failed 1 (no My quotes).

Green (December 10th, 2026): the slice's files pass (23 tests in `account/quotes`, 18 in the hooks); full run 298 files, 1936 tests passed; `npm run lint` and `npm run typecheck` clean.
