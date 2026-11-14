# M1-05 Transport and hotels listings

Status: approved
Repo: web
Related spec: API `M1-03-public-hotels-and-vehicles`, `M1-04-quote-request-and-contact`, `M1-05-quote-request-response-and-add-ons-note` and `M1-08-public-listing-and-quote-parity` (all done; `GET /api/v1/public/hotels`, `GET /api/v1/public/vehicles`, `POST /api/v1/public/quote-requests`). Builds on web M0-02 (format helpers), M0-03 (API client), M0-04 (layout shells), M0-05 (shared components and form fields), M0-16 (requirements alignment), M1-01 (server loaders, `RemotePhoto`, `RetryErrorState`), M1-02 (`Breadcrumb`, `PhoneField`, `ChoiceField`, `TurnstileWidget`, `use-turnstile`, the contact form's send pattern), M1-03 (`HotelCard`, `PhotoViewer`, `loadAllPages`, the list filter pattern) and M1-04 (`MessageBand`, the filter card), and on the approved mockups `m1-06-hotels.html` and `m1-07-transport.html` (M0-11).
Drafted: November 13th, 2026. Owner answers: November 14th, 2026 (Q1 to Q4, see Decisions; questions and answers in `docs/specs/M1-05-transport-and-hotels-listings-notes.md`).
Approved: November 14th, 2026 (owner in chat: "start m1-05", after M0-17 was merged).
Order of work (Decision Q2): the mockup task `M0-17-m1-mockup-follow-up` is built and approved first; this slice is built after it, against the updated `m1-06` and `m1-07`.

## Goal

Build `/hotels` and `/transport` from the approved mockups: every listed hotel and vehicle on one shared card (photo carousel, "View all photos", facts, the price or "Price on request"), a filter by destination (hotels) or by vehicle type (transport), and a "Get a quote" dialog on every card (a bottom sheet on phones) that sends a hotel or transport quote request, with the sent, duplicate (409), too-many-requests (429) and failure states. The destination page's hotel cards get the same dialog in place of their quote form link (M1-03 Decision 1).

## Non-goals

- No `/request-quote` page (M1-06). The pages' "Request a quote" links still point to it with `need=hotel` or `need=transport`, as the landing page does. The hook that sends the request is written so M1-06 can reuse it, but M1-06's own fields (trip, category, two steps, the thank-you summary with the add-on note) are not built here.
- No detail page for a hotel or a vehicle (the API has none; the card and the dialog are the whole item).
- No paging controls or infinite scroll: the API lists are small in M1 and loaded whole on the server (see Data and transaction behavior).
- No sort control (the mockups have none); the cards keep the API's order.
- No availability check, booking or price calculation: the dialog asks for a quote only, and the price shown is the API's `startingPrice` as sent.
- No Open Graph image, sitemap or structured data (M1-07). This slice sets the title, description and canonical URL only.
- No analytics events: the web has no analytics tool yet; `quote_request_sent` arrives with M1-06 (see Assumptions).
- No API change and no change to `docs/design/mockups`. The mockup follow-up of M0-16 is the separate mockup task `M0-17-m1-mockup-follow-up`, done before this slice (Decision Q2).
- The mockups' "Mockup only" state switches and the dialog's "Errors / Sending / Sent / Failed / Duplicate" preview switches are not built.

## Acceptance criteria

AC-1 (Hotels page header and metadata)
Given `/hotels`,
When it renders,
Then it shows the photo band of `m1-06` under the overlay header (breadcrumb Home / Hotels, eyebrow "Where you stay", h1 "Hotels we book", the intro "Partner hotels in the north that our team has stayed in. Book rooms on their own, or as part of a trip."), the raised filter card ("Filter hotels"), the results section (h2 "Hotels" with "Prices are a guide. Your quote has the final price for your dates.") and the call to action "Rooms for a family or a group?" with "Tell us the destination, dates and number of people. We check availability and send rooms and prices on WhatsApp.", "Request a quote" (`/request-quote?need=hotel`) and "Ask on WhatsApp" (`WHATSAPP_LINK`). The page exports the mockup's title "Hotels in Naran, Hunza, Skardu, Swat and Neelum | Turaco Ventures", its meta description and the canonical URL `/hotels`, and is indexable. `/hotels` is in `OVERLAY_HEADER_ROUTES`.

AC-2 (Hotel cards and the destination filter)
Given the API returns published hotels,
When the list renders,
Then each hotel is shown on the shared `HotelCard` of M1-03 (unchanged look: the destination badge, the photo carousel, "View all <n> photos of <hotel>", the name, the address, up to three amenities, "From, per night" with `MoneyText` or "Rates" / "Price on request"), in the API's order, in a grid of one, two (from `sm`) and three (from `lg`) columns. The "Destination" chip group has "All" with the total and one chip per destination that has hotels (the hotel's `destination.name`, for example "Naran 3"), ordered by count (most first), then by name; counts are worked out on the web from the whole list (M0-16). The pressed chip has `aria-pressed="true"`. The filter lives in the URL as `?destination=<slug>` (written with `window.history.replaceState`, as in M1-03), so the destination page's "All hotels in <name>" link (`hotelsForDestinationLink`) opens with that chip pressed. A polite status line announces "<n> hotels".

