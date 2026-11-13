# M1-04 Trips list and detail - question and answer notes

Date: November 13th, 2026
Related spec: `docs/specs/M1-04-trips-list-and-detail.spec.md`

## Q&A decisions

1. **Filtering and paging the trips list**
   - Owner response: "if total items in the list (returned by api) are 100 or greater then ... we will call the API for every filter and sorting; if the count is under 100 then sorting and filtering stay client-side. Pagination must be applied and on the frontend use infinite scrolling."
   - Checked: the list API pages (`page`, `pageSize` up to 50, `meta.total`; no `next` field) in `src/types/schemas.ts`.
   - Final decision: page mode under 100 trips, API mode from 100; infinite scroll with a "Show more trips" button in both. In API mode the price sort and chip counts are hidden (the API has neither). Spec AC-3, AC-4.
2. **Sort by**: "keep suggestion". Next departure (default), Price: low to high, Popularity. Spec AC-3.
3. **"Custom trip" chip**: "keep suggestion". A link to the quote form, not a filter. Spec AC-3.
4. **Weekday on each itinerary day**
   - Owner response: the weekly pattern (1-day trips leave Saturday; 2-day trips Friday night, days Saturday and Sunday; 3-day trips Thursday night, days Friday to Sunday; 4- to 7-day trips Friday night, days from Saturday). Day 0 is the overnight drive from Lahore (leaves 9 to 10 pm) and is not counted in the days. The departure date is the day the bus leaves.
   - Final decision: show "Day 0, Thursday night", "Day 1, Friday", worked out from the departure dates, only when every upcoming departure starts on the same weekday. Spec AC-6, AC-7.
5. **Departure rows**: "option a". Seats left at five or fewer, "Full" with "Ask on WhatsApp", the row's own price when it differs. Spec AC-7.
6. **Destination card without a photo**: "keep suggestion". A map-pin icon. Spec AC-8.
7. **Departure cities** (raised by the owner): a Lahore trip passes Islamabad and picks up there, so a trip should hold several departure cities. Added as a TODO in the API repo's `docs/reference/open-items.md`; this slice shows the one `startCity`.
