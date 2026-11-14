# M1-06 Request a quote form - question and answer notes

Date: November 14th, 2026
Related spec: `docs/specs/M1-06-request-quote-form.spec.md`

## Q&A decisions

1. **Hotel request without a listed hotel**
   - Question: the Fairy Meadows page has no partner hotels but offers "Request a quote" (`need=hotel&destination=fairy-meadows`); the API rejects a hotel request without a hotel ("Choose at least one hotel"). (a) An API slice first lets a hotel request name a destination and no hotel; (b) send such visitors to a trip request; (c) leave it to WhatsApp.
   - Owner response: "keep suggestion but must be noted in api docs (to implement it)".
   - Final decision: (a). The API slice `M1-09-hotel-request-by-destination` is built first and `openapi.json` synced before this slice. It is noted in the API repo (`docs/milestones/M1-public-api-and-lead-capture.md` and `docs/PROGRESS.md`). The hotel form gets a "Destination" field and "Let us choose a hotel". Spec AC-5, AC-8, AC-10, Non-goals, API contract.
2. **"Somewhere else, or not sure yet"**
   - Question: the API needs a trip, a destination or a destination text. What happens when the visitor's place is not in the list?
   - Owner response: "api must have 2 fields i.e. destination other_destination. destination will get the value from the destinations dropdown. Plus an additional field if destination is not listed then give the input field where user can write. (if not available in api repo then mention in docs)".
   - Final decision: the API already has both fields: `destinationId` (the dropdown) and `destinationText` (the place the visitor writes, up to 200 characters), so no API change. Choosing "Somewhere else, or not sure yet" shows "Where would you like to go? (optional)"; the typed text is sent as `destinationText`, or "Not sure yet" when it is blank. Spec AC-3, AC-8.
3. **Departure and start date**
   - Question: hide the start date while a departure is chosen, and leave full departures out of the list.
   - Owner response: "explain"; after the plain-words example (the Naran trip on October 29th and November 12th; a full October 29th): "keep suggestion".
   - Final decision: while a departure is chosen, "Start date" is hidden (no conflicting second date) and shows again for "Other dates (private trip)"; full departures are left out of the list (the trip page shows them with "Ask on WhatsApp"). Spec AC-4.
4. **The `quote_request_sent` analytics event**
   - Question: leave it to `M7-03-error-tracking-and-analytics`, or add a `trackEvent` helper now that does nothing until M7.
   - Owner response: "keep suggestion".
   - Final decision: left to M7-03; this spec names the moment it fires (the thank-you message). Spec Non-goals, Observability.
5. **Starting and pickup cities**
   - Question: the mockup lists Karachi; the transport dialog of M1-05 does not. Add Karachi to the one shared list.
   - Owner response: "fill the gap. as we won't say no to any customer, we can depart trips from Karachi or even every city of pakistan. (it depends the client will travel from Karachi to islamabad by air, train or road)".
   - Final decision: one shared city field for "Starting from" (this form) and "Pickup city" (the M1-05 transport dialog): Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Faisalabad, Multan, Quetta, then "Other city", which shows a required "Which city?" input (up to 120 characters) sent as `startCity`. The hint says "We can start from any city in Pakistan." Karachi is plain "Karachi" (no airport promise, because the guest may come by air, train or road). The API's `startCity` is already free text, so no API change. Spec AC-3, AC-8, Affected modules.

## Owner's steps (November 14th, 2026)

1. Answer Q3 (done).
2. Approve the spec (Status: approved).
3. Build the API slice `M1-09-hotel-request-by-destination` (its own spec in the API repo), then sync `openapi.json` here (`npm run generate:type`).
4. Build this slice.
