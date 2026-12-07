# M4-07 notes

Research trail and owner Q&A for `M4-07-quick-quote-review.spec.md`.

## Findings while drafting (December 7th, 2026)

- The web's generated types are older than API PR #82: `CreateQuoteRequestDto` there still has `city?` and
  `preferredContact?`. The API's `openapi.json` lists both as required.
- Today the site has two quote forms: the two-step `m1-08` page form (M1-06; city optional, sent only when filled) and
  the M1-05 hotel and vehicle dialog (no city field at all). Once API M4-11 is deployed, every dialog request and every
  page request without a city gets `400`. M4-11's release note says the web must follow right away.
- API rules (`public-leads.logic.ts`) that the `m4-07` fields do not cover:
  - trip: needs a trip, destination or destination text ("Choose a trip or destination"), and days or both dates
    ("Add the number of days or both travel dates");
  - hotel: needs check-in and check-out, a hotel or a destination, and rooms (per hotel or overall);
  - transport: needs a pick-up date, days or an end date, and at least one vehicle with a count of 1 or more.
  This is Q1.
- Quote buttons today: the header, trip `PriceCard`, `TripCta` and `TripDepartures` link to `/request-quote`; hotel and
  vehicle results (and `DestinationHotels`) open the M1-05 dialog. Other links: home hero, destination pages, about,
  contact, `ListingCta`, `ContactStrip`. This is Q2.
- The "Quick quote" tag needs no API change (M4-09, owner's choice A): website source plus a trip, hotel or transport
  request.

## Owner's answers (December 7th, 2026)

"1 a, 2 a - approved".

- Q1 A: a new API slice, `M4-13-quick-quote-rules`, relaxes the website rules: a trip, hotel or vehicle may be "not
  sure", and days, rooms and the vehicle count may be left out. Rejected: B (the web invents 1 room, 1 vehicle and
  "Not sure yet", which staff could take for the guest's answer) and C (more fields than the approved mockup).
- Q2 A: the home, destination, about, contact and listing "Request a quote" buttons open the dialog empty; the footer
  link and outside links keep the page.
- Flagged in the reply: until M4-07 ships, the live forms do not always send `city` (the M1-05 dialog never does), so
  API M4-11 refuses them once deployed. Suggested a small fix to the current forms first.

## Owner answer, trip date (December 7th, 2026, from API `M4-13-quick-quote-rules` Q1)

- "how can we add an arbitary value, adding today is not good approach", then "make the date optional then. record it
  in both api and web docs".
- Q3 (API M4-13 Q1 A): a trip request's date is optional. The trip "Around when?" field is optional: left empty, the
  request sends no `travelStartDate` and the lead is saved with an empty date. Neither repo ever fills in a date.
  Hotel ("Around when?" and Nights) and transport ("Around when?" and Days) stay required, as the API's date rules.
