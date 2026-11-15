# M1-02 About and contact pages

Status: approved
Repo: web
Related spec: API `M1-04-quote-request-and-contact` (done; `POST /api/v1/public/contact`, guide `turaco-api/docs/reference/public-form-setup.md`). Builds on web M0-03, M0-04, M0-05, M0-15 (Turnstile site key), M1-01 (landing sections and `CONTACT_NUMBERS`) and the approved mockups `m1-10-contact.html` and `m1-11-about.html` (M0-11 round 5).
Drafted: November 12th, 2026. Owner answers: November 12th, 2026 (Decisions 1 to 4; every recommended option).
Approved: November 12th, 2026 (owner in chat). Questions and answers: `docs/specs/M1-02-about-and-contact-pages-notes.md`.

## Goal

Build `/about` and `/contact` from the approved mockups. The about page tells the company story and leads the visitor to a quote request or WhatsApp. The contact page shows every way to reach the team and has the contact form: name, phone, preferred contact, email, city and message, protected by Cloudflare Turnstile and a honeypot, sent to `POST /public/contact` and answered in place with a thank-you message.

## Non-goals

- No quote form, quote dialogs or `submissionKey` (M1-05, M1-06). The contact endpoint has no duplicate check and no `submissionKey`.
- No changes to `docs/design/mockups`. Where the app differs from the mockups (phone links, full office address, API enum values in links), the mockups stay as they are; the fixes are in the mockup follow-up in `docs/PROGRESS.md`.
- No Open Graph image, sitemap, robots or JSON-LD (M1-07). This slice sets only the title, description and canonical URL of each page.
- No analytics events (no analytics tool chosen yet).
- No Maestro flow that sends a real message: CI has no API, so the flows stop at the form's own validation (AC-10).
- No production build check that rejects a missing or test site key, and no smoke submission after go-live: they stay in M1-06 and M7 (M0-15 Decisions). The only CI change is the e2e job's test site key (Decision 3), which M0-15 planned for "the first form flow", now this slice.
- No "Turaco Ventures in numbers" section and no "Draft text" or "Placeholder numbers" badges (Decision 4); no final copy, figures or photos from the owner yet; no API change.

## Acceptance criteria

AC-1 (About page)
Given `/about`,
When it renders,
Then it shows, in this order and as in `m1-11-about.html`: the photo hero under the overlay header (breadcrumb Home / About, eyebrow "About Turaco Ventures", h1 "Mountains are calling you. We plan the way there.", intro line); "Our story" with the three draft paragraphs and the captioned photo, without the mockup's "Draft text" badge; "What we offer" with four items whose links go to `/trips`, `/request-quote?need=trip&category=custom`, `/hotels` and `/transport`; the "Who we travel with" tiles of the landing page (the same component, API category values in the links, M1-01 AC-5); "Why travel with us" with six items; and the call to action "Tell us where you want to go" with "Request a quote" (`/request-quote`) and WhatsApp (`WHATSAPP_LINK`). The mockup's "Turaco Ventures in numbers" section is not built (Decision 4). The page makes no API call.

AC-2 (Overlay header, metadata and indexing)
Given `OVERLAY_HEADER_ROUTES` in `src/lib/constants.ts`,
When `/about` or `/contact` renders,
Then both routes are in the list (the header is transparent over the photo or navy band and turns solid after 8 px, M0-04 AC-6), and each page exports a title ("About us | Turaco Ventures", "Contact us | Turaco Ventures"), a description and a canonical URL, and is indexable (no `noindex`).

AC-3 (Contact page and contact details)
Given `/contact`,
When it renders,
Then it shows the navy title band (breadcrumb Home / Contact, h1 "Contact us", the intro line), the form card, and the "Contact details" aside: "Talk to us" lists `CONTACT_NUMBERS` with +92 305 3554532 as "WhatsApp" with a WhatsApp link only (no `tel:` link anywhere uses it) and +92 330 5978097 as "Call or WhatsApp" with a WhatsApp link and a `tel:+923305978097` link; "Follow us" links `FACEBOOK_LINK` and `INSTAGRAM_LINK`; "Office" shows `OFFICE_ADDRESS`; "Looking for a price?" links to `/request-quote`. Every link and button is at least 44 px tall.

