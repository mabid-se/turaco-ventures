# M9-10 Hide service prices from customers

Status: implemented
Approved: December 29th, 2026 (owner, in chat: "keep suggestions - approved")
Repo: web
Related spec: API `M9-10-quotation-pdf-design` (AC-9, built, not live yet); changes web `M4-06` AC-2 and `M5-02` AC-4
Drafted: December 29th, 2026, from `docs/milestones/M9-owner-requests.md` (M9-10, web slice 1 of 2)

## Goal

A customer who opens a quotation sees the names of the services and one total, never the price of a service.
This goes live before the new API, which no longer sends those prices and would break today's page.

## Non-goals

- The title, day-by-day plan, persons and price a person on these pages, and the plan in the quotation form: web slice 2.
- The PDF: the API draws it (see Decisions, Q1).
- Staff pages: the quotation builder, preview and saved quotation keep every price, subtotal and discount.
- The approved mockups `m4-05` and `m5-02`: they are updated with slice 2, when the whole page changes.

## Today

| Part of the page | Shown now | After this slice |
| --- | --- | --- |
| Each service | Name, "2 × PKR 45,000", PKR 90,000 | Name only |
| Total card | Subtotal, discount, total | Total only |

## Acceptance criteria

- AC-1 Given a share link, when the page opens, then "What is included" lists every service name in the API's order,
  with no price and no quantity.
- AC-2 Given a share link, when the page opens, then the Total card shows the API's total, with no subtotal and no
  discount, even when the quotation has a discount.
- AC-3 Given a signed-in customer, when they open one of My quotes, then AC-1 and AC-2 hold there too.
- AC-4 Given the current API, which still sends the prices, when either page opens, then they are not in the page's
  source either.
- AC-5 Given the new API, which sends no service price, quantity, subtotal or discount, when either page opens, then it
  looks the same as with the current API, with no error and no "PKR NaN".
- AC-6 Given a screen reader, when it reaches the list of services, then the list is called "Services", not "Services and prices".
- AC-7 Given any quotation, then the rest of both pages is as before: status line, trip facts, notes, terms, the
  "Valid until" line, Download PDF, WhatsApp and call.
- AC-8 Given a staff member, when they open or build a quotation, then they see the same prices as before.

## Affected modules

- `src/app/(public)/_components/quote`: the services list and the Total card, shared by both pages.
- Pages: `/q/[token]` and `/account/quotes/[id]`. The My quotes list and the account overview already show only the total.
- `src/test/handlers`: a sample answer of the new API.
- `docs/reference/full-test-flow.md` (both repos): step 7.5 also checks that no service price shows.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `GET /api/v1/public/quotes/{token}` | the link's token | of each service only `description`; `total` |
| `GET /api/v1/me/quotes/{id}` | the quotation's id | the same |

Both APIs send these two fields. The generated client is not updated here: it must describe the API that is live. Slice 2 updates it.

## Data and transaction behavior

Read only; loading and caching stay as they are. The total is the API's figure, never added up in the web.

## Authorization behavior

No change: anyone with the link opens the share page, and a customer opens only their own quotations.
Until the new API is live, someone who calls the API directly with a valid link can still read the prices. Only the new API closes that.

## Error behavior

No change to the loading, not found, "Too many requests" and failure screens.

## Observability behavior

No new events or logs; prices are never logged.

## Release order

1. This slice goes live. 2. The API's M9-10 and M9-12 go live together. 3. Web slice 2.

## Decisions

Owner, December 29th, 2026:

- Q1 A: Download PDF stays on My quotes. Until the new API is live its PDF still shows service prices, so the API goes live soon after this slice.
- Q2 A: the Total card has the heading "Total" with the large amount right under it, and no second "Total" label.

## Assumptions

- No quantity either ("4 ×" for a hotel): the approved API spec removes it, so showing it now would only last until then.
- A customer who was given a discount no longer sees it on the page. This also follows the approved API spec.
- Names show as the API sends them, so a trip with children still has two lines, "(adults)" and "(children)".
- Notes show as staff typed them. A price typed in the notes is still visible to the customer.

## Test evidence

Plan:

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-2, AC-6 | component | `src/app/(public)/q/[token]/_components/PublicQuote.test.tsx` | names only; total only, with a discount; list name |
| AC-3 | page | `src/app/(public)/account/quotes/[id]/page.test.tsx` | the same on My quotes |
| AC-4 | page | both page tests, and the page source in a browser | no service price in the HTML |
| AC-5 | page | both page tests | the new API's answer gives the same content |
| AC-7 | component, page | the existing tests of both pages | still pass |
| AC-8 | component | the existing `src/app/admin/quotations` tests | pass unchanged |
| AC-1 to AC-3 | browser | 375 and 1280 px | both pages looked at |

Result, December 29th, 2026:

- RED: 7 failed, 32 passed (39) in the three test files above: no list named "Services", "Total" found twice, prices in the
  HTML, and different content with the new API's answer.
- GREEN: 39 passed. Full run: 404 test files, 3,046 tests. Lint, typecheck, format check and build clean.
- Browser: a production build against a stand-in API that sent the current and the new answer. Both pages at 375 and 1280 px
  show the names and one amount, PKR 186,500, with the same text for both answers and no sideways scroll. The page source
  holds no service price, subtotal or discount. Not checked against the real API.
