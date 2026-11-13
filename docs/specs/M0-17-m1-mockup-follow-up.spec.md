# M0-17 M1 mockup follow-up

Status: implemented
Repo: web
Related spec: M0-16-requirements-alignment-with-api (its "Follow-up slices": the web mockup task), M0-11-m1-mockups (the approved screens changed here), M1-05-transport-and-hotels-listings (built after this task, Decision Q2 of November 14th, 2026). API: none (no endpoint change; the screens follow API M1-04, M1-05 and M1-08 as built).
Drafted: November 14th, 2026. Owner answers: November 14th, 2026 (Q1 and Q2, see Decisions).
Approved: November 14th, 2026 (owner in chat: "approved, start mockups").
Implemented: November 14th, 2026; screens reviewed and accepted by the owner the same day (owner in chat: "i checked the m0-17 changes it's completed").
Tests: n/a (mockup). The repo's mockup checks still run: `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts` scan `docs/design/mockups`.

## Goal

Bring the approved M1 mockups in line with the decisions made after they were approved (M0-16, November 9th, 2026; the quote-flow update of November 7th, 2026; M1-05's answers of November 14th, 2026), so M1-05 and M1-06 are built and visually checked against screens that show what the app will do: the two contact numbers, the dropped labels, "Other countries" with its code input, "Let us choose", the too-many-requests state, the thank-you add-on note and the date picker.

## Non-goals

- No new screen and no new layout: only the items in the acceptance criteria change. The screens' sample data, photos and other text stay as approved.
- No change to `src/` (the app already follows these decisions where it is built: footer numbers in M1-01, dropped labels in M1-03 and M1-04, "Other countries" in M1-02).
- No change to the design tokens in `mockup.css` or `globals.css` (a date picker needs none; if a new utility turns out to be needed, it is added through the M0-13 rules and named in the evidence).
- Not mocked up: things the app decided that are not in the M0-16 list, such as the trips list's "Sort by" control or the itinerary weekdays (M1-04 built them from its spec; their mockups stay as they are).
- No privacy or terms screens (M1-07).

## Acceptance criteria

AC-1 (Contact numbers and office address)
Given every screen with the site footer (`m1-01` to `m1-08`, `m1-10`, `m1-11`) and the contact blocks of `m1-01` (contact strip), `m1-08` ("Prefer to talk?"), `m1-10` (contact details) and `m1-11` (contact section),
When they are opened,
Then +92 305 3554532 is a WhatsApp link (`https://wa.me/923053554532`, WhatsApp icon, label "WhatsApp") and +92 330 5978097 is the only `tel:` link (`tel:+923305978097`, phone icon, label "Call or WhatsApp"), as `CONTACT_NUMBERS` in `src/lib/constants.ts`; "WhatsApp or call" is not used for +92 305 3554532 anywhere, and no file contains `tel:+923053554532`. The office address in every footer and in the `m1-10` contact details is the exact address, "D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan" (`OFFICE_ADDRESS`; Decision Q2), wrapping on phones without sideways scroll; `m1-10`'s meta description keeps "Islamabad, Pakistan".

AC-2 (Dropped labels)
Given `m1-03-destination-detail.html` and `m1-05-trip-detail.html`,
When they are opened,
Then the "Group trip" / "Private trip" label is gone (the eyebrows on the three trip cards of `m1-03`, and the "Group trip" fact in the `m1-05` band), the `m1-03` planning card's "Group trip from" reads "Trips from" (as the app's planning card), the map card's district line ("Mansehra District") is gone with the coordinates and "Open in Google Maps" kept, and the `m1-05` departure notes ("Last of 2026" and ", first trip of the 2027 season") are gone with the date ranges and weekdays kept.

