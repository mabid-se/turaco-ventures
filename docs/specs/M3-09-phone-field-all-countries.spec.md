# M3-09 Phone field with all countries

Status: approved
Approved: December 4th, 2026 (owner: "approved, go ahead")
Repo: web
Related spec: web M1-02 (phone field), M2-13 (one box), M3-08-m3-mockups (Q7 A), M3-02-vendors-panel
Notes: `docs/specs/M3-09-phone-field-all-countries-notes.md`

## Goal

Every phone box has one searchable country code list with every country, most used first, so no one types a code in a second box. It applies to the contact form, the quote dialogs, the profile and the vendor form.

## Non-goals

- Checking that a number is valid for its country (length rules per country). The API's `normalizePhone` stays the judge.
- Flags or pictures in the list. Detecting the country from the browser.
- Any API change: the API takes any code of 1 to 3 digits.

## Acceptance criteria

- AC-1 Given any phone box, when someone opens the country code list, then it starts with Pakistan +92, UAE +971, Saudi Arabia +966, Qatar +974, Oman +968, UK +44, USA +1 and Canada +1, then every other country A to Z.
- AC-2 Given the list, when someone types "germ", "+49" or "49", then Germany +49 shows; with no match it says "No matches".
- AC-3 Given the list, then there is no "Other countries" item and no second "Country code" box on any form.
- AC-4 Given a person in Germany sends the contact form with Germany +49 and 1512 3456789, then the API receives +49 with the number, as for Pakistan today.
- AC-5 Given a profile or vendor saved before with a code that was typed under "Other countries" (for example +49), when the form opens, then Germany +49 is picked and the number is filled in.
- AC-6 Given a saved code that several countries share (+1, +7, +44), when the form opens, then the first in the list is picked (USA +1, Russia +7, UK +44).
- AC-7 Given the M1 and M2 mockups that show a phone box, then they show the one-box list too, with no "Other countries".

## Affected modules

- `src/app/_components/shared/form/PhoneField.tsx`: the second box goes.
- The country list leaves `src/lib/constants.ts` (it is full): the first eight stay as data, the rest come from `libphonenumber-js` (Q1 A), in `src/lib/`.
- `src/lib/contact-details.ts`, `src/lib/profile.ts`, `src/lib/vendor-form.ts`, `src/lib/quote-page.ts`: no "other" branch; a saved phone finds its country by code.
- Forms using it: contact, quote dialogs, profile details, vendor details (fields only).
- Mockups: `m1-03`, `m1-06`, `m1-07`, `m1-08`, `m1-10`, `m2-12` and `mockup.js` (the shared list).

## API contract

Not applicable: no new call. The forms send the same phone fields as today (code and number).

## Data and transaction behavior

- The list is static data in the web; nothing is fetched.
- The saved value stays the country code and number, so old records need no change (AC-5, AC-6).

## Authorization behavior

Not applicable: the field is the same for everyone who sees the form.

## Error behavior

- A missing number keeps today's message for each form ("Enter a phone number, for example 300 1234567").
- The "Enter a country code" message for the second box goes, with the box.

## Observability behavior

No analytics events. Phone numbers never go to logs. No console errors.

## Decisions (owner, December 4th, 2026)

- Q1 A: the codes come from `libphonenumber-js` (MIT; new package) and the names from the browser's built-in English country names; new or removed codes arrive with a package update. No outside call while a form is open.

## Assumptions

- Country names are the short English names ("UK", "USA", "UAE" for the first eight, as today; others like "Germany").
- Mockup changes are Tests: n/a (mockups); the code changes follow strict TDD.
- AC-6 "first in the list": the eight most used come first; any other shared code takes libphonenumber-js's main
  country for it, so +7 opens as Russia, not Kazakhstan (first A to Z). The list value is the ISO code ("gb", "de").
- The search tests paste the text: filtering the 245 countries takes about 2 s in jsdom (milliseconds in a browser).
  `vitest.config.mts` gives every test 15 s, since the pre-commit hook's parallel run pushed screen tests past 5 s.

## Test evidence

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1 to AC-3 | component | `shared/form/PhoneField.test.tsx` | order, search by name and code, no second box |
| AC-4 | component (MSW) | `contact/_components/ContactForm.test.tsx`, quote dialog test | sends +49 |
| AC-5, AC-6 | unit | `lib/profile.test.ts`, `lib/vendor-form.test.ts` | code to country, shared codes |
| AC-7 | visual | mockups at 375 and 1280 px | Tests: n/a (mockup) |
| AC-4 | E2E | `.maestro` contact smoke flow | still passes (not run: needs the running API; no flow names "Other countries") |

Red (December 5th, 2026): `PhoneField.test.tsx` 8 failed (`options` undefined: the field held no list); the lib, hook
and form tests 18 failed (`otherCode` still required, +49 read as "other", no Germany option).
Green: the 9 changed files 114 passed; full run 255 files, 1598 tests passed; lint, typecheck and format check clean.
Mockups (AC-7): checked at 375 and 1280 px; each phone list has 245 countries, "germ" finds Germany +49.
