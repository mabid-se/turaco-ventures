# M4-03 notes

Research trail and owner Q&A for `M4-03-quotation-builder.spec.md`.

## Findings while drafting (December 8th, 2026)

- The generated client already has every quotation operation (list, preview, create, read, update, status, duplicate,
  PDF, share link, WhatsApp text) and no `level` (API M4-10 is in the web's types). No API change is needed.
- Pickers: `listAdminHotels` gives only `roomTypeCount`, so room types come from `getAdminHotel` once a hotel is
  picked; `listAdminTrips` has no departures, so they come from `getAdminTrip`. `content:read` is every staff role in
  the API, so sales may call them. The add-lead form uses the public (published only) lists instead: Q2.
- Preview answers lines without ids or positions; a trip with a child price and children comes back as two lines
  (`(adults)`, `(children)`). The web maps answers back to its services in order. Errors name `items.<n>` by the sent
  order.
- API M4-03 implementation note: an update re-prices every line only when it sends `items` or `travelStartDate`.
  Sending services only when one changed keeps a duplicate's or older draft's prices (AC-10).
- A saved line's `choices` is the sent line; the children line of a split trip has `choices: null`.
- A new quotation moves a New or In discussion lead to Quoted, with a history note (API M4-03 AC-4): the lead is
  refetched after create.
- Scope: the milestone line names line items, rates and live totals. Round 3 of M4-09 also mocked the read view, the
  status buttons, Duplicate (`m4-03`) and the list (`m4-04`, "built in web M4-03 or M4-04"). Together that is about
  15 criteria, over the 10 a spec should hold: Q1.
- The `m4-03` header comment names the status route `POST .../status`; the API has `PATCH .../status`
  (`changeQuotationStatus`). For M4-11; the generated client decides.
- The admin menu shows built pages only (M2-08 Q7), so the Quotations menu item comes with the list page.

## Questions and answers (December 8th, 2026)

Owner's reply: "1 b, 2 a, 3 a, 4 a - approved". Spec approved the same day.

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Scope of this slice | A one spec with status, Duplicate and the list; B two specs, new `M4-11-quotation-status-and-list` | B | B |
| Q2 | Unpublished items in the pickers (a hotel operations added but has not published) | A every item not archived; B published only, as the add-lead form | A | A |
| Q3 | A service not finished yet (hotel picked, room not) | A total the finished ones, "Not priced yet" on it; B totals wait for every service | A | A |
| Q4 | Nights and days filled in from the lead (5 days) | A 4 nights, 5 days, 1 without days; B left empty | A | A |