AC-3 (Phone: "Other countries" with a code input)
Given the phone field on `m1-08`, `m1-10` and the quote dialogs of `m1-06`, `m1-07` and `m1-03` (the destination page carries its own copy of the hotel dialog),
When "Other countries" is chosen in the country code select,
Then a "Country code" input appears under the number (placeholder "+49"; in the errors preview "Enter a country code, for example +49"), and it hides again for any listed country. Every phone select lists the app's countries in the app's order: Pakistan +92, UAE +971, Saudi Arabia +966, Qatar +974, Oman +968, UK +44, USA +1, Canada +1, Other countries (`PHONE_COUNTRY_CODES`). The small script only flips an attribute; the input's visibility comes from a Tailwind variant.

AC-4 (Hotel and vehicle dialogs match M1-05)
Given the quote dialog on `m1-06`, `m1-07` and `m1-03`,
When it is opened for an item,
Then: the hotel's "Room type" select starts with "Let us choose" (chosen by default), then the room types as "<name> (<capacity> people)" (for example "Standard double (2 people)", "Family room (4 people)"); the vehicle summary line reads "<type name>, up to <capacity> passengers" for every vehicle (for example "Coaster, up to 22 passengers", "Bus, up to 45 passengers"), with the type names "Car", "4x4", "Hiace", "Coaster", "Bus"; and the "Request sent" state has a "Close" button beside "Chat with us now". Everything else in the dialogs stays as approved.