AC-4 (Form fields)
Given the contact form,
When it renders,
Then it has, each with a visible label linked to its control: "Your name" (required), "Phone" (required) with a "Country code" select (Pakistan +92 selected, then UAE +971, Saudi Arabia +966, Qatar +974, Oman +968, UK +44, USA +1, Canada +1, Other countries) and the number input (placeholder "300 1234567", hint "Pakistani or international number. We reply on it."); choosing "Other countries" shows a "Country code" text input (for example "+49"); "How should we contact you?" as a radio group (WhatsApp checked by default, Call); "Email (optional)", "Your city (optional)" and "Message (optional)" (placeholder "Your question, travel dates or group size"); the Turnstile widget; a "Send message" button, which has `aria-disabled="true"` until the widget has given a token (API guide `public-form-setup.md` 5.5: the button stays disabled until the token exists; `aria-disabled` keeps it focusable, so a press still runs the checks of AC-5 but sends nothing); and "No account needed.". The heading "Send us a message" is the form's accessible name.

AC-5 (Validation on the web)
Given the form with bad input,
When the visitor presses "Send message",
Then nothing is sent, the alert "Please check the marked fields." appears, each bad field shows its message inline with `aria-invalid` and focus moves to the first bad field. The rules follow the API DTO: name 2 to 120 characters ("Enter your name"); phone 6 to 20 digits, spaces, dashes or brackets ("Enter a phone number, for example 300 1234567"); the other-country code `+` and 1 to 3 digits ("Enter a country code, for example +49"); email valid when given, at most 254 characters ("Enter a valid email, for example name@example.com"); city at most 120 and message at most 2000 characters; a Turnstile token is present ("Complete the security check", under the widget). Values are trimmed before the check.

AC-6 (Sending)
Given a valid form,
When the visitor presses "Send message",
Then the web calls `createPublicContactLead` once through the generated client with `name`, `countryCode` ("+92" or the typed code), `phoneNumber` (as typed, trimmed), `preferredContact`, `turnstileToken`, `website` (the honeypot value) and `email`, `city` and `message` only when filled; while it waits the button reads "Sending…", is disabled with `aria-disabled`, and a second press or Enter sends nothing more.

AC-7 (Thank-you message in place)
Given the API answers 201,
When the response arrives,
Then the form is replaced by a `role="status"` block with the heading "Thank you, we have your message" (focused), the line "We will reply on WhatsApp at <code> <number>." (or "We will call you at <code> <number>." when Call was chosen), "Request a quote" (`/request-quote`), "Send another message" and "Browse trips" (`/trips`), as in the mockup (corrected during implementation; the draft said "the WhatsApp action"). "Send another message" brings back an empty form with a fresh Turnstile widget and moves focus to "Send us a message".

