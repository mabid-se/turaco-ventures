# M1-06 Request a quote form

Status: approved
Repo: web
Related spec: API `M1-04-quote-request-and-contact`, `M1-05-quote-request-response-and-add-ons-note` and `M1-08-public-listing-and-quote-parity` (all done; `POST /api/v1/public/quote-requests`, `GET /api/v1/public/destinations`, `GET /api/v1/public/trips`, `GET /api/v1/public/trips/{slug}`, `GET /api/v1/public/hotels`, `GET /api/v1/public/vehicles`). The hotel request without a listed hotel needs the API slice `M1-09-hotel-request-by-destination` first (Decision Q1). Builds on web M0-02 (format helpers), M0-03 (API client), M0-05 (form fields), M0-15 (Turnstile environment; the production key check carried here), M0-16 (requirements alignment), M0-17 (the updated `m1-08` mockup), M1-02 (`Breadcrumb`, `PhoneField`, `ChoiceField`, `TurnstileWidget`, `use-turnstile`, the contact form's send and Sonner toast), M1-03 and M1-04 (the quote links with `need`, `destination`, `trip`, `departure`, `category`; `loadAllPages`) and M1-05 (`use-quote-request`, `src/lib/quote-form.ts`, `src/lib/contact-details.ts`, `DateField`, `PreferredContactField`, the quote dialog's fields and outcomes), and on the approved mockup `m1-08-request-quote.html` (M0-11, revised in M0-17).
Drafted: November 14th, 2026 (Prompt A). Answers to Q1 to Q5 recorded November 14th, 2026 (notes `docs/specs/M1-06-request-quote-form-notes.md`). Approved: November 15th, 2026 (owner). Implemented: November 15th, 2026; every automated check passes, AC-12's visual, Maestro and timed checks wait for the owner.

## Goal

Build `/request-quote` from the approved `m1-08` mockup: a two-step quote form for guests (step 1 "What you need" with a trip, a hotel or transport, prefilled from the link the visitor came from; step 2 "Your details" with spam protection) that sends one `POST /api/v1/public/quote-requests` per fill and replaces itself with the thank-you message on the same page, with the duplicate (409), too-many-requests (429), field-error and failure states. The slice also adds the build check, carried from M0-15, that stops a Vercel Production build without a real Turnstile site key.

## Non-goals

