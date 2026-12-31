# M9-02 Readable ids in addresses

Status: implemented (December 31st, 2026)
Approved: December 31st, 2026 (owner, in chat: "keep suggestions, approved", the recommended answer to every question)
Repo: web
Related spec: API `M9-02-readable-ids` (merged December 31st, 2026, API pull request #112)
Drafted: December 31st, 2026, from `docs/milestones/M9-owner-requests.md` (M9-02, web part)
Notes: `docs/specs/M9-02-readable-ids-notes.md` (why, and the places that need care)

## Goal

Staff and customers see `/admin/hotels/pine-park-shogran` instead of `/admin/hotels/6124bc8a-...`. Every page with an item in its address uses that item's readable id.

## Non-goals

- Saved data and requests that send an item's id keep the long id.
- Reviews and staff have no readable id, so `/admin/reviews?id=` stays long.
- Quotation share links (`/q/...`) stay long and random on purpose: they open without signing in.
- No way to type a slug for hotels and vehicles (API Q1 A).
- Google Contacts (M9-03) is its own slice, although its operations arrive with the same client update.

## Readable addresses

| Page | New address |
| --- | --- |
| Destination, trip, trip costs | `/admin/trips/hunza`, `/admin/trips/hunza/costs` |
| Hotel, vehicle | `/admin/hotels/pine-park-shogran`, `/admin/transport/toyota-hiace` |
| Lead, its edit page, new quotation | `/admin/leads/TV-2611-58`, `/admin/quotations/new?leadId=TV-2611-58` |
| Quotation (staff, customer) | `/admin/quotations/QT-2026-0001`, `/account/quotes/QT-2026-0001` |
| Vendor | `/admin/vendors/TVN-001` |
| Trip run and its expenses | `/admin/trip-runs/TR-2026-0001/expenses/EX-2026-0001` |
| Booking request (staff, customer) | `/admin/bookings?id=BR-2026-0001`, `/account/bookings/BR-2026-0001` |
| My trips, one plan | `/account/itineraries?trip=QT-2026-0001-hunza` |

A lead is still shown as `TV 2611.58`. Only its address uses dashes.

## Acceptance criteria

- AC-1 Given any link or button that opens a page in the table, when it is pressed, then the address has the readable id.
  This includes links from one item to another, such as a quotation to its lead or a report row to its trip run.
- AC-2 Given a new item or a copied quotation, when it is saved and its page opens, then the address has the readable id.
- AC-3 Given an old link with a long id, when it is opened, then the same page opens and the address changes by itself to the
  readable id.
- AC-4 Given a page opened by its readable id, in capital or small letters, then everything on it works as today: edit,
  archive, photos, rates, notes, status, PDF, costs, expenses, payments and staff.
- AC-5 Given a readable address, when something is saved that needs the item's id, such as a quotation for a lead or a trip's
  cost results, then the long id is sent.
- AC-6 Given a trip or destination page, when staff change its slug and save, then the page stays open, the address shows the
  new slug, and a reload works.
- AC-7 Given an expense opened under another trip run's address, then "not found" shows, as today, for both kinds of id.
- AC-8 Given a signed-out person who opens a readable address, when they sign in, then they land on that page.
- AC-9 Given the Trip runs and Booking requests lists, when staff search `TR-2026-0004` or `BR-2026-0007`, then the item is
  found. The search boxes read "Number, title or customer" and "Number, name, email or phone".
- AC-10 Given the lists and pages of booking requests (staff and customer), trip runs and expenses, then each item shows its
  number as small grey text.

## Affected modules

- Link helpers in `src/lib/auth/index.ts` and `src/lib/account.ts`, and every list, page and form that uses them.
- `src/app/admin`: destinations, trips, hotels, transport, leads, quotations, vendors, trip runs, bookings, reports, dashboard.
- `src/app/(public)/account`: overview, quotes, bookings, itineraries, payments.
- Generated client, regenerated first from the API's `main`. Test data gets the new `slug` and `number` fields.
- `docs/reference/full-test-flow.md`: one step for readable addresses. No new package.

## API contract

No new operation is used. In the operations these pages already call:

| Where | What is used |
| --- | --- |
| `{id}` in the address of the ten kinds of item | the readable id or the long id |
| Hotel and vehicle answers | new `slug` |
| Trip run, booking request and expense answers | new `number` |
| Answers that name another item | its `slug`, `number`, `leadNumber` or `code` |
| Trip run and booking request searches (`q`) | also finds the number |

## Data and transaction behavior

- Request bodies and list filters send long ids, taken from the loaded item and never from the address (AC-5).
- After a save, the open page and the lists refresh as today (M9-05), whichever id opened the page.
- Lists keep their filters and page in the address as today (Q3).

## Authorization behavior

No change. Readable ids are easy to guess, so the API still checks the role and the owner on every request.
A customer who tries another customer's `BR-2026-0002` sees the same "not found" page as for a number that does not exist.

## Error behavior

- Unknown or mistyped id: the page's own "not found" state. The API now answers `404` where it answered `400`.
- Everything else as today.

## Observability behavior

No new events. Error reports and the visitor log must not gain customer names: the readable ids hold none.

## Dependencies

The API's M9-02 must be live before this slice is merged. An older API would refuse every readable address.

## Decisions

Owner, December 31st, 2026:

- Q1 A: an old address changes by itself to the readable one.
- Q2 A: the new numbers show in lists and on pages; no mockup, the owner looks at the built pages.
- Q3 A: list filters keep the long id in the address.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 | unit | `src/lib/auth/index.test.ts`, `src/lib/account.test.ts` | each kind of address, the lead's dashes |
| AC-1, AC-2 | component | each list's, detail page's and form's test | the link or new page has the readable id |
| AC-3, AC-4 | hook | `src/hooks/pages-by-address.test.tsx` | 13 pages, by the old long id and by the readable id in small letters |
| AC-4 to AC-7 | hook | `src/hooks/use-item-by-address.test.ts` | data under the long id; a slug change; another run's expense |
| AC-3 | component | `quotes/[id]/page.test.tsx`, `MyTrips.test.tsx` | the customer's old links change to the number |
| AC-8 | unit | `src/proxy.test.ts` | readable addresses go to sign-in and back |
| AC-9, AC-10 | component | trip run, booking request and expense tests | search text, numbers shown |
| all | browser | 375 and 1280 px | each page in the table opened from its list |

Red: 33 of 77 tests in the hook and link files failed first, because the address and the links kept the long id; then 2 for
the customer's quote page. Green: see `docs/PROGRESS.md` for the full run.

Browser: the built site with a stand-in API that holds the test data. All 22 staff and 4 customer addresses, a slug change with
reload, list clicks and sign-in passed; the changed pages were looked at in 375 and 1280 px. The real API was not used.

Found on the way: My bookings (`/account/bookings`) answered 500 on the built site since M5-05, because the server page read a
list from a browser-only file. Fixed here; `src/app/server-pages.test.ts` guards every server page.