AC-3 (Transport page header and metadata)
Given `/transport`,
When it renders,
Then it shows the photo band of `m1-07` under the overlay header (breadcrumb Home / Transport, eyebrow "On the road", h1 "Vehicles with drivers", the intro "Cars, 4x4s, Hiace vans, Coasters and buses, each with a driver who knows the mountain roads. Prices are per day."), the filter card ("Filter vehicles"), the results section (h2 "Vehicles" with the same guide-price line) and the call to action "Not sure which vehicle fits?" with "Tell us how many people and how much luggage, and where you are going. We suggest the right vehicle and send the price.", "Request a quote" (`/request-quote?need=transport`) and "Ask on WhatsApp". The page exports the mockup's title "Vehicles with drivers: cars, 4x4, Hiace, Coaster and bus | Turaco Ventures", its meta description and the canonical URL `/transport`, and is indexable. `/transport` is in `OVERLAY_HEADER_ROUTES`.

AC-4 (Vehicle cards and the type filter)
Given the API returns published vehicles,
When the list renders,
Then each vehicle is shown on a new shared `VehicleCard` that matches the hotel card's frame: the photo carousel with the type badge (car icon and the type name, for example "4x4"), "View all <n> photos of <vehicle>", the name (h3), the description, "Up to <capacity> passengers", up to three features as chips, "From, per day" with `MoneyText` of `startingPrice` or "Rates" / "Price on request", and "Get a quote" (named "Get a quote for <vehicle>"). The carousel and the photo viewer are the same code as the hotel card's (extracted, see Affected modules). The "Vehicle type" chip group has "All" with the total and one chip per type that has vehicles, in the order car, jeep, van, coaster, bus, with the mockup's names (Decision Q3): chips "Cars", "4x4", "Hiace", "Coaster", "Bus" with their counts (for example "Coaster 2"), and badges and summary lines "Car", "4x4", "Hiace", "Coaster", "Bus"; a `van` always shows as "Hiace". The filter lives in the URL as `?type=<api value>` (`?type=van`, API enum values, no mapping); an unknown value is treated as "All". A polite status line announces "<n> vehicles".

AC-5 (List states, both pages)
Given `/hotels` or `/transport`,
When the data is loading, unmatched, empty or failed,
Then:
- Loading (the first, uncached visit): three card skeletons with `aria-busy="true"` and the status text "Loading hotels" / "Loading vehicles"; the band shows at once.
- No match (a chip or a URL value that matches no item, for example `/hotels?destination=fairy-meadows` from a destination with no hotels): the `EmptyState` "No hotels match this filter" / "No vehicles match this filter" with "Clear the filter, or tell us what you need and we will find it." and "Clear filter" (resets to "All" and moves focus to the "All" chip).
- Nothing published: the `EmptyState` "No hotels listed yet" with "We still book rooms across the north. Tell us where and when, and we send options with prices." / "No vehicles listed yet" with "We still arrange transport for any group size. Tell us your route and dates.", and "Request a quote" (`need=hotel` / `need=transport`); the filter card is hidden.
- The API fails or cannot be reached: the alert "We could not load hotels" / "We could not load vehicles" with "Check your connection and try again, or ask us on WhatsApp." and "Try again" (reloads the server data); the filter card is hidden.

