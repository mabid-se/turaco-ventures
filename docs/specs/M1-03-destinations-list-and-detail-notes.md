# M1-03 Destinations list and detail - question and answer notes

Date: November 13th, 2026
Related spec: `docs/specs/M1-03-destinations-list-and-detail.spec.md`

## Q&A decisions

1. **"Get a quote" on the hotel cards**
   - Question: the destination page shows the shared hotel card, whose "Get a quote" button opens a quote dialog (bottom sheet on phones). That dialog belongs to M1-05, which also sends the hotel quote request (`submissionKey`, 409 and 429). What should the button do before M1-05 exists: (a) link to the quote form, (b) build the dialog in M1-03, or (c) leave the button out?
   - Owner response: "keep your suggestion but it must be updated for M1-05"
   - Simple answer: a visitor on the Naran page taps "Get a quote" on Riverside Hotel and lands on the quote form with Naran and that hotel filled in. The card keeps its final shape, so M1-05 only swaps what the button does. Hotels have no slug in the API, so the link carries the hotel id.
   - Final decision (recommended): a link to `/request-quote?need=hotel&destination=<slug>&hotel=<hotel id>`. M1-05 must replace it with the quote dialog on every hotel card, the destination page's included; recorded in the spec's Non-goals and in the M1-05 item of `docs/PROGRESS.md`. Spec Decision 1, AC-9.

2. **Filtering the destinations list**
   - Question: (a) load the whole list once and filter in the browser, with the filter in the URL, or (b) ask the API again on every change with `q` and `region`?
   - Owner response: "keep your suggestion"
   - Simple answer: a visitor on a weak phone signal types "hun" or taps "Gilgit-Baltistan" and the cards change at once, with no waiting for the API. The chip counts ("Gilgit-Baltistan 3") come from the same list, and the link (`/destinations?q=hunza&region=gilgit_baltistan`) can be shared on WhatsApp and opens with the same filter. This fits while there are fewer than about 200 destinations; M1 has about ten.
   - Final decision (recommended): the list is loaded once on the server (every page, `pageSize=50`) and filtered on the page; `q`, `region` and `sort` live in the URL through `router.replace`. Spec Decision 2, AC-3, Data and transaction behavior.

3. **"Sorted by popularity" and sorting**
   - Question: the mockup's results line says "Sorted by popularity. Prices are on each trip.", but the API sorts by the order staff set, then by name. Keep the line, or show only "Prices are on each trip."?
   - Owner response: "sort by popularity, sort by price sort by date/upcoming"
   - Simple answer: the visitor picks the order from a "Sort by" control. Popularity (the default) is the order staff set in the API, since M1 has no measured popularity; Price puts the destination with the cheapest trip first; Next departure puts the one with the earliest upcoming trip first. Destinations with no price or no date go last. So that the order makes sense, the cards also show "From PKR 16,500" and "Next: December 3rd, 2026" when they are known (new compared with the mockup).
   - Final decision: a "Sort by" select with Popularity, Price: low to high, and Next departure; `sort=price` or `sort=departure` in the URL (left out for Popularity; an unknown value means Popularity); "Clear filters" also resets the sort. Spec Decision 3, AC-2, AC-3.

4. **Where the list's price and next departure come from** (raised by answer 3)
   - Question: the destination list item has no price and no departure date, and a trip in the trips list names only its first destination. (a) Work them out on the web from the trips list, or (b) first add `fromPrice` and `nextDepartureDate` to the destination list item in a small API slice?
   - Owner response: "keep your suggestion"
   - Simple answer: with (a) the page reads the trips list once and gives each destination the cheapest price and earliest date of the trips that start there. The catch: the "Naran, Babusar & Fairy Meadows" trip counts for Naran only, so Fairy Meadows gets no price or date from it and sorts after the others. The "Every Thursday" badge already works this way (M0-16), and nothing is saved, so the "never calculate totals to be saved" rule is kept.
   - Final decision (recommended): option (a), through `getTripSummaries()` in `src/lib/api/public.ts` (badge, lowest price and earliest departure per destination slug). If the trips call fails, the cards show without them and the price and date sorts keep the API's order. A later API change can switch to option (b) without changing the page. Spec Data and transaction behavior, AC-2, AC-3.

## Approval

- The owner approved the spec on November 13th, 2026 ("approve the specs").