AC-8 (Failures keep the visitor's details)
Given the API answers with an error or cannot be reached,
When the response arrives,
Then every field keeps its value, the Turnstile widget is reset (a token works once), "Sending…" ends, and:
- 400 with field errors: each message shows inline on its field (`name`, `phoneNumber` and `countryCode` on Phone, `email`, `city`, `message`; `turnstileToken` and `website` under the security check) and focus moves to the first one;
- 429: the inline alert "You have sent several messages in the last hour. Please try again later, or send your message on WhatsApp." with a WhatsApp link;
- 400 without field errors, other HTTP errors and network failures: the toast "We could not send your message" with "Your message is still on the page. Try again, or send it on WhatsApp." and a WhatsApp action (Decision 1).

AC-9 (Spam protection)
Given the form,
When it renders,
Then:
- With `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set, Cloudflare's script `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` loads once through `next/script` (`afterInteractive`) and the widget is rendered into its container with the site key, as in the API guide `public-form-setup.md` 5.5 (Decision 2, no package). Its `callback` hands the token to the form; `expired-callback` and `error-callback` clear it, and an expired token shows "The security check expired. Please complete it again." The widget is reset after every response (guide 5.5 and 5.7: a token works once and lasts about 300 seconds).
- Without the key, outside a production build (`npm run dev` on a fresh clone, unit tests): the widget is replaced by the note "Security check skipped (no site key)" and the form sends Cloudflare's dummy token `XXXX.DUMMY.TOKEN.XXXX`, which the local API accepts both with an empty `TURNSTILE_SECRET_KEY` (verification skipped outside production) and with the test secret (guide 4.3 and 5.2) (Decision 3).
- Without the key in a production build (for example a Vercel preview, which has no key by M0-15's decision): the form shows "The form is not available right now. Send us your message on WhatsApp." with the WhatsApp link, Send stays disabled and nothing is sent; the contact details still show.
- The honeypot input `website` is outside the visible layout, out of the tab order (`tabIndex={-1}`), hidden from screen readers (`aria-hidden` wrapper) and `autoComplete="off"`; its value is sent as it is, so the API rejects a bot that fills it (400).

AC-10 (Visual match, E2E and repo checks)
Given `npm run dev` with the local API,
When `/about` and `/contact` are screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`) and a message is sent once by hand with Cloudflare's test site key,
Then both pages match their mockups (with the differences listed under Non-goals and Decision 4), with no sideways scroll and no console errors or hydration warnings, and the lead appears in the API database with `requestType = general`. The Maestro smoke flows `.maestro/02_about/ab01_about_smoke.yaml` (hero heading, "What we offer", the call to action) and `.maestro/03_contact/ct01_contact_smoke.yaml` (contact details, then "Send message" on the empty form shows "Enter your name") pass locally and in CI (the e2e job builds with Cloudflare's always-pass test site key `1x00000000000000000000AA`, Decision 3), and `npm run lint`, `format:check`, `typecheck`, `test` and `build` pass, with no hand-written file over 200 lines.

## Affected modules

- Routes, new: `src/app/(public)/about/page.tsx` (metadata, sections in order) and `src/app/(public)/contact/page.tsx` (metadata, title band, form card, contact details).
- Route components, new:
  - `src/app/(public)/about/_components/`: `AboutHero.tsx`, `OurStory.tsx`, `WhatWeOffer.tsx`, `WhyTravelWithUs.tsx`, `AboutCta.tsx`. Static copy lives in the component that shows it.
  - `src/app/(public)/contact/_components/`: `ContactForm.tsx` (client: fields, alert, buttons), `ContactSent.tsx` (the thank-you block), `ContactDetails.tsx` (the aside).
  - `src/app/(public)/_components/TurnstileWidget.tsx` (client: `next/script`, the container, the skipped note and the load error; in the route group's folder because M1-05 and M1-06 reuse it).
- Reused without change: `src/app/(public)/_components/AudienceTiles.tsx` and `LandingSection.tsx` (the about page sits in the same `(public)` group), `src/app/_components/shared/form/TextField.tsx`, `TextareaField.tsx`, `SelectField.tsx`, `FieldFrame.tsx`, `src/app/_components/shared/icons/BrandIcons.tsx`.
- Shared components, new, in `src/app/_components/shared/form/` (props in, JSX out; M1-05 and M1-06 reuse them): `PhoneField.tsx` (country code select, "Other countries" code input, number input, one label, hint and error) and `ChoiceField.tsx` (a `fieldset` with `legend` and native radio inputs styled as in the mockup with `has-checked:`).
- Hooks, new: `src/hooks/use-contact-form.ts` (react-hook-form with the zod schema, the TanStack Query mutation, field error mapping, sent and reset state) and `src/hooks/use-turnstile.ts` (renders the widget into a ref once the script has loaded, returns the token and `reset()`, and gives the dummy token or the unavailable state when the key is missing; the `window.turnstile` type is declared here, as in the API guide 5.5).
- The send call: `apiRequest(() => apiClient.POST('/api/v1/public/contact', { body }))` inside the mutation in `src/hooks/use-contact-form.ts` (STANDARDS 13.7 pattern; no separate file for one call).
- `src/lib/constants.ts`: `/about` and `/contact` in `OVERLAY_HEADER_ROUTES`; `PHONE_COUNTRY_CODES` (the select options, shared with M1-06); `TURNSTILE_SCRIPT_URL`; `TURNSTILE_DUMMY_TOKEN` (`XXXX.DUMMY.TOKEN.XXXX`).
- `src/app/_components/ui/sonner.tsx` (`npx shadcn add sonner`, restyled to the tokens and trimmed to the Tailwind rules like the other primitives) and the `Toaster` in `src/app/(public)/layout.tsx`; `package.json` and `package-lock.json` gain `sonner` only (Decision 1).
- `src/test/handlers` (MSW): `POST /api/v1/public/contact` with 201, 400 (field errors), 429 and a network error; `src/test/setup.ts` or the hook test: a `window.turnstile` stub (a browser API, like the `matchMedia` stub).
- `.maestro/02_about/ab01_about_smoke.yaml`, `.maestro/03_contact/ct01_contact_smoke.yaml`, `.maestro/config.yaml` (the new folders).
- `.github/workflows/ci.yml`: the `e2e` job's `env` gains `NEXT_PUBLIC_TURNSTILE_SITE_KEY: 1x00000000000000000000AA` (Cloudflare's public test key, not a secret; Decision 3).
- `docs/PROGRESS.md`; `docs/design/DESIGN.md` (a Toast row for Sonner in the component table, and any new token or utility).
- `docs/specs/M0-15-public-form-environment.spec.md`: a note that M1-02 takes over the e2e test key and the runtime missing-key behavior (written with these decisions).

## API contract

Generated client operation (already in `openapi/openapi.json`, synced November 9th, 2026; the API's newer export only adds M2 staff endpoints); no hand-written types or URLs.

| Operation | Request | Response used |
| --- | --- | --- |
| `createPublicContactLead` `POST /api/v1/public/contact` | `CreateContactRequestDto`: `turnstileToken` (1 to 2048), `website?` (honeypot, must be empty), `name` (2 to 120), `countryCode` (`^\+?\d{1,3}$`), `phoneNumber` (`^[\d\s\-()]{6,20}$`), `email?` (email, at most 254), `city?` (at most 120), `preferredContact?` (`whatsapp`, `call`), `message?` (at most 2000, saved as the lead's notes) | 201 `LeadCreatedResponseDto` (`data.leadId`, `data.requestType` = `general`); the web shows none of it. 400 (bad input, failed Turnstile, filled honeypot) and 429 (more than five per hour per IP) in the standard error shape |

- The form's zod schema is built from the generated `schemas.CreateContactRequestDto` (extended with the web's messages and the "Other countries" field), so the rules cannot drift from the API's types; the length and pattern limits above come from the API DTO, because `openapi.json` does not carry them.
- The API sets the lead's source, status and owner; the web sends none of them.

## Data and transaction behavior

- `/about` is static (prerendered, no data). `/contact` is a static page with one client island, the form; no data is loaded.
- The send is a TanStack Query mutation (`useMutation`), not a query: no query key, nothing to invalidate.
- Double submit: the button is disabled while the mutation is pending and the submit handler returns early if one is in flight (AC-6). There is no `submissionKey` for contact messages, so a retry after a dropped connection can create a second lead; the API decided this (no duplicate check for messages).
- A Turnstile token works once and expires after about 300 seconds: the widget is reset after every response, success or failure, and after it expires (API guide 5.5 and 5.7).
- No URL state, no local storage. Form values live in react-hook-form only; a reload clears them.
- "Send another message" resets the form to its defaults (Pakistan +92, WhatsApp).

## Authorization behavior

Not applicable: two public, indexed pages. Guests and signed-in visitors see the same content; the endpoint is public and needs no session.

## Error behavior

- Field rules on the web first (AC-5); the API checks again and its 400 field errors are shown on the matching fields (AC-8). The web shows the API's field messages as they are (M0-03 decision).
- 429 and network failures use the web's own wording (AC-8), because the visitor needs the WhatsApp way out; the API's message is not shown for them.
- A failed Turnstile check (400 on `turnstileToken`; in production also a missing or wrong `TURNSTILE_SECRET_KEY` on Render, guide 5.8) shows "The security check failed. Please try again." under the widget (the web's wording) and resets it.
- A widget that cannot load (script blocked, offline) shows "The security check did not load. Reload the page, or send your message on WhatsApp." and the WhatsApp link; the form keeps its values.
- 401, 403, 404 and 409: not expected from this endpoint; any other HTTP error is handled like a network failure (toast).
- The about page has no loading, empty or error states (no data). The contact page's only async state is sending.

## Observability behavior

- No analytics events in this slice.
- Errors are not logged with personal data: no name, phone, email, message or Turnstile token in the console or in error reports. A failed send logs once in development with the operation name and status only.
- No console errors or hydration warnings on either page (AC-10). The Turnstile script loads after hydration, so server and client HTML match.

## Mockup reference

- `docs/design/mockups/m1-10-contact.html`: title band, form with the "Mockup only" state switch (form, errors, sending, sent, failed; the switch is not built), contact details aside. The phone links differ (AC-3), the office line uses the full address, and the 429 alert is new (AC-8).
- `docs/design/mockups/m1-11-about.html`: hero, story, figures, what we offer, audience tiles (built with the landing component and API values, not the mockup's `friends` and `abroad`), why travel with us, call to action.
- `docs/design/DESIGN.md`: form fields, radio chips, alert, toast and button variants (`whatsapp`, `inverse`, `outline`).

## Dependencies

- `sonner` (MIT, the shadcn toast, added with `npx shadcn add sonner`; Decision 1). Turnstile is loaded from Cloudflare's script URL with `next/script`, no package (Decision 2).

## Assumptions

- The "Who we travel with" tiles on the about page are the landing component as it is (heading "Trips for every kind of traveller"), since the mockup shows the same tiles and copy.
- The about page's "What we offer" links to `/trips`, `/hotels` and `/transport` 404 until M1-03 to M1-05, like the landing page's links.
- The country code list is the mockup's. "Canada +1" and "USA +1" both send `+1`.
- The thank-you line shows the number the visitor typed, with the chosen code, and switches to "We will call you at ..." when Call was chosen (the mockup shows only the WhatsApp line).
- The about hero and story photos are the mockup's placeholders from `public/images/web/` (`group-valley.jpg`, `group-skardu.jpg`).
- The required asterisk and the "(optional)" label text come from `FieldFrame`; if it has no optional marker yet, the label text carries "(optional)".

## Decisions (owner, November 12th, 2026)

1. Toast library: add `sonner` through `npx shadcn add sonner` (MIT, the shadcn default; uses `next-themes`, which we already have). The failure toast of AC-8 uses it. M0-05 left this choice to the first form slice.
2. Turnstile widget: no package. A small hook and widget load Cloudflare's script with `?render=explicit` through `next/script` and render the widget, following the pattern in the API guide `turaco-api/docs/reference/public-form-setup.md` 5.5 (callbacks for the token, expiry and errors; reset after each response). Tests stub `window.turnstile` (a browser API, like the `matchMedia` stub). Rejected: `@marsidev/react-turnstile`, a dependency for about 40 lines of code.
3. Missing site key (AC-9): outside a production build the form shows "Security check skipped (no site key)" and sends the dummy token `XXXX.DUMMY.TOKEN.XXXX`, which the local API accepts with an empty or test secret; a production build without the key shows "The form is not available right now" with WhatsApp and sends nothing (this matches M0-15: preview deployments have no key and their forms do not submit). The CI `e2e` job builds with Cloudflare's test site key `1x00000000000000000000AA`, which M0-15 planned for the first form flow, so the Maestro contact flow sees a working widget. Unchanged from M0-15: the production build check against a missing or test key (M1-06) and the go-live smoke submission and alerting (M7).
4. About copy and figures: the story ships as drafted, without the "Draft text" badge; "Turaco Ventures in numbers" is left out until the owner sends real figures (a small follow-up then adds it back from the mockup). The story and "Why travel with us" texts stay placeholder copy the owner may edit at any time (M0-11). Owner inputs still open: real figures, final story text and photos (listed in `docs/PROGRESS.md`).

## Open questions

None.

## Implementation notes (November 12th, 2026)

- Files as built, where they differ from the plan above:
  - `src/app/_components/shared/Breadcrumb.tsx` (new, with its test): the about hero and the contact title band share it, and M1-03 to M1-05 will too.
  - `src/app/(public)/contact/_components/ContactFields.tsx` holds the fields, so `ContactForm.tsx` stays well under 200 lines; the form card, alerts, honeypot, widget and Send button stay in `ContactForm.tsx`.
  - The send call lives in the hook's mutation (see Affected modules); no `src/lib/api` file was added.
  - The contact page passes `siteKey` and `isProduction` (`env.NODE_ENV === 'production'`) from the server to the client form, so the form's behaviour does not depend on the test machine's `.env`.
  - `src/test/turnstile.ts` (the `window.turnstile` stub) and `src/test/handlers/contact.ts` (201, 400, 429, network error; the 201 handler joins the default handlers).
- `src/app/_components/ui/sonner.tsx`: the CLI file with the card colours and radius, the mockup's error icon, `bottom-right` with a 6rem bottom offset so toasts sit above the floating WhatsApp button; the CLI's unknown `cn-toast` class was dropped. `sonner` 2.0.8 (MIT) is the only new dependency.
- React Compiler lint (`react-hooks/refs`) treats any value named `*Ref` as a ref, so the hook returns `attachContainer` (a callback ref) instead of `containerRef`, and `submit` calls `handleSubmit(send)` on the event, not while rendering.
- The form's zod schema has its own fields (country choice, other code); the body is typed by the generated `CreateContactRequestDto`, so a renamed API field fails `npm run typecheck`. The "Other countries" code check runs with `when: () => true`, so its error shows together with the other fields' errors.
- The script load error is tested by calling the hook's `onScriptError` (what `next/script` calls on a failed load): jsdom loads no scripts, and `next/script` caches each URL for the whole test file, so a dispatched `error` event reaches only the first render.
- Maestro: the "Send message" button's own text ends with a space before its arrow icon, so the flow matches `'Send message.*'`. Elements below the fold are reached with `scrollUntilVisible`.

## Test evidence

Plan:

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL) | `src/app/(public)/about/_components/*.test.tsx`, `src/app/(public)/about/page.test.tsx` | `shows the hero with breadcrumb and h1`, `links the four offers`, `shows six reasons`, `links the call to action to the quote form and WhatsApp`, `renders the sections in order` |
| AC-2 | Unit (Vitest, node) | `src/app/(public)/about/page.test.tsx`, `src/app/(public)/contact/page.test.tsx`, `src/app/_components/layout/SiteHeader/*.test.tsx` | `exports the title, description and canonical URL`, `uses the overlay header on /about and /contact` |
| AC-3 | Component (RTL) | `src/app/(public)/contact/_components/ContactDetails.test.tsx` | `links the WhatsApp-only number to wa.me only`, `links the call number to WhatsApp and tel:`, `shows the social links and the office address`, `links to the quote form` |
| AC-4 | Component (RTL) | `src/app/_components/shared/form/PhoneField.test.tsx`, `ChoiceField.test.tsx`, `src/app/(public)/contact/_components/ContactForm.test.tsx` | `lists the country codes with Pakistan first`, `shows the code input for Other countries`, `checks WhatsApp by default`, `labels every field` |
| AC-5 | Hook + component (RTL) | `src/hooks/use-contact-form.test.ts`, `ContactForm.test.tsx` | `rejects a short name`, `rejects a bad phone and country code`, `rejects a bad email`, `requires the security check`, `shows the alert and focuses the first bad field`, `sends nothing when invalid` |
| AC-6 | Component (RTL + MSW) | `ContactForm.test.tsx` | `sends the trimmed body with only filled optional fields`, `shows Sending… and sends once on a double press` |
| AC-7 | Component (RTL + MSW) | `ContactForm.test.tsx`, `ContactSent.test.tsx` | `replaces the form with the thank-you message and focuses it`, `says we will call when Call was chosen`, `Send another message clears the form and focuses the form heading` |
| AC-8 | Component (RTL + MSW) | `ContactForm.test.tsx` | `maps 400 field errors to the fields`, `shows the 429 alert with WhatsApp`, `shows the failure toast on a network error`, `keeps the values and resets the widget after a failure` |
| AC-9 | Hook + component (RTL) | `src/hooks/use-turnstile.test.ts`, `src/app/(public)/_components/TurnstileWidget.test.tsx`, `ContactForm.test.tsx` | `loads the script once and renders with the site key`, `hands the token to the form and resets it`, `shows the load error`, `keeps the honeypot out of reach and sends its value`, `clears the token and asks again when it expires`, `sends the dummy token without a site key outside production`, `shows the form as unavailable without a site key in production` |
| AC-10 | Visual (Playwright MCP), E2E (Maestro), manual send, repo checks | `.maestro/02_about/ab01_about_smoke.yaml`, `.maestro/03_contact/ct01_contact_smoke.yaml`, skill `visual-check` | 375 and 1280 px in light and dark; both flows green locally and in CI; one message sent by hand to the local API; lint, format, typecheck, test, build |

Red (each test seen failing for the missing behaviour; new components first as stubs that render nothing):

- Batch 1 (header routes, about sections and page, contact page metadata, ContactDetails, PhoneField, ChoiceField): 20 failed, 5 passed (the existing header tests). For example `expected undefined to be 'About us | Turaco Ventures'`, `Unable to find ... role "complementary" and name "Contact details"`, `data-overlay ... "true"` for `/about` and `/contact`. Breadcrumb: 1 failed (`Unable to find ... role "navigation" and name "Breadcrumb"`).
- Batch 2 (contact form hook, Turnstile hook and widget, ContactSent, ContactForm): 35 failed, 5 passed (ContactDetails and one Turnstile mode case). For example `expected {} to deeply equal { name: 'Enter your name' }`, `expected 'widget' to be 'skipped'`, `The Turnstile widget was not rendered`.
- Public layout toast area: 1 failed (`Unable to find ... role "region" and name /Notifications/`).

Green (November 12th, 2026): `npm test` 71 files, 243 tests passed; `npm run lint`, `npm run typecheck` and `npm run format:check` clean; `npm run build` passes with `/about` and `/contact` prerendered.

Maestro (local, CLI 2.12.0, headless 1280x800, production build on port 3100): `ab01_about_smoke` and `ct01_contact_smoke` pass. `hm01_home_smoke` (M1-01) times out locally at "Plan your trip with a real person" (40 s scroll); it fails the same way in a build without this slice's only home page change (the Toaster), so it is a local timing issue of that flow, not caused by M1-02. CI has run it green.

Not yet done (AC-10): the 375 and 1280 px screenshots in light and dark (the Playwright MCP is not available in this session), the manual send to the local API with the lead check, and the flows in the pull request's `e2e` job. The spec stays `approved` until the owner confirms these.

AC-10 visual check, November 15th, 2026 (`main` at `9693e5b`, `npm run dev` against the local API): Playwright (`playwright-core` 1.64 alpha, the build the pinned `@playwright/mcp@0.0.83` uses, headless Chromium 1248, driven by a script) took full-page screenshots of `/about`, `/contact`, `m1-11-about.html` and `m1-10-contact.html` at 375 x 812 and 1280 x 800 in light and dark (under the ignored `.playwright-mcp/m1-02/`).

- Pass: both pages show every section in the mockups' order, in both themes and at both widths; the about page leaves out "Turaco Ventures in numbers" and the "Draft text" badge (Decision 4), the contact page leaves out the mockup's state switcher.
- Pass: no sideways scroll; no console errors or hydration warnings from the app. The contact page logs 16 messages, all from Cloudflare's Turnstile frame (`challenges.cloudflare.com`: its own content security policy and browser probes), none from the app.
- Pass: the phone links follow AC-10 and M0-17 (+92 305 3554532 WhatsApp only; +92 330 5978097 "Call" and "WhatsApp"); the "How should we contact you?" choices are 151 x 44.
- Difference 1: on `/about`, "Trips for every kind of traveller" sits on the page background; the mockup puts it on the muted band (`bg-muted`, `oklch(0.945 0.016 85)`).
- Difference 2: on `/contact`, "(optional)" in the Email, Your city and Message labels is semibold like the label; the mockup sets it in a muted regular `<span>` (weight 400, `muted-foreground`).
- Minor: the breadcrumb "Home" link is 36 x 44 (44 tall, under 44 wide); "Skip to content" is 32 x 24 but stays off screen until focused.
- Manual send not done: the local `.env` holds the real Turnstile site key (`0x4AAA…`, seen in the served JavaScript), whose challenge gives no token on localhost to an automated browser, so "Send message" stayed disabled and nothing was sent. It needs the test key `1x00000000000000000000AA` locally (M0-15 Rollout step 1), or a send by hand.