AC-6 (The quote dialog opens on every card)
Given any hotel card (on `/hotels` and on `/destinations/<slug>`) or vehicle card,
When the visitor presses "Get a quote",
Then a modal dialog named "Get a quote" opens (centred from `sm`, a bottom sheet with its own scroll on phones; one dialog per page, opened with the chosen item), with the line "Tell us your dates and rooms. We reply with availability and the price." (hotel) or "Tell us your dates and group. We reply with availability and the price." (vehicle), the item summary (the item's first photo or the neutral block, the name, for a hotel its address and for a vehicle "<type name>, up to <capacity> passengers", and "From PKR 9,500 per night" / "From PKR 9,000 per day" or "Price on request"), the form, "No payment now. We reply on WhatsApp or by phone." and "Send request". Focus moves to the first field; Escape, the "Close" button and the backdrop close it, and focus returns to the "Get a quote" button that opened it. The hotel card's link to `/request-quote?need=hotel&destination=<slug>&hotel=<id>` is gone everywhere; `HotelCard` takes an `onQuote` callback in place of `quoteHref`.

AC-7 (Hotel fields)
Given the dialog for a hotel,
When the visitor fills "Your hotel booking",
Then it has: "Room type" (only when the hotel has room types: "Let us choose" first and chosen by default, then each room type as "<name> (<capacity> people)" in the API's order), "Rooms" (default 1), "Check-in" and "Check-out" (date fields, Decision Q1: the shadcn Calendar in a Popover; the field is a button named after its label that shows the chosen date as "November 20th, 2026" through `formatCalendarDate`, or "Choose a date"; days before today on the Pakistan calendar cannot be picked, and check-out's calendar opens on the check-in month), "Adults" (default 2) and "Children (under 12)" (default 0). Before sending it checks, with inline errors and `aria-invalid`: rooms a whole number from 1; check-in from today on the Pakistan calendar ("Choose a date from today on"); check-out after check-in ("Check-out must be after check-in"); both dates required ("Choose a check-in date", "Choose a check-out date"); adults a whole number from 1; children a whole number from 0.

AC-8 (Vehicle fields)
Given the dialog for a vehicle,
When the visitor fills "Your transport",
Then it has: "Vehicles" (default 1), "Pickup city" (Islamabad, Rawalpindi, Lahore, Peshawar, "Other (say in notes)"; Islamabad chosen by default), "Start date" (the same date field as AC-7), "Days" (default 3), "Adults" (default 2) and "Children (under 12)" (default 0). Before sending it checks: vehicles a whole number from 1; the start date required and from today on the Pakistan calendar ("Choose a date from today on"); days a whole number from 1 to 365; adults from 1; children from 0.

AC-9 (Your details, spam protection and the request sent)
Given either dialog,
When the visitor fills "Your details" and presses "Send request",
Then:
- The fields are the contact form's (M1-02): "Your name", "Phone" (the shared `PhoneField` with the country code select and "Other countries" opening the code input; hint "We reply on this number."), "How should we contact you?" (WhatsApp, the default, or Call), "Email (optional)" and "Notes (optional)" ("Anything we should know"), with the API DTO's limits and the contact form's messages; the honeypot and the Turnstile widget work as in M1-02 (dummy token without a key outside production; no send in a production build without the key). Invalid fields show inline with "Please check the marked fields." at the top and focus on the first invalid field.
- "Your details" stay filled while the visitor is on the page (Decision Q4): opening the dialog for another hotel or vehicle, or again after "Request sent", keeps the name, phone (country and number), contact choice and email, and resets only the item fields (AC-7, AC-8) and the notes to their defaults. Nothing is kept after the page is left or reloaded.
- One `POST /api/v1/public/quote-requests` is sent, never two at once ("Send request" becomes "Sending…" with `aria-disabled`). A hotel sends `requestType: 'hotel'`, `destinationId` (the hotel's destination), `hotels: [{ hotelId, rooms, roomTypeId? }]` (no `roomTypeId` for "Let us choose"), `travelStartDate`, `travelEndDate`; a vehicle sends `requestType: 'transport'`, `vehicles: [{ vehicleId, vehicles }]`, `startCity` (left out for "Other"), `travelStartDate`, `days`; both send `adults`, `children`, `name`, `countryCode`, `phoneNumber`, `preferredContact`, `turnstileToken`, `website` and `submissionKey`, and `email` and `notes` only when filled. Dates are sent as `YYYY-MM-DD` calendar dates.
- `submissionKey` is a UUID made once when the dialog opens for an item and kept for every retry of that fill (a failed send, a 429, "Change details"), so a retry after a dropped connection never creates a second lead; a new key is made when the dialog opens again after "Request sent" or for another item.

AC-10 (Send outcomes)
Given the request has been sent,
When the API answers,
Then:
- 201: the form is replaced, in the dialog, by the status "Request sent" with "Thank you. We check availability and send your quote on WhatsApp or by phone.", "Chat with us now" (`WHATSAPP_LINK`) and "Close"; focus moves to the heading.
- 409: the status "We already have this request" with "You have already asked about this hotel for the same check-in date from this phone number. We are working on it and will contact you, so there is no need to send it again." (for a vehicle: "about this vehicle for the same start date"), "Message us on WhatsApp", "Change details" (back to the form with every value kept, focus on the first field) and "Close". Nothing new is saved.
- 429: the form stays with every value, and an alert at its top says "You have sent several requests in the last hour. Please try again later, or send your request on WhatsApp." with a WhatsApp link.
- 400 with field errors: each known field shows the API's message inline (`travelStartDate` on check-in or the start date, `travelEndDate` on check-out, `days`, `hotels.0.rooms`, `hotels.0.roomTypeId`, `vehicles.0.vehicles`, `startCity`, `adults`, `children`, `name`, `countryCode` and `phoneNumber` on the phone, `email`, `notes`; `turnstileToken` and `website` as "The security check failed. Please try again."), focus on the first.
- Any other failure (network, 5xx, a 400 without known fields): the alert "We could not send your request" with "Your details are still here. Try again, or send them to us on WhatsApp." at the top of the form, every value kept.
- After every answer the Turnstile token is reset, as in M1-02 (a token works once).

AC-11 (Visual match, E2E and repo checks)
Given `npm run dev` with the local API and its starter content,
When `/hotels`, `/transport` and a destination page's hotels are screenshotted at 375 px and 1280 px in light and dark, with the dialog open on one hotel and one vehicle (skill `visual-check`),
Then they match the mockups (with the differences under Non-goals and Assumptions), the phone dialog is a bottom sheet that scrolls inside itself, with no sideways scroll and no console errors or hydration warnings. The Maestro smoke flows `.maestro/06_hotels/ht01_hotels_smoke.yaml` and `.maestro/07_transport/tp01_transport_smoke.yaml` (the h1, then either a card, whose "Get a quote" opens the dialog and Close shuts it, or the "We could not load" alert) pass locally and in CI (which has no API). `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, and no hand-written file is over 200 lines.

## Affected modules

- Routes, new:
  - `src/app/(public)/hotels/page.tsx` and `src/app/(public)/transport/page.tsx` (metadata, `revalidate = 300`, band, `Suspense` around the results, call to action).
- Route components, new:
  - `src/app/(public)/hotels/_components/`: `HotelsHeader.tsx`, `HotelResults.tsx` (server: loads, picks the state), `HotelFilter.tsx` (client: chips, URL, filtered grid, no-match state, opens the dialog).
  - `src/app/(public)/transport/_components/`: `TransportHeader.tsx`, `VehicleResults.tsx`, `VehicleFilter.tsx`.
  - The two bands and calls to action may share one `ListingBand` / `ListingCta` in `src/app/(public)/_components/` if they are the same apart from the text (decided while building; no 2 or 3 line files).
- Quote dialog, new, in `src/app/(public)/_components/quote-dialog/` (used by three routes, and it sends to the API, so not in `shared`): `QuoteDialog.tsx` (the shadcn `dialog` primitive, bottom sheet styles below `sm`, the summary, the states), `HotelQuoteFields.tsx`, `VehicleQuoteFields.tsx`, `QuoteDetailsFields.tsx` (name, phone, contact, email, notes, honeypot, Turnstile), `QuoteSent.tsx` (sent and duplicate). Split by size as needed.
- `src/app/(public)/destinations/[slug]/_components/DestinationHotels.tsx`: becomes a client list (or wraps one) that opens the quote dialog from each `HotelCard`; no other change on the destination page.
- Shared, changed or new:
  - `src/app/_components/shared/HotelCard.tsx`: `quoteHref` replaced by `onQuote: () => void` ("Get a quote" becomes a button); the carousel and viewer move out to `ItemPhotos`.
  - `src/app/_components/shared/ItemPhotos.tsx` (new): the card photo carousel (previous, next, dots, "2 / 4", swipe, no autoplay, "View all photos", the photo viewer), with a badge slot; used by `HotelCard` and `VehicleCard`. Its behaviour is covered by the moved `HotelCard` tests.
  - `src/app/_components/shared/VehicleCard.tsx` (new).
  - Reused without change: `PhotoViewer`, `RemotePhoto`, `Breadcrumb`, `EmptyState`, `ErrorState`, `MoneyText`, `form/` (`TextField`, `TextareaField`, `SelectField`, `PhoneField`, `ChoiceField`), `RetryErrorState`, `TurnstileWidget`, `src/app/_components/ui/` (`dialog`, `button`, `badge`, `input`, `skeleton`).
  - `src/app/_components/shared/form/DateField.tsx` (new, Decision Q1): label, the Popover button with the chosen date (`formatCalendarDate`) or "Choose a date", the Calendar, the earliest date, description and error on the shared `FieldFrame` (`aria-invalid`); takes and returns `YYYY-MM-DD` strings, so it works with `Controller`. M1-06 reuses it.
- shadcn primitives, new (`npx shadcn add calendar popover`, Tests: n/a as CLI primitives, then restyled to the tokens and trimmed to the Tailwind rules as in M0-05): `src/app/_components/ui/calendar.tsx`, `src/app/_components/ui/popover.tsx`.
- Hooks, new:
  - `src/hooks/use-quote-request.ts`: the generic send for `createPublicQuoteRequest` (TanStack `useMutation`, one send at a time, the `submissionKey`, the outcome `sent` / `duplicate` / `rate-limited` / `failed` / field errors), written to be reused by M1-06.
  - `src/hooks/use-quote-dialog.ts`: the dialog's form (react-hook-form + zod per item kind), the request body, field error mapping and the Turnstile reset; built on `use-quote-request` and `use-turnstile`.
  - `src/hooks/use-listing-filter.ts`: one chip filter kept in the URL (`destination` or `type`), shared by both pages, like `use-destination-filter`.
- Loaders: `src/lib/api/public.ts` gains `getHotels()` and `getVehicles()` (`cache()`, `loadAllPages` with `pageSize=50`; null on failure).
- `src/lib/constants.ts`: `/hotels` and `/transport` in `OVERLAY_HEADER_ROUTES`; `VEHICLE_TYPE_ITEMS` (value, chip name, badge name, in chip order); `PICKUP_CITIES`.
- `src/lib/utils.ts` (or a new `src/lib/listings.ts` if `utils.ts` nears its limit; it is at 181 lines): `countHotelDestinations(hotels)`, `countVehicleTypes(vehicles)`, `toHotelQuoteRequest(values, hotel)`, `toVehicleQuoteRequest(values, vehicle)`, `isOnOrAfterToday(date)` (with `lib/format`'s Pakistan calendar date). The contact form's phone and text rules move from `use-contact-form.ts` to a place both forms import (no behaviour change for the contact form).
- `src/test/handlers/` (MSW): hotels and vehicles lists (with and without photos, prices and room types) and failures; quote requests answering 201, 400 with field errors, 409, 429 and 500; fixtures in `src/test/handlers/listings.ts`.
- `.maestro/06_hotels/ht01_hotels_smoke.yaml`, `.maestro/07_transport/tp01_transport_smoke.yaml`, `.maestro/config.yaml`.
- `docs/PROGRESS.md`; `docs/design/DESIGN.md` (the bottom-sheet dialog row, and any new token or utility).
- Mockups (reference only): `docs/design/mockups/m1-06-hotels.html`, `docs/design/mockups/m1-07-transport.html`.

## API contract

Generated client operations (already in `openapi/openapi.json`; checked November 13th, 2026, so no regeneration is needed). No hand-written types or URLs.

| Operation | Request | Response used |
| --- | --- | --- |
| `listPublicHotels` `GET /api/v1/public/hotels` | `page`, `pageSize=50` (the maximum); no `destinationSlug` (the page filters) | 200 `PublicHotelListResponseDto`: `data[]` (`PublicHotelListItemDto`: `id`, `name`, `destination` (`id`, `name`, `slug`), `address`, `starRating`, `amenities[]`, `coverImageUrl`, `startingPrice` (nullable, per night), `images[]` (`url`, `sortOrder`, `caption`), `roomTypes[]` (`id`, `name`, `capacity`)), `meta` (`page`, `pageSize`, `total`); 400 |
| `listPublicVehicles` `GET /api/v1/public/vehicles` | `page`, `pageSize=50`; no `type` (the page filters) | 200 `PublicVehicleListResponseDto`: `data[]` (`PublicVehicleListItemDto`: `id`, `name`, `type` (`car`, `van`, `jeep`, `coaster`, `bus`), `capacity`, `description`, `features[]`, `coverImageUrl`, `startingPrice` (nullable, per day), `images[]`), `meta`; 400 |
| `createPublicQuoteRequest` `POST /api/v1/public/quote-requests` | `CreateQuoteRequestDto` as in AC-9 | 201 `LeadCreatedResponseDto` (`data.leadId`, `data.requestType`, `data.addOnNote` absent here because an item is always chosen); 400 (standard error shape with `errors[]`, also a failed Turnstile check or a filled honeypot); 409 (an open duplicate); 429 (more than five forms an hour from one connection) |

- API rules the web mirrors before sending (API `public-leads.logic.ts`): a hotel request needs check-in, check-out (at least one night) and at least one hotel with `rooms >= 1`; `roomTypeId` is optional and must belong to that hotel; a transport request needs a start date, `days` or an end date, and at least one vehicle with `vehicles >= 1`; no date in the past on the Pakistan calendar; `days` 0 to 365; name 2 to 120 characters; country code `^\+?\d{1,3}$`; phone `^[\d\s\-()]{6,20}$`; email up to 254, city and `startCity` up to 120, notes up to 2,000. The API stays the judge; its 400 messages are shown as sent (M0-03).
- Both lists are ordered by the API (name ascending, API M1-03); the web keeps that order.
- The API returns only published items and hides archived room types; the web filters nothing out.
- The quote request is sent from the browser through the generated client (`NEXT_PUBLIC_API_URL`), as the contact form is.

## Data and transaction behavior

- Lists: server components with a five-minute revalidation (`revalidate = 300`), as M1-01 to M1-04. `getHotels()` and `getVehicles()` read every page with `pageSize=50` through `loadAllPages` (one call while there are 50 items or fewer). The whole list goes to the client filter, which counts the chips (M0-16). No client fetching for the lists.
- URL state: `destination` on `/hotels` and `type` on `/transport`, written with `window.history.replaceState`; the filter reads the URL inside `Suspense` whose fallback is the same filter with no URL value, so the prerendered HTML holds every card (as M1-03 and M1-04).
- The quote request is the slice's only mutation: TanStack `useMutation`, no query to invalidate. Double-submit protection: an in-flight guard (a ref, as M1-02) plus the disabled-looking "Sending…" button, and the `submissionKey` per fill (AC-9), so a retry returns the API's first answer.
- Dates are calendar dates (`YYYY-MM-DD`), never shifted by the timezone; "today" is the Pakistan calendar date, through `lib/format`. The date fields show chosen dates through `formatCalendarDate` (Decision Q1); the Calendar's own month and weekday labels come from `react-day-picker` in English.
- Nothing is calculated to be saved: the request carries what the visitor typed; the price in the summary is the API's `startingPrice` for display only.
- Dialog state (open, item, form values, outcome) is client state only and not in the URL.

## Authorization behavior

Not applicable: two public, indexed routes, and a public endpoint that needs no session. Guests and signed-in visitors see and send the same.

## Error behavior

- Lists: loading, no-match, empty and error states as in AC-5. The states use the web's own wording from the mockups, not the API's message; a 5xx, 429 or network failure on these GET endpoints counts as a failure.
- Dialog: inline field errors with `aria-invalid` and the "Please check the marked fields." line; 400 field mapping, 409, 429 and other failures as in AC-10. The failure and 429 messages are alerts inside the dialog (not a toast; see Assumptions). The visitor's values are never lost on a failure.
- A production build without the Turnstile site key shows the M1-02 "unavailable" notice in the dialog and sends nothing.
- A photo that is null or on a host outside `IMAGE_HOSTS` shows the neutral block (M1-01). Missing optional data hides its piece (amenities, features, room type field, description).
- 401 and 403: not applicable. 404: not applicable (no detail routes).

## Observability behavior

- No analytics events in this slice (see Assumptions).
- Server-side list failures are logged once with the operation name and status (no personal data). A failed quote request logs only the operation name and status in development, as the contact form does; the visitor's name, phone, email and notes are never logged.
- No console errors or hydration warnings on either route (AC-11).

## Mockup reference

- `docs/design/mockups/m1-06-hotels.html`: photo band, the destination chips, hotel cards with the carousel, the no-match, loading, empty and error states, the call to action, the hotel quote dialog with its form, sending, sent, failed and duplicate states.
- `docs/design/mockups/m1-07-transport.html`: the same for vehicles, with the type badge, "Up to 3 passengers", "From, per day", and the transport dialog (vehicles, pickup city, start date, days).
- `docs/design/mockups/m1-03-destination-detail.html`: the destination page's hotel cards (now opening the dialog).
- `docs/design/DESIGN.md`: cards, badges, chips, dialog and sheet, alert, skeleton, empty state and button variants (`inverse`, `outline`, `whatsapp`).

## Dependencies

- `react-day-picker` (MIT), approved by the owner on November 14th, 2026 (Decision Q1): the shadcn Calendar is built on it. Installed with the shadcn CLI, pinned to the version the CLI picks; `package-lock.json` changes for this package only. The quote form (M1-06) uses the same picker.
- The Popover comes from `radix-ui`, already installed. The Calendar uses `date-fns`, already installed.

## Assumptions

- The dialog pieces the approved mockups lack today ("Let us choose" as the room type default, "Other countries" with its code input, the 429 alert, the date picker) are added to `m1-06` and `m1-07` by `M0-17-m1-mockup-follow-up` before this slice is built (Decision Q2). The hotel card's destination badge stays as M1-03 built it.
- The 429 and failure messages are alerts inside the dialog, as the mockup shows, not a Sonner toast as on the contact form: a toast sits outside the modal, where a screen reader in the dialog cannot reach it.
- "Your details" are kept in the page's memory only (React state), never in `localStorage` or the URL, so a shared or public computer does not keep a visitor's phone number (Decision Q4).
- "Other (say in notes)" sends no `startCity`; the city is read from the notes by staff.
- The vehicle summary line uses one form for every type, "<type name>, up to <capacity> passengers", not the mockup's mix ("Coaster, 22 seats").
- Room type options read "<name> (<capacity> people)", for example "Deluxe (2 people)", from the API's `name` and `capacity`.
- A `?destination=` value that matches no hotel (a destination with none) shows the no-match state, not every hotel, so the visitor sees why the list is empty.
- Chips show only destinations and types that have items (unlike the trips list, whose six categories are fixed and linked from the landing tiles).
- The hotel card's `starRating` is not shown (the mockup has no stars).
- `quote_request_sent` is not fired from the dialog in this slice: there is no analytics tool in the web yet, and the event is defined with the quote form in M1-06, which may add it to the dialog too.

## Decisions (owner, November 14th, 2026)

- Q1 Date fields: the shadcn Calendar in a Popover, showing the chosen date as "November 20th, 2026" ("keep the suggestion"). The new package `react-day-picker` is approved with it (AC-7, AC-8, Affected modules, Dependencies).
- Q2 Order of work: the spec stays as it is, and the mockup follow-up is done first, as `M0-17-m1-mockup-follow-up`; this slice is built after that task is approved (option b).
- Q3 Vehicle type names: the mockup's names, so a `van` shows as "Hiace" ("keep suggestion"; AC-4).
- Q4 Details between items: name, phone, contact choice and email stay filled while the visitor is on the page; only the hotel or vehicle fields and the notes reset ("keep suggestion"; AC-9).

## Open questions

None. All answered on November 14th, 2026 (see Decisions).

## Implementation notes (November 14th, 2026)

- Files as built, where they differ from the plan above:
  - The parts both pages share are in `src/app/(public)/_components/listing/`: `ListingBand.tsx` (photo band), `ListingCta.tsx` (call to action), `ListingChips.tsx` (the filter card with one chip group) and `ListingSection.tsx` (the results section with "Prices are a guide…", `LISTING_GRID` and `ListingSkeleton`). Each route keeps `HotelsHeader.tsx` / `TransportHeader.tsx` (the band and, as a named export, the call to action), `HotelResults.tsx` / `VehicleResults.tsx` (server: load, empty, error) and `HotelFilter.tsx` / `VehicleFilter.tsx` (client: chips, URL, cards, no match, the page's dialog).
  - The quote dialog is `QuoteDialog.tsx` (dialog, header, summary, alerts, form, footer), `QuoteItemFields.tsx` (hotel and transport fields in one file), `QuoteDetailsFields.tsx` and `QuoteSent.tsx` (sent and duplicate).
  - The dialog's rules and request body are in `src/lib/quote-form.ts` (`quoteFormSchema`, `toQuoteRequest`, `QuoteItem`, `QuoteRequestBody`), because `src/hooks` keeps hooks and their tests under 150 lines; `use-quote-dialog.ts` holds the state, the field-error mapping and the Turnstile reset. Its tests are `src/lib/quote-form.test.ts` and `QuoteDialog.test.tsx`.
  - The chip counts are in `src/lib/listings.ts` (`hotelDestinationChips`, `vehicleTypeChips`); `use-listing-filter.ts` is tested through `HotelFilter.test.tsx` and `VehicleFilter.test.tsx`, and `ItemPhotos` through the hotel and vehicle card tests.
  - The contact form's details rules moved to `src/lib/contact-details.ts` (name, phone, "Other countries" code, email, honeypot, token, `phoneOf`, `TURNSTILE_FAILED`); `use-contact-form.ts` uses them with no change in behaviour (its 30 tests still pass). The WhatsApp / Call choice is the new `src/app/(public)/_components/PreferredContactField.tsx`, used by the contact form and the dialog.
  - `src/lib/format/formatCalendarDate.ts` gains `pakistanToday`, `dateFromCalendarDate` and `calendarDateFromDate`; `DateField` also takes `month` (check-out opens on the check-in month) and `ref` (react-hook-form focuses it on an error).
  - `src/lib/constants.ts` gains `VEHICLE_TYPE_ITEMS`, `vehicleTypeName`, `ROOM_TYPE_ANY` and `PICKUP_CITIES`, and `/hotels` and `/transport` join `OVERLAY_HEADER_ROUTES`.
- Room type and pickup city are native selects, as in the mockups and the phone field (phones show their own picker), not the shadcn Select.
- shadcn primitives: `npx shadcn add calendar popover` installed `react-day-picker` 10.0.2 (approved, Decision Q1). The CLI's calendar used arbitrary values (`--cell-size`, `size-(--cell-size)`, `text-[0.8rem]`, `[&…]` selectors, RTL rules) and its popover an arbitrary transform origin; both are trimmed to the Tailwind rules (single dates, 44 px days, a plain caption), as `dialog.tsx` was in M1-03. The CLI was told not to overwrite `button.tsx`.
- Found by the visual check and fixed: the site header is `z-60` and dialogs were `z-50`, so every dialog opened under the header (the M1-03 photo viewer too). Dialogs are now `z-70` and popovers `z-80` (a calendar inside the dialog stays on top).
- Found by the Maestro flow and fixed (test first): a form control named `children` replaces `form.children` in the browser, which broke Maestro's page reader ("Could not retrieve hierarchy"). The dialog's field is `childCount`; the API field stays `children`. jsdom does not copy this browser behaviour, so the regression test checks that no control is named after a property of the form element (`name` is allowed: it is read through the attribute, and the contact form uses it too).
- Also fixed during the visual check: the "Your details" legend sat on the divider (a fieldset draws its legend into its own top border), so the divider moved to a wrapper; and the room type and pickup selects now show the API's messages for `hotels.0.roomTypeId` and `startCity` (they were mapped but not shown).
- The Maestro flows scroll to the list state, because Maestro's headless window has a viewport of about 650 px and the empty state sits below it. The existing `05_trips/tr01_trips_smoke.yaml` (M1-04) does not, and failed locally for that reason on November 14th, 2026 (the trips page itself renders its empty state correctly); it is not changed in this slice.
- Port 3200 was taken by another process, so the local checks used a production build on port 3300.

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL), unit | `src/app/(public)/hotels/page.test.tsx`, `src/app/_components/layout/SiteHeader/*.test.tsx` | `shows the band with breadcrumb, eyebrow, h1 and intro`, `exports the title, description and canonical URL`, `shows the call to action`, `uses the overlay header on /hotels` |
| AC-2 | Component (RTL), unit | `hotels/_components/HotelFilter.test.tsx`, `src/hooks/use-listing-filter.test.ts`, `src/lib/utils.test.ts` | `shows a card per hotel in the API order`, `counts destinations and orders the chips by count`, `filters by destination and presses the chip`, `writes and reads ?destination=`, `announces the number shown`, `countHotelDestinations` |
| AC-3 | Component (RTL), unit | `src/app/(public)/transport/page.test.tsx`, `SiteHeader/*.test.tsx` | `shows the band with breadcrumb, eyebrow, h1 and intro`, `exports the title, description and canonical URL`, `shows the call to action`, `uses the overlay header on /transport` |
| AC-4 | Component (RTL), unit | `src/app/_components/shared/VehicleCard.test.tsx`, `transport/_components/VehicleFilter.test.tsx`, `src/lib/utils.test.ts` | `shows the type badge, description, passengers, features and price`, `shows Price on request`, `steps through photos and opens the viewer`, `shows only types with vehicles, in order`, `filters by ?type= and treats unknown values as All`, `countVehicleTypes` |
| AC-5 | Component (RTL + MSW), unit | `hotels/_components/HotelResults.test.tsx`, `transport/_components/VehicleResults.test.tsx`, `src/lib/api/public.test.ts` | `shows three skeletons while loading`, `shows no match with Clear filter and focuses All`, `shows the empty state and hides the filter`, `shows the error with Try again and hides the filter`, `getHotels and getVehicles load every page and return null on failure` |
| AC-6 | Component (RTL) | `src/app/(public)/_components/quote-dialog/QuoteDialog.test.tsx`, `src/app/_components/shared/HotelCard.test.tsx`, `destinations/[slug]/_components/DestinationHotels.test.tsx` | `opens with the hotel summary and price`, `opens with the vehicle summary and Price on request`, `moves focus in and back to Get a quote on close`, `closes with Escape and Close`, `HotelCard calls onQuote`, `the destination page's hotel opens the dialog` |
| AC-7 | Component (RTL), hook | `quote-dialog/QuoteDialog.test.tsx`, `src/hooks/use-quote-dialog.test.ts`, `src/app/_components/shared/form/DateField.test.tsx` | `DateField shows Choose a date, picks a date and shows it as November 20th, 2026`, `DateField disables days before today`, `DateField marks the error with aria-invalid`, `lists Let us choose and the room types`, `hides the room type without room types`, `rejects a past check-in and a check-out not after check-in`, `requires both dates`, `rejects zero rooms and zero adults` |
| AC-8 | Component (RTL), hook | `quote-dialog/QuoteDialog.test.tsx`, `use-quote-dialog.test.ts` | `shows the vehicle fields with their defaults`, `rejects a past start date`, `rejects days outside 1 to 365`, `rejects zero vehicles` |
| AC-9 | Hook (MSW), unit, component | `src/hooks/use-quote-request.test.ts`, `use-quote-dialog.test.ts`, `src/lib/utils.test.ts`, `QuoteDialog.test.tsx` | `sends the hotel body without roomTypeId for Let us choose`, `sends the transport body without startCity for Other`, `sends email and notes only when filled`, `sends once while a send is in flight`, `keeps Your details between items and resets the item fields and notes`, `keeps the submission key across retries and makes a new one after sent`, `uses Other countries' code`, `marks invalid fields and focuses the first`, `no send without a Turnstile key in production` |
| AC-10 | Hook (MSW), component (RTL + MSW) | `use-quote-request.test.ts`, `QuoteDialog.test.tsx` | `shows Request sent and focuses the heading`, `shows We already have this request with Change details keeping the values`, `shows the 429 alert and keeps the values`, `maps 400 field errors to their fields`, `shows the failure alert on a network error and a 500`, `resets the Turnstile token after each answer` |
| AC-11 | Visual (Playwright MCP), E2E (Maestro), repo checks | `.maestro/06_hotels/ht01_hotels_smoke.yaml`, `.maestro/07_transport/tp01_transport_smoke.yaml`, skill `visual-check` | 375 and 1280 px in light and dark for both routes, the destination hotels and the open dialog; the flows green locally and in CI; lint, format, typecheck, test, build |

Red (each test seen failing for the missing behaviour; new modules first as stubs that render or return nothing):

- Date helpers (`formatCalendarDate.test.ts`): 3 failed (`pakistanToday is not a function`, `dateFromCalendarDate is not a function`).
- `DateField.test.tsx`: 5 failed (`Unable to find … role "button" and name "Check-in"`); later 1 more for `month` (`January 2027` grid not found).
- Cards (`HotelCard.test.tsx`, `VehicleCard.test.tsx`): 13 failed (the vehicle card missing; the hotel card still rendered the removed `quoteHref` link).
- Loaders (`public.test.ts`): 3 failed, 15 passed.
- List helpers (`listings.test.ts`): 4 failed.
- `use-quote-request.test.ts`: 10 failed.
- Form rules and bodies (`quote-form.test.ts`, first as `use-quote-dialog.test.ts`): 10 failed, 3 passed (cases an empty stub already met).
- `QuoteDialog.test.tsx`: 19 failed (`Unable to find role="dialog" and name "Get a quote"`); later the `children` regression (`expected [ 'children' ] to deeply equal []`) and the select errors test, 1 failed each.
- Hotels route (`hotels/**`, header test): 15 failed; transport route (`transport/**`): 12 failed, 1 passed (the shared skeleton).
- Destination hotels (`DestinationHotels.test.tsx`): 1 failed (no dialog).

Green (November 14th, 2026): `npm test` 110 files, 535 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` passes (`/hotels` and `/transport` static, revalidated every 5 minutes).

Maestro (local, production build on port 3300 with the local API): `06_hotels/ht01_hotels_smoke` passes through the data path (the first card's "Get a quote" opens the dialog, Close shuts it); `07_transport/tp01_transport_smoke` passes through the empty-state path (the local API has no published vehicles). `03_contact` and `04_destinations` also pass. The error path (CI, no API) is the same branch as M1-03's flow.

Visual check (AC-11; the Playwright MCP was not available in this session, so the cached Playwright Chromium was driven through the DevTools protocol by a scratch script, no package added): `/hotels`, the hotel dialog, its calendar and the inline errors, `/transport` and `/destinations/naran` with its hotel dialog, at 375 and 1280 px in light and dark. No sideways scroll and no hydration warnings anywhere; the dialog is a bottom sheet on phones, clears the header and fits the viewport; the calendar sits above the dialog with 44 px days; Escape closes the calendar only. The only console errors are Next's prefetch of `/request-quote` (404 until M1-06), as on the other pages. Screenshots: `.playwright-mcp/m1-05/` (gitignored).

Not yet done (AC-11): the vehicle cards and the transport dialog against real data (the local API has no published vehicles; both are covered by the component tests), API photos (the local seed still uses `picsum.photos`, outside `IMAGE_HOSTS`, so cards show the neutral block), and the flows in the pull request's `e2e` job. The spec stays `approved` until the owner confirms these.