- No thank-you route: the message replaces the form in place (owner, October 25th, 2026).
- No account, login or saved requests (M5). The form is the same for guests and signed-in visitors.
- No price, total or availability: the form asks for a quote only, and nothing is calculated to be saved.
- No several hotels or vehicles in one request: the form chooses at most one hotel and one vehicle (the API accepts lists; the mockup offers one of each).
- No analytics tool: the web has none until M7. The `quote_request_sent` event is left to `M7-03-error-tracking-and-analytics` (Decision Q4); it fires when the thank-you message shows (AC-9).
- No Open Graph image, sitemap or structured data (M1-07). This slice sets the title, description and canonical URL only.
- No change to the hotel and vehicle quote dialogs of M1-05, apart from the shared city field of Decision Q5 (the transport dialog's "Pickup city" gains Karachi and the other cities, and "Other city" with "Which city?") and the shared pieces this slice extends without a change in their behaviour.
- No change to `docs/design/mockups`. The mockup's "Mockup only" state switch is not built.
- No API change in this slice. The hotel request without a listed hotel (Decision Q1) is the API slice `M1-09-hotel-request-by-destination`, built first in the API repo; this slice starts after its `openapi.json` is synced (`npm run generate:type`).

## Acceptance criteria

AC-1 (Page frame and metadata)
Given `/request-quote`,
When it renders,
Then it shows the navy title band of `m1-08` under the overlay header (breadcrumb Home / Request a quote, h1 "Request a quote", the intro "Tell us what you need. It takes about two minutes, needs no account and costs nothing. We reply on WhatsApp or by phone."), the form section (a visually hidden h2 "Quote request form") and the help column (`aside` named "Help": "What happens next" with the three numbered steps "We read your request" / "A real person, not a bot.", "We check hotels and transport" / "For your dates and group size.", "You get a quote in PKR" / "On WhatsApp or by phone. No payment until you confirm."; "Prefer to talk?" with "WhatsApp +92 305 3554532" (`WHATSAPP_LINK`) and the call link to +92 330 5978097 (`CALL_LINK`, the only `tel:` link)). The page exports the title "Request a quote | Turaco Ventures", the mockup's description "Tell us your trip, hotel or transport plans and get a quote in PKR on WhatsApp or by phone. Two minutes, no account, no payment." and the canonical URL `/request-quote`, and is indexable. `/request-quote` is in `OVERLAY_HEADER_ROUTES`.

AC-2 (Prefill from the link)
Given a link from another page,
When the form opens,
Then it reads the URL once: `need` (`trip`, `hotel`, `transport`; missing or unknown means `trip`) chooses the request; `destination=<slug>` chooses that destination; `trip=<slug>` chooses that trip, sets the destination to the trip's first destination (`primaryDestination`) when the visitor's link has none, and sets "Number of days" to the trip's `durationDays`; `departure=YYYY-MM-DD` with a trip chooses the matching departure (AC-4); `category=<api value>` chooses "Who is travelling"; `hotel=<id>` and `vehicle=<id>` choose that hotel or vehicle. A value that matches nothing in the lists is ignored without an error. The links the site already makes keep working unchanged: the landing's custom trip tile (`need=trip&category=custom`), the destination page (`need=trip&destination=<slug>`, `need=hotel&destination=<slug>`, `need=trip&category=custom&destination=<slug>`), the trip page (`need=trip&trip=<slug>`, `&departure=<date>`) and the hotels and transport pages (`need=hotel`, `need=transport`). The URL is not rewritten while the visitor types.

AC-3 (Step 1, a trip)
Given "What do you need?" is "A trip" (the three choices "A trip" / "Group or custom trip", "A hotel" / "Rooms only", "Transport" / "A vehicle with a driver", as radio cards),
When the visitor fills step 1,
Then the fields are: "Destination" (required: "Choose a destination", every published destination by name, then "Somewhere else, or not sure yet"; choosing it shows "Where would you like to go? (optional)" (placeholder "For example Shimshal or Kumrat Valley", up to 200 characters, "Use at most 200 characters"), Decision Q2), "Trip (optional)" ("No specific trip", then every published trip as "<title> (<n> days)" or "(1 day)"), "Departure date" (AC-4), "Start date" (the shared `DateField`, optional, days before today on the Pakistan calendar cannot be picked) with the checkbox "Not decided yet" (checked: the date is cleared and the field disabled, no date is sent), "Number of days" (required), "Adults" (default 2), "Children (under 12)" (default 0), "Who is travelling (optional)" ("Choose one", then the seven categories with the names of `TRIP_CATEGORY_ITEMS` and "Custom trip"), "Starting from" (the shared city field of Decision Q5: Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Faisalabad, Multan, Quetta, then "Other city", which shows "Which city?" (required, up to 120 characters: "Enter your city", "Use at most 120 characters"); hint "We can start from any city in Pakistan."; Islamabad by default, or the chosen trip's `startCity`: the matching city, or "Other city" with that name typed) and "Add a hotel or transport (optional)" with "Hotel" ("Let us choose", then every published hotel grouped by its destination's name) and "Transport" ("Let us choose", then every published vehicle as "<name> (<type name>, up to <capacity>)"). Choosing a trip sets the destination to the trip's first destination and the days to its `durationDays` (the visitor can change both). Errors: "Choose a destination, or "Somewhere else, or not sure yet"", "Enter the number of days" (empty), "Enter 1 to 365 days", "Choose a date from today on", "Enter 1 or more adults", "Enter 0 or more children". If the destinations or trips could not be loaded, the field shows only what loaded ("Somewhere else, or not sure yet" always works) and the line "We could not load every option. Tell us in the notes, or ask on WhatsApp." appears above the fields.

AC-4 (Departures of the chosen trip)
Given a trip of type `scheduled` or `both` is chosen,
When its departures are loaded (`GET /api/v1/public/trips/{slug}` from the browser, one TanStack query per trip slug),
Then "Departure date" lists "Choose a date", every `scheduled` departure with free seats as "<formatCalendarDate> (<weekday>)" ("October 29th, 2026 (Thursday)"), and "Other dates (private trip)", with the hint "This trip leaves on fixed dates. Choose one, or ask for your own dates."; full departures are left out (Decision Q3). With a departure chosen the start date field is hidden (Decision Q3) and the request carries `departureId` and that date; with "Other dates (private trip)", or for a `flexible` trip, or for a trip with no listed departures, the start date field shows instead. A link's `departure=<date>` that matches a listed departure chooses it; one that matches none (gone, full or wrong) leaves "Choose a date", puts the date in "Start date" when it is not in the past, and shows "We could not find a departure on <date>. We kept it as your start date and will confirm the dates with you." While the trip loads the select is disabled with "Loading dates…"; if it fails, the select is hidden and the start date shows with "We could not load the dates of this trip. Choose a start date, or ask on WhatsApp."

AC-5 (Step 1, a hotel or transport)
Given "A hotel" or "Transport" is chosen,
When the visitor fills step 1,
Then:
- Hotel (Decision Q1, needs API `M1-09-hotel-request-by-destination`): "Destination" (required, the same field as for a trip, with "Somewhere else, or not sure yet" and its text; prefilled from `destination=<slug>`, or from the destination of a linked `hotel=<id>`; error "Choose a destination, or "Somewhere else, or not sure yet""), then "Hotel" ("Let us choose a hotel" first and by default, then the published hotels of the chosen destination; only "Let us choose a hotel" for a destination with no listed hotels or for "Somewhere else", with the line "We have no listed hotels here yet. We will find one for you."), then the M1-05 hotel fields and rules unchanged ("Room type" with "Let us choose" first, only when a listed hotel with room types is chosen; "Rooms"; "Check-in"; "Check-out"; "Adults"; "Children (under 12)"). Changing the destination clears a hotel of another destination.
- Transport: "Vehicle" (required: "Choose a vehicle", every published vehicle as "<name> (<type name>, up to <capacity>)"), then the M1-05 vehicle fields and rules unchanged ("Vehicles", "Pickup city", "Start date", "Days", "Adults", "Children (under 12)"). Error "Choose a vehicle".
- Switching between "A trip", "A hotel" and "Transport" keeps what was typed for each, and only the chosen request's fields are checked and sent.
- If the hotels could not be loaded, "Hotel" offers only "Let us choose a hotel" and the request still works. If the vehicles could not be loaded (or none are published), the field is replaced by "We could not load the vehicles right now." (or "No vehicles are listed yet.") with "Ask on WhatsApp", and "Continue" stays disabled-looking for a transport request (`aria-disabled`), because the API needs a vehicle.

AC-6 (Two steps)
Given the form,
When the visitor moves between the steps,
Then a step indicator (`ol` named "Steps": "1 What you need", "2 Your details", the current step with `aria-current="step"`, a done step with a check) and the polite line "Step 1 of 2: what you need." / "Step 2 of 2: your details." show where they are. "Continue" checks step 1 only: with errors it stays, shows "Please check the marked fields." at the top of the step and moves focus to the first invalid field; without errors it shows step 2 and moves focus to its heading "Your details". "Back" returns to step 1 with every value kept and focus on the step 1 heading "What do you need?". Step 2's values are kept when the visitor goes back and forth. Pressing Enter in a step 1 field acts as "Continue", never as a send.

AC-7 (Step 2, your details and spam protection)
Given step 2,
When the visitor fills it,
Then it shows "So we can send your quote. We never share your number." and the fields of the contact form (M1-02) and the dialogs (M1-05): "Your name", "Phone" (the shared `PhoneField`; "Other countries" opens the code input; hint "Pakistani or international number. We reply on it."), "How should we contact you?" (WhatsApp by default, or Call), "Email (optional)", "Your city (optional)" (up to 120 characters, "Use at most 120 characters") and "Notes (optional)" (placeholder "Budget, special requests, anything we should know", up to 2,000 characters), with the same rules and messages; the honeypot and the Turnstile widget work as in M1-02 (dummy token without a key outside production; a production build without the key shows the "unavailable" notice with WhatsApp and sends nothing). "Send request" with "No payment now." next to it; invalid fields show inline with "Please check the marked fields." and focus on the first.

AC-8 (One request per fill)
Given a valid form,
When the visitor presses "Send request",
Then one `POST /api/v1/public/quote-requests` is sent through `use-quote-request` (never two at once; the button becomes "Sending…" with `aria-disabled`), with:
- Trip: `requestType: 'trip'`, `destinationId` (a listed destination) or `destinationText` (the "Where would you like to go?" text trimmed, or "Not sure yet" when it is blank; Decision Q2), `tripId` when a trip is chosen, `departureId` and `travelStartDate` (the departure's date) when a departure is chosen, otherwise `travelStartDate` when a start date is chosen, `days`, `category` when chosen, `startCity` (the chosen city, or the "Which city?" text trimmed), `hotels: [{ hotelId }]` and `vehicles: [{ vehicleId }]` only when an add-on is chosen.
- Hotel: a listed hotel sends the M1-05 body (`toQuoteRequest`): `requestType: 'hotel'`, `hotels: [{ hotelId, roomTypeId?, rooms }]`, `travelStartDate` (check-in), `travelEndDate` (check-out), the people, and no top-level `rooms`. "Let us choose a hotel" (API `M1-09-hotel-request-by-destination`, Decision Q1) sends `requestType: 'hotel'`, the destination (`destinationId`, or `destinationText` as for a trip), the top-level `rooms`, `travelStartDate`, `travelEndDate` and the people, and no `hotels`.
- Transport: the M1-05 body with the vehicle's id from the "Vehicle" field and `startCity` from the shared city field (the M1-05 dialog sends the typed city the same way).
- All: `adults`, `children`, `name`, `countryCode`, `phoneNumber`, `preferredContact`, `turnstileToken`, `website`, `submissionKey`, and `email`, `city` and `notes` only when filled. Dates are `YYYY-MM-DD` calendar dates.
- `submissionKey` is made once for the fill and kept for every retry (a failure, a 429, "Change details", Back and Continue), so a retry after a dropped connection never creates a second lead; "Send another request" starts a new fill with a new key.

AC-9 (Thank-you message)
Given the API answers 201,
When the answer arrives,
Then the step indicator and the form are replaced in place by the status "Thank you, we have your request" (focus moves to the heading) with "We will contact you on WhatsApp at <phone> with your quote in PKR. No payment now." (Call: "We will call you at <phone> with your quote in PKR. No payment now."), the summary "Your request" (a `dl`: "Request" Trip / Hotel / Transport; "Trip", "Destination", "Hotel" or "Vehicle" as chosen; "Start date", "Departure" or "Check-in" and "Check-out" through `formatCalendarDate`, or "Not decided yet"; "Days" when sent; "People" as "2 adults" / "2 adults, 1 child"; "Contact" as "WhatsApp, +92 300 1234567"), the API's `addOnNote` when it sends one ("This request does not include hotels or vehicles; they are optional add-ons."), "Spotted a mistake? Tell us on WhatsApp and we will correct it.", "Chat on WhatsApp" (`WHATSAPP_LINK`), "Send another request" (clears every field to its default, a new submission key, step 1, focus on its heading) and "Browse trips" (`/trips`). The summary repeats only what the visitor sent and shows no price. The window scrolls the message into view.

AC-10 (Other answers)
Given the request has been sent,
When the API answers otherwise,
Then:
- 409: the status "We already have this request" (focus on the heading) with "You have already asked <about what> from this phone number. We are working on it and will contact you, so there is no need to send it again.", where <about what> is "for this trip on October 29th, 2026", "for this trip", "about <destination> on <date>", "about <destination>", "about this hotel for the same check-in date", "about hotels in <destination> for the same check-in date" or "about this vehicle for the same start date"; "Message us on WhatsApp", "Change details" (step 1 with every value kept, focus on its heading) and "Browse trips". Nothing new is saved.
- 429: step 2 stays with every value, and the alert "You have sent several requests in the last hour. Please try again later, or send your request on WhatsApp." (with a WhatsApp link) shows at its top; "Send request" stays available.
- 400 with field errors: each known field shows the API's message inline (step 1: `destinationId` and `destinationText` on "Destination", `tripId` on "Trip", `departureId` on "Departure date", `travelStartDate` on "Start date" or "Check-in", `travelEndDate` on "Check-out", `days`, `category`, `startCity`, `adults`, `children`, `hotels.0.hotelId` on "Hotel" (trip add-on or hotel request), `hotels.0.rooms` and `rooms` (Let us choose a hotel) on "Rooms", `hotels.0.roomTypeId`, `vehicles.0.vehicleId` on "Vehicle" or "Transport", `vehicles.0.vehicles`; step 2: `name`, `countryCode` and `phoneNumber` on the phone, `email`, `city`, `notes`; `turnstileToken` and `website` as "The security check failed. Please try again."). If any error is on step 1, the form goes back to step 1 and focuses the first; otherwise it focuses the first on step 2.
- Any other failure (network, 5xx, a 400 without known fields): a Sonner toast "We could not send your request" with "Your details are still on the page. Try again, or send them on WhatsApp.", "Try again" (sends the same fill again) and "WhatsApp"; every value kept.
- After every answer the Turnstile token is reset (a token works once).

AC-11 (No test site key on the live site)
Given a Vercel Production build (`VERCEL_ENV=production`),
When `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is missing or is one of Cloudflare's test keys (`1x00000000000000000000AA`, `2x00000000000000000000AB`, `3x00000000000000000000FF`, or any key of the form `<1|2|3>x` followed by zeros),
Then `npm run build` fails with "NEXT_PUBLIC_TURNSTILE_SITE_KEY must be the real Turnstile site key in Vercel Production (see docs/reference/deployment.md)". Local builds, CI (with the test key in the `e2e` job) and Vercel previews (no key) build as before.

AC-12 (Visual match, E2E and repo checks)
Given `npm run dev` with the local API and its starter content,
When `/request-quote` is screenshotted at 375 px and 1280 px in light and dark with step 1 for each request, step 1 with errors, step 2, the 429 alert, the thank-you message and the duplicate message (skill `visual-check`),
Then it matches `m1-08` (with the differences under Assumptions), with no sideways scroll and no console errors or hydration warnings. The Maestro smoke flow `.maestro/08_request_quote/rq01_request_quote_smoke.yaml` (opens `/request-quote?need=trip`, chooses "Somewhere else, or not sure yet", enters the days, continues, fills name and phone, sends, then sees either "Thank you, we have your request" or "We could not send your request") passes locally and in CI (which has no API). A visitor on a phone can open a trip from `/trips`, press "Request a quote" and send it in under two minutes (M1 acceptance criterion; timed once by hand and recorded). `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, and no hand-written file is over 200 lines.

## Affected modules

- Route, new: `src/app/(public)/request-quote/page.tsx` (metadata, `revalidate = 300`, the title band, `Suspense` around the form, the help column; passes the lists, the Turnstile site key and `isProduction`).
- Route components, new, in `src/app/(public)/request-quote/_components/` (split by size while building; no 2 or 3 line files):
  - `QuoteHeader.tsx` (the navy title band, AC-1) and `QuoteHelp.tsx` (the help column, AC-1).
  - `QuoteForm.tsx` (client: the step indicator, the two steps, the outcome switch and focus handling).
  - `QuoteSteps.tsx` (step 1 and step 2 with their fields and buttons), `TripNeedFields.tsx` (AC-3, AC-4), `ItemNeedFields.tsx` (AC-5: the "Hotel" or "Vehicle" select above the M1-05 item fields).
  - `QuoteOutcome.tsx` (AC-9 and AC-10: the thank-you summary and the duplicate message in one file).
  - Shared: `src/app/(public)/_components/FormAlert.tsx` (the form notices of AC-6, AC-7 and AC-10) and `src/app/_components/shared/form/CityField.tsx` plus `NativeSelectField.tsx` (the shared city field of Decision Q5 and the long option lists).
- Reused from M1-05, extended without a change in their behaviour:
  - `src/app/(public)/_components/quote-dialog/QuoteItemFields.tsx` (the hotel and vehicle fields; gains the props the page needs, for example the id prefix, if any, and the shared city field with "Which city?" for "Other city", Decision Q5) and `QuoteDetailsFields.tsx` (gains the optional "Your city" field, off in the dialogs).
  - `src/app/_components/shared/form/DateField.tsx` gains `disabled` ("Not decided yet").
  - `src/app/_components/shared/form/ChoiceField.tsx` gains an optional second line per option ("Group or custom trip").
  - Reused without change: `PhoneField`, `SelectField`, `TextField`, `TextareaField`, `PreferredContactField`, `TurnstileWidget`, `Breadcrumb`, `src/app/_components/ui/` (`button`, `checkbox` if present or a native checkbox, `sonner`).
- Hooks, new:
  - `src/hooks/use-quote-form.ts`: the page form (react-hook-form + zod per request), the step, the prefill, the send through `use-quote-request`, the outcomes, the field-error mapping by step and the Turnstile reset.
  - `src/hooks/use-trip-departures.ts`: the chosen trip's departures (TanStack `useQuery` on `getPublicTripBySlug`, `enabled` only for `scheduled` and `both` trips).
  - Reused: `use-quote-request.ts`, `use-turnstile.ts`.
- Logic: `src/lib/quote-page.ts` (lists, lookups and labels), `src/lib/quote-page-rules.ts` (the step 1 zod schema and the step/field map) and `src/lib/quote-page-request.ts` (the request body, the thank-you summary rows and the duplicate wording), because `quote-form.ts` (at 107 lines) and the page logic would each pass 150 lines together: the prefill reader, the departure match, the summary row and the duplicate wording. `src/lib/contact-details.ts` gains the city rule. `toQuoteRequest` (M1-05) sends the typed "Which city?" as `startCity` instead of leaving it out, and gains the "Let us choose a hotel" body (M1-09); `use-quote-dialog.ts` gains the typed city value. The M1-05 tests that name the old list change with it (`QuoteDialog.test.tsx` "Pickup city" options, `quote-form.test.ts` "sends no pickup city for Other (say in notes)" becomes "sends the typed city").
- Loaders: `src/lib/api/public.ts` gains `getQuoteOptions()` (destinations, trips, hotels and vehicles in parallel through `loadAllPages`, `pageSize=50`; each list null on failure, so one failure does not hide the others).
- `src/lib/constants.ts`: `/request-quote` in `OVERLAY_HEADER_ROUTES`; `QUOTE_NEED_ITEMS` (value, name, line); `PICKUP_CITIES` becomes the shared city list of Decision Q5 (Karachi, Faisalabad, Multan and Quetta added; "Other city" replaces "Other (say in notes)").
- `src/env.js`: the AC-11 check, with its test in `src/env.test.ts`.
- `src/test/handlers/` (MSW): a trip detail with scheduled, full and cancelled departures and one without; quote requests answering 201 with and without `addOnNote`, 400 with step 1 and step 2 field errors, 409, 429 and 500; list failures.
- `.maestro/08_request_quote/rq01_request_quote_smoke.yaml`, `.maestro/config.yaml`.
- `docs/PROGRESS.md`; `docs/reference/deployment.md` (the AC-11 check); `docs/design/DESIGN.md` (the step indicator row, and any new token or utility).
- Mockup (reference only): `docs/design/mockups/m1-08-request-quote.html`.

## API contract

Generated client operations (already in `openapi/openapi.json`; checked November 14th, 2026). `createPublicQuoteRequest` changes with API `M1-09-hotel-request-by-destination` (Decision Q1), so the client is regenerated (`npm run generate:type`) after that slice and before this one. No hand-written types or URLs.

| Operation | Request | Response used |
| --- | --- | --- |
| `listPublicDestinations` `GET /api/v1/public/destinations` | `page`, `pageSize=50` | 200 `data[]` (`id`, `name`, `slug`), `meta.total`; 400 |
| `listPublicTrips` `GET /api/v1/public/trips` | `page`, `pageSize=50` (the API's order) | 200 `data[]` (`id`, `title`, `slug`, `type`, `durationDays`, `startCity`, `primaryDestination` (`slug`)), `meta.total`; 400 |
| `getPublicTripBySlug` `GET /api/v1/public/trips/{slug}` (browser) | `slug` | 200 `data.departures[]` (`id`, `startDate`, `seatsTotal`, `seatsTaken`, `status`); 404 |
| `listPublicHotels` `GET /api/v1/public/hotels` | `page`, `pageSize=50` | 200 `data[]` (`id`, `name`, `destination` (`id`, `name`, `slug`), `roomTypes[]`), `meta.total`; 400 |
| `listPublicVehicles` `GET /api/v1/public/vehicles` | `page`, `pageSize=50` | 200 `data[]` (`id`, `name`, `type`, `capacity`), `meta.total`; 400 |
| `createPublicQuoteRequest` `POST /api/v1/public/quote-requests` | `CreateQuoteRequestDto` as in AC-8 | 201 `LeadCreatedResponseDto` (`data.leadId`, `data.requestType`, `data.addOnNote` only on a trip request with no hotel and no vehicle; never on a hotel request, including "Let us choose a hotel"); 400 (`errors[]` by field, also a failed Turnstile check or a filled honeypot); 409 (an open duplicate); 429 (more than five forms an hour from one connection) |

API rules the web mirrors before sending (API `public-leads.logic.ts`, `create-quote-request.dto.ts`, `lead-references.service.ts`):

- A trip request needs a trip, a destination or a destination text (`destinationText` up to 200 characters), and either `days` or both travel dates; a departure needs its trip, must belong to it and be `scheduled`. `days` is 0 to 365 (the form asks 1 to 365).
- A hotel request needs check-in, check-out (at least one night) and no vehicles, plus either at least one hotel with `rooms >= 1` or, after API M1-09 (Decision Q1), a destination (`destinationId` or `destinationText`) with a top-level `rooms >= 1` and no `hotels`. The API answers "Choose a destination or a hotel" on `destinationId` when neither is sent, "At least one room is required" on `rooms` when the rooms are missing, and "Send the rooms with each chosen hotel" on `rooms` when both `hotels` and `rooms` are sent. It does not check that a listed hotel is in the destination sent with it (API M1-09 Decision Q3); the form clears a hotel of another destination. A transport request needs a start date, `days` or an end date and at least one vehicle with `vehicles >= 1`; no hotels. A trip request may name hotels and vehicles (the add-ons) without rooms or counts.
- No date in the past on the Pakistan calendar; name 2 to 120 characters; country code `^\+?\d{1,3}$`; phone `^[\d\s\-()]{6,20}$`; email up to 254, `city` and `startCity` up to 120, notes up to 2,000.
- The duplicate check (409) compares the phone, the request type, the trip (or the destination or its text) and the start date for a trip, the hotel or the vehicle and the start date for the others, against open leads. A "Let us choose a hotel" request compares the destination (or its text) and the check-in date, and only against open "Let us choose a hotel" requests; it never matches a request that named a hotel, or the other way round (API M1-09 Decision Q2). Its 409 wording is "about hotels in <destination> for the same check-in date". The submission key returns the first created lead's answer to a retry; a 409 or a 400 does not use up the key.
- The API stays the judge; its 400 messages are shown as sent (M0-03).

## Data and transaction behavior

- Lists: one server load (`getQuoteOptions()`, `revalidate = 300`, as M1-01 to M1-05), every page with `pageSize=50`; the lists go to the client form as props. The form needs every option, so it reads them whole.
- Prefill: read on the client from `useSearchParams` inside `Suspense`, whose fallback is the same form without prefill, so the page stays static (as M1-03 to M1-05). The URL is read once when the form starts; it is not written back.
- Departures: TanStack `useQuery` with the key `['public-trip', slug]`, only for a chosen `scheduled` or `both` trip; cached for the visit, no refetch on focus. No other client fetching.
- The quote request is the slice's only mutation: `use-quote-request` (`useMutation`, an in-flight guard, the submission key per fill). No query to invalidate.
- Form state lives in the page's memory only (react-hook-form), never in `localStorage` or the URL. Leaving or reloading the page clears it.
- Dates are calendar dates (`YYYY-MM-DD`), never shifted by the timezone; "today" is the Pakistan calendar date (`pakistanToday`). Departure dates and the summary use `formatCalendarDate`; the weekday uses `formatCalendarWeekday`.
- Nothing is calculated to be saved: `days` is what the visitor typed (or the trip's `durationDays` they kept); for a departure the API derives nothing extra.

## Authorization behavior

Not applicable: a public, indexed route and public endpoints that need no session. Guests and signed-in visitors see and send the same.

## Error behavior

- Lists that failed or are empty: AC-3 and AC-5. A failed list is logged once on the server (operation name and status).
- Departures: loading and failure as in AC-4; a 404 (the trip was unpublished since the page was built) counts as a failure, and the trip stays chosen (the API answers with `tripId` "Trip is not available" if it is gone, shown on "Trip").
- Field errors: inline with `aria-invalid`, the "Please check the marked fields." line and focus on the first invalid field (AC-6, AC-7); 400 mapping by step (AC-10).
- 409 and 429: AC-10. The 429 alert stays inside the form (it names what to do next); the failure uses the Sonner toast, as the mockup and the contact form do.
- Network failure and 5xx: the toast with "Try again" (AC-10); the values are never lost.
- A production build without the Turnstile site key: the "unavailable" notice on step 2 (M1-02); a Vercel Production build with a missing or test key does not deploy (AC-11).
- 401, 403 and 404 of the page: not applicable (one public route, no slug).

## Observability behavior

- Analytics: none in this slice; `quote_request_sent` is added by M7-03 at the thank-you message (Decision Q4).
- Server list failures are logged once with the operation name and status. A failed quote request logs only the operation name and status in development (as `use-quote-request` does); the visitor's name, phone, email, city and notes are never logged.
- No console errors or hydration warnings on the route (AC-12).

## Mockup reference

- `docs/design/mockups/m1-08-request-quote.html`: the title band, the step indicator, step 1 for a trip, a hotel and transport (with the departure select shown for a scheduled trip), step 1 and step 2 errors, sending, the failed toast, the too-many alert, the thank-you message with the add-on note and the duplicate message, the help column.
- `docs/design/mockups/m1-06-hotels.html` and `m1-07-transport.html`: the hotel and vehicle fields and the open calendar.
- `docs/design/DESIGN.md`: radio cards, form fields, Date Picker, Phone field, alert, toast, step indicator and button variants (`whatsapp`, `outline`, `ghost`).

## Dependencies

None new. `react-day-picker` (approved in M1-05) is already installed; Sonner is already installed (M1-02).

## Assumptions

- The thank-you summary repeats what the visitor typed, not the API's stored lead (the API answers only `leadId`, `requestType` and `addOnNote`).
- The step 1 heading "What do you need?" is also the radio group's legend in the mockup; the app keeps one visible heading and names the group by it.
- The trip list is not filtered by the chosen destination: a trip can visit several destinations and the list item carries only the first, so filtering would hide trips that pass through.
- The trip add-on hotel and vehicle send no room count or vehicle count (the mockup has no field for them; the API accepts that for a trip request).
- The "Who is travelling" names follow `TRIP_CATEGORY_ITEMS` ("Corporate teams"), not the mockup's "Corporate team", so every page uses one name.
- `hotel=<id>` and `vehicle=<id>` are read because the mockup marks those fields as prefilled, although no page links them since M1-05 replaced the card links with the dialog.
- Changing "What do you need?" does not change the submission key: a fill is one visit to the form until it is sent.
- The two-minute criterion (AC-12) is timed by hand once on a phone against the local API, as the M1 milestone asks; it is not an automated test.

## Open questions

None. Q1 to Q5 are answered (Decisions below).

## Decisions

Owner, November 14th, 2026; details in `docs/specs/M1-06-request-quote-form-notes.md`.

- Q1 Hotel request without a listed hotel: option (a). The API slice `M1-09-hotel-request-by-destination` (noted in the API repo's M1 milestone and `docs/PROGRESS.md`) lets a hotel request name a destination instead of a hotel; it is built and synced before this slice. The hotel form gets "Destination" and "Let us choose a hotel" (AC-5, AC-8, AC-10). The API spec's decisions (owner, November 14th, 2026): the rooms go in a new top-level `rooms` field and `hotels[].hotelId` stays required; a "Let us choose a hotel" request is a duplicate only of an open "Let us choose a hotel" request with the same phone, destination and check-in; the API does not check that a listed hotel is in the chosen destination.
- Q2 "Somewhere else, or not sure yet": the API already has the two fields the owner asked for, `destinationId` (the dropdown) and `destinationText` (the visitor's own place), so no API change. The option shows "Where would you like to go? (optional)"; the text is sent as `destinationText`, or "Not sure yet" when blank (AC-3, AC-8).
- Q3 Departure and start date: with a departure chosen, "Start date" is hidden (the departure is the start date, so the two can never disagree) and shows again for "Other dates (private trip)". Full departures are left out of the list; the trip page already shows them with "Ask on WhatsApp". This differs from the mockup, which shows both fields at once (AC-4).
- Q4 `quote_request_sent`: left to M7-03; it fires at the thank-you message (Non-goals, Observability).
- Q5 Cities: the business starts trips and transport from any city in Pakistan. One shared city field for "Starting from" and the M1-05 dialog's "Pickup city": Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Faisalabad, Multan, Quetta and "Other city" with a required "Which city?" sent as `startCity` (already free text in the API, up to 120 characters). Karachi is shown as plain "Karachi", not the mockup's "Karachi (we meet you at the airport)", because the guest may come by air, train or road (AC-3, AC-8).

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL), unit | `src/app/(public)/request-quote/page.test.tsx`, `src/app/_components/layout/SiteHeader/*.test.tsx` | `shows the band with breadcrumb, h1 and intro`, `shows the help column with WhatsApp and the call link`, `exports the title, description and canonical URL`, `uses the overlay header on /request-quote` |
| AC-2 | Unit, component (RTL) | `src/lib/quote-page.test.ts` (or `quote-form.test.ts`), `request-quote/_components/QuoteForm.test.tsx` | `reads need, destination, trip, category, hotel and vehicle`, `treats a missing or unknown need as trip`, `fills the destination and days from the trip`, `ignores values that match nothing`, `opens each link the site makes with the right fields` |
| AC-3 | Component (RTL), unit | `QuoteForm.test.tsx`, `quote-page.test.ts` | `shows the trip fields with their defaults`, `lists destinations and Somewhere else`, `shows Where would you like to go for Somewhere else`, `lists the shared cities and asks Which city for Other city`, `starts from the trip's city, typed when it is not listed`, `lists trips with their days`, `Not decided yet clears and disables the start date`, `groups the add-on hotels by destination`, `requires a destination and the days`, `rejects a past start date`, `shows the partial-options line when a list failed` |
| AC-4 | Hook (MSW), component (RTL + MSW), unit | `src/hooks/use-trip-departures.test.ts`, `QuoteForm.test.tsx`, `quote-page.test.ts` | `loads departures only for scheduled and both trips`, `lists scheduled departures with seats and Other dates`, `leaves out full and cancelled departures`, `chooses the departure from the link`, `keeps an unmatched date as the start date with the hint`, `hides the start date while a departure is chosen`, `shows Loading dates and the failure line` |
| AC-5 | Component (RTL + MSW) | `QuoteForm.test.tsx` | `asks the destination and lists its hotels after Let us choose a hotel`, `offers only Let us choose a hotel where none are listed`, `clears a hotel of another destination`, `shows the room types of the chosen hotel`, `shows the vehicle select`, `requires a destination and a vehicle`, `keeps each request's values when switching`, `keeps the hotel request working when the hotels failed`, `shows the vehicle failure and empty lines and blocks Continue` |
| AC-6 | Component (RTL) | `QuoteForm.test.tsx` | `shows the step indicator and the live line`, `Continue with errors stays and focuses the first invalid field`, `Continue moves to step 2 and focuses Your details`, `Back keeps the values and focuses What do you need?`, `Enter in step 1 continues and never sends` |
| AC-7 | Component (RTL), unit | `QuoteForm.test.tsx`, `src/lib/contact-details.test.ts` | `shows the details fields with Your city`, `uses Other countries' code`, `rejects a city over 120 characters`, `marks invalid fields and focuses the first`, `no send without a Turnstile key in production` |
| AC-8 | Unit, hook (MSW), component | `quote-page.test.ts`, `src/hooks/use-quote-form.test.ts`, `QuoteForm.test.tsx` | `sends a trip with destination, trip, departure and add-ons`, `sends a trip with Somewhere else as destinationText`, `sends Not sure yet when the place is blank`, `sends the typed city as startCity`, `sends no start date when Not decided yet`, `sends the hotel and transport bodies of M1-05`, `sends Let us choose a hotel with the destination and top-level rooms and no hotels`, `sends email, city and notes only when filled`, `sends once while a send is in flight`, `keeps the submission key across retries and makes a new one for Send another request` |
| AC-9 | Component (RTL + MSW), unit | `QuoteForm.test.tsx`, `quote-page.test.ts` | `shows Thank you and focuses the heading`, `shows the summary for a trip, a hotel and transport`, `shows the add-on note only when the API sends it`, `uses the call wording for Call`, `Send another request clears the form and returns to step 1` |
| AC-10 | Component (RTL + MSW), unit | `QuoteForm.test.tsx`, `quote-page.test.ts` | `shows We already have this request with the wording per request`, `Change details keeps the values`, `shows the 429 alert and keeps the values`, `maps step 1 errors back to step 1 and step 2 errors on step 2`, `shows the failure toast on a network error and a 500 and Try again resends`, `resets the Turnstile token after each answer` |
| AC-11 | Unit | `src/env.test.ts` | `rejects a missing key in Vercel Production`, `rejects each Cloudflare test key in Vercel Production`, `accepts a real key in Vercel Production`, `accepts no key or a test key outside Vercel Production` |
| AC-12 | Visual (Playwright MCP), E2E (Maestro), manual, repo checks | `.maestro/08_request_quote/rq01_request_quote_smoke.yaml`, skill `visual-check` | 375 and 1280 px in light and dark for the states listed; the flow green locally and in CI; the two-minute run timed once; lint, format, typecheck, test, build |

Red and green results are added during implementation.

Red: the tests were written first and run before their code, so every new module started red: the first run of each file failed at the missing module (`quote-page`, `quote-page-rules`, `quote-page-request`, `use-quote-form`, `use-trip-departures`, `CityField`, `NativeSelectField`, `FormAlert`, `QuoteForm`, `QuoteHeader`, `QuoteHelp`, `QuoteOutcome`, `QuoteSteps`, `TripNeedFields`, `ItemNeedFields`, `src/env.test.ts`) and then on the behaviour at hand. The development session restarted before this evidence block was written, so its console output is not reproduced here; the green run below is the recorded one.

Green (November 15th, 2026, Windows, Node 24):

- `npm test`: **120 files, 634 tests, all passing** (169 s). The 13 files of this slice alone: **13 files, 148 tests** (`src/app/(public)/request-quote/**`, `src/lib/quote-page*.test.ts`, `src/lib/quote-form.test.ts`, `src/hooks/use-trip-departures.test.ts`, `src/env.test.ts`, `src/lib/api/public.test.ts`, `quote-dialog/QuoteDialog.test.tsx`, `CityField.test.tsx`, `NativeSelectField.test.tsx`, `FormAlert.test.tsx`).
- `npm run lint`: clean (`eslint . --max-warnings=0`).
- `npm run format:check`: "All matched files use Prettier code style!".
- `npm run typecheck`: clean (`tsc --noEmit`).
- `npm run build`: succeeded; `/request-quote` prerendered as static with a 5-minute revalidation, like the other content pages.
- AC-11 by hand: `VERCEL_ENV=production` with `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` stops the build with "NEXT_PUBLIC_TURNSTILE_SITE_KEY must be the real Turnstile site key in Vercel Production (see docs/reference/deployment.md)" at `src/env.js:70`; the same command without `VERCEL_ENV` builds.
- Maestro, local (November 15th, 2026): `rq01_request_quote_smoke` passes against a production build set up like the CI `e2e` job (test site key `1x00000000000000000000AA`, no API reachable, so it ends on the failure toast), both headed and `--headless --screen-size 1280x800`. A native select's options are not on the page for Maestro, so the flow focuses `quote-destination` and types "Some" to choose "Somewhere else, or not sure yet". Against the local dev server the send stops at the Turnstile "Verify you are human" checkbox, because the local site key is not the always-pass test key; with the test key (deployment.md, "Local, quick") it sends. In the same headless run `hm01_home_smoke` timed out scrolling to "Plan your trip with a real person" (the text is on the page and this slice does not change the home page); the other six flows passed.
- AC-12 still open for the owner's checks: the 375 and 1280 px visual check in light and dark with the local API, the Maestro flow in the pull request's `e2e` job, and the two-minute phone run.