AC-5 (Too many requests)
Given the state preview of `m1-08`, `m1-10` and the dialogs of `m1-06`, `m1-07` and `m1-03`,
When the new "Too many" preview state is chosen,
Then the form stays filled with the sample values, and an alert at its top says "You have sent several requests in the last hour. Please try again later, or send your request on WhatsApp." (on `m1-10`: "You have sent several messages in the last hour. Please try again later, or send your message on WhatsApp.", the app's M1-02 text) with a WhatsApp link; the send button stays available.

AC-6 (Thank-you add-on note)
Given `m1-08-request-quote.html`,
When the "Sent" preview state is shown (its sample is a trip request with no hotels and no vehicles),
Then under the summary a muted note with an info icon shows the API's `addOnNote`: "This request does not include hotels or vehicles; they are optional add-ons." A comment beside it says the note shows only when the API sends it (no hotels and no vehicles chosen).

AC-7 (Date picker)
Given the date fields of `m1-08` (trip start date, hotel check-in and check-out, transport start date) and of the `m1-06`, `m1-07` and `m1-03` dialogs,
When they are opened,
Then each is a shadcn Date Picker shape (Decision Q1): a button with a calendar icon showing "Choose a date" or a chosen date such as "November 20th, 2026", and, on the hotel dialog's check-in field, an open calendar popover sample (month heading "November 2026" with previous and next buttons, a weekday row, days before today shown disabled, the chosen day marked with `aria-selected`) that the button opens and Escape or a day closes. The native `type="date"` inputs and the header notes about them are gone. On phones each date field takes the full width of the form (two side by side from `sm`), so "November 20th, 2026" fits on one line.

AC-8 (Notes, index and README)
Given the changed screens,
When their header comments, `README.md` and `index.html` are read,
Then the `m1-06` and `m1-07` notes say the dialog sends a lead and staff prepare the quote (not "the API makes a quick quote"; quote-flow decision of November 7th, 2026), each changed screen's notes list its new states (Too many, the add-on note, the code input, the date picker), `README.md` marks every changed screen "needs review (M0-17, November 14th, 2026)" until the owner approves, and `index.html` (the design system preview) shows the Date Picker button and calendar once, beside the other form controls, with a row for it in `docs/design/DESIGN.md`.

AC-9 (Repo rules and visual check)
Given the changed mockups,
When the checks run,
Then `npm test -- src/app/tailwind-conventions.test.ts src/app/tailwind-canonical.test.ts` passes, no screen uses the `style` attribute or a `<style>` block, each changed screen opens with no console errors, and screenshots at 375 px and 1280 px in light and dark (skill `visual-check`) of `m1-03`, `m1-05`, `m1-06` (with the dialog open), `m1-07` (dialog open), `m1-08` (step 2, Too many, Sent) and `m1-10` show no sideways scroll at 375 px, tap targets of at least 44 px and visible focus on the new controls.

## Affected modules

- `docs/design/mockups/`: `m1-01-landing.html`, `m1-02-destinations-list.html`, `m1-03-destination-detail.html`, `m1-04-trips-list.html`, `m1-05-trip-detail.html`, `m1-06-hotels.html`, `m1-07-transport.html`, `m1-08-request-quote.html`, `m1-10-contact.html`, `m1-11-about.html` (footer and the items above), `index.html` (Date Picker sample), `mockup.js` (only if the code input or the date picker needs a few lines to flip attributes), `README.md`.
- `docs/design/DESIGN.md`: one component row for the Date Picker.
- `docs/PROGRESS.md`: the mockup follow-up line under Next.
- No file in `src/` (the convention tests are run, not changed).

## API contract

Not applicable: mockups only. The texts follow the built API: the `addOnNote` of API M1-05 (`LeadCreatedDto.addOnNote`), the 429 limit of API M1-04 (five forms an hour from one connection) and the optional room type of API M1-08.

## Data and transaction behavior

Not applicable: static mockups with sample data. The preview switches and the small script only flip `data-*` and `aria-*` attributes (skill `html-mockup`).

## Authorization behavior

Not applicable: public screens, no roles.

## Error behavior

The error-related states are mockup states only: the "Too many" alert (AC-5), the code input's error text (AC-3) and the existing failed, errors and duplicate previews, which stay as approved.

## Observability behavior

Not applicable: mockups send nothing and log nothing.

## Assumptions

- The contact page `m1-10` also gets the "Too many" state, although M0-16 lists the 429 state for the quote flow only: the app's contact form already shows it (M1-02), so the mockup catches up.
- Wording for the new states is the app's where the app already has it (M1-02's 429 text, `PHONE_COUNTRY_CODES`, the contact labels) and M1-05's spec where it is not built yet.
- One open calendar sample (the hotel dialog's check-in) is enough to review the picker; the other date fields show the closed button only.
- The mockups go back to "approved" in `README.md` only when the owner approves this task, as in M0-11's rounds.

## Decisions (owner, November 14th, 2026)

- Q1 Date picker in the mockups: "show in mockups". The shadcn Date Picker replaces the native date inputs on `m1-06`, `m1-07` and `m1-08`, with one open calendar sample and a sample in `index.html` (AC-7, AC-8).
- Q2 Office address: "use the exact address". Every footer and the `m1-10` contact details show "D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan" (AC-1).

## Open questions

None. All answered on November 14th, 2026 (see Decisions).

## Implementation notes (November 14th, 2026)

- Found while building: `m1-03` carries its own copy of the hotel quote dialog (its "Hotels in Naran" cards open it), so AC-3, AC-4, AC-5 and AC-7 now name it too, and it got the same changes as `m1-06`.
- On phones the date fields (and the hotel dialog's "Rooms", the transport "Days") now take the full form width; at half width "November 20th, 2026" wrapped onto two lines. From `sm` they sit two by two as before.
- The vehicle cards' capacity line also changed from "22 seats" to "Up to 22 passengers", so the cards match the dialog summary and M1-05 AC-4.
- "Today" in the calendar is bold on `bg-accent` (as shadcn's Calendar), not amber text, which was too low in contrast on cream.
- The calendar sample is positioned under its button inside the dialog's scrolling form; at 375 px its last row sits below the fold until the form is scrolled. In the app the Radix Popover floats above the dialog and flips to stay on screen.
- `mockup.js` gained two helpers that only flip attributes: `select[data-other-code]` sets `data-other` on its `[data-phone]` wrapper, and the Date Picker (`data-date-trigger` on a `data-disclosure` button, `data-date-day` buttons) marks the chosen day, writes it into the button and closes; Escape closes an open calendar before the dialog.
- The Playwright MCP was not available in this session, so the visual check used the Playwright Chromium cached on this machine, driven through the DevTools protocol by a scratch script (no package added). Screenshots: `.playwright-mcp/m0-17/` (94 files, gitignored).
- Still the browser's own picker: the phone's country code select keeps the native `<select>` (as the app's `PhoneField`); at 375 px "Other countries" shows as "Other countri" in its 144 px box, the same as in the app.

## Test evidence

Tests: n/a (mockup). Checked on November 14th, 2026:

- `npm test -- src/app/tailwind-conventions.test.ts src/app/tailwind-canonical.test.ts src/app/globals.test.ts`: 3 files, 23 tests passed. `npm run format:check` clean. No `style` attribute or `<style>` block in any screen.
- Scripted browser check (Chromium, 375 x 812 and 1280 x 800, light and dark): 148 checks passed, 0 failed, covering no sideways scroll and no console errors on all ten screens and `index.html`, plus the behaviour checks below.

| AC | Check | Evidence |
| --- | --- | --- |
| AC-1 | No screen contains `tel:+923053554532`; "Islamabad, Pakistan" remains only in `m1-10`'s meta description; every footer shows the WhatsApp link, "Call or WhatsApp" and the full address; the landing strip says "WhatsApp" and "Call or WhatsApp" (tel:); the contact page's first number has no Call button | grep; `m1-01-footer-*`, `m1-01-contact-*`, `m1-10-details-*`, `m1-0x-footer-*` screenshots: pass |
| AC-2 | No "Group trip / Private trip" eyebrows or band fact, "Trips from", no "Mansehra District", no "Last of 2026" or "first trip of the 2027 season"; dates, coordinates and the map link kept | `m1-03-planning-*`, `m1-03-trips-*`, `m1-05-band-*`, `m1-05-departures-*`: pass |
| AC-3 | Choosing "Other countries" shows the 44 px "Country code" input on `m1-03`, `m1-06`, `m1-08`, `m1-10` (and `m1-07`, same markup); "UK +44" hides it again; every list is `PHONE_COUNTRY_CODES` | Scripted: pass; `m1-06-other-code-*` |
| AC-4 | "Let us choose" first and chosen in both hotel dialogs; "Standard double (2 people)"; "Coaster, up to 22 passengers"; "Close" already on "Request sent" | Scripted: pass; `m1-06-dialog-*`, `m1-07-dialog-*`, `m1-07-cards-*` |
| AC-5 | "Too many" keeps the form and shows the alert on `m1-03`, `m1-06`, `m1-07`, `m1-08` (step 2 shown) and `m1-10` (messages wording) | Scripted: pass; `*-toomany-*` |
| AC-6 | The add-on note under the `m1-08` sent summary | Scripted: pass; `m1-08-sent-*` |
| AC-7 | No `type="date"` left; the check-in button opens the calendar (inside the viewport), days 1 to 13 disabled, 14 is today, 20 chosen; 44 px day buttons; Escape closes the calendar but not the dialog and returns focus; picking November 25th writes "November 25th, 2026" and moves `aria-selected` | Scripted: pass; `m1-06-calendar-*`, `m1-07-dialog-dates-*`, `m1-08-step1-dates-*`, `index-datepicker-*` |
| AC-8 | Header notes (all ten screens), the two "quick quote" notes corrected, `README.md` rows "Needs review (M0-17)", `index.html` statuses and Date Picker card, `DESIGN.md` Date Picker and Phone field rows | Diff review: done |
| AC-9 | Convention tests green; 375 and 1280 px, light and dark; no console errors; no sideways scroll | See above: pass |

Owner review (November 14th, 2026): accepted. The screens are "approved" again in `README.md` and `index.html`.
