# M9-02 Readable ids in addresses: notes (web)

Drafted December 31st, 2026. Request: `docs/milestones/M9-owner-requests.md`, M9-02. API spec and notes:
`api: docs/specs/M9-02-readable-ids.spec.md` and `m9-02-readable-ids.notes.md`.

## Checked on December 31st, 2026

- API `main` (`638839f`) has M9-02 and M9-03. Its `openapi.json` removes no operation and adds three for M9-03
  (`/admin/leads/{id}/google-contact`), which this slice does not use.
- Not checked: whether Render has deployed it. The build session must check before the merge.
- The lead address has dashes because `src/proxy.ts` skips addresses with a dot (API notes).

## Places that need care

- **Expense page:** `useExpense` compares the expense's `tripRun.id` with the id in the address. With `TR-2026-0004` in the
  address it would always say "not found". It must accept the run's long id or number, in any letter case (AC-7).
- **Trip costs preview:** `useTripCostPreview` puts the address id in the request body as `tripId`. It needs the long id (AC-5).
- **A lead's quotations:** the list filter `leadId` takes only the long id, so it must come from the loaded lead.
- **Query keys:** a page opened by its readable id and the same item loaded elsewhere by its long id are two cache entries. A
  hook that writes a saved item into the cache must write to the entry the page reads. The M9-05 rule refreshes both.
- **Slug change (AC-6):** the open page asks again by the old slug after the save and would get `404`. The address and the
  page's id must move to the new slug first.
- **My trips:** the key is `<quotation>-<trip slug>`. Old links with the quotation's long id must still match (AC-3).
- **Booking requests dialog:** `/admin/bookings?id=` is a page address too, though it is not in the API notes' list.
- **Maestro:** no flow has an id written in it.

## The questions as asked

Answered December 31st, 2026: "keep suggestions, approved", so A for all three.

- Q1 Someone opens an old bookmark with a long id. A: the address changes by itself to the readable one. B: it stays long.
- Q2 A customer calls about a booking request, but no page shows its number. A: show the `BR-`, `TR-` and `EX-` numbers as
  small grey text. B: only in the address.
- Q3 Filtering a list by a trip or a person puts a long id in the address. A: leave it, because the API filters take only
  long ids and people have no readable id. B: change it, after another API slice.
