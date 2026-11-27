# M2-13 Searchable selects - question and answer notes

Date: November 26th, 2026
Related spec: `docs/specs/M2-13-searchable-selects.spec.md`

## Q&A decisions

1. **Motion in this slice**
   - Question: the milestone called the slice "searchable selects and motion", but DESIGN.md has no motion rules until web `M2-12-premium-ux-direction` is written (for example, nothing yet says how a trip card on `/trips` should appear). (A) this spec covers selects only; the motion becomes its own slice after M2-12; (B) keep motion here and wait for M2-12. Recommended A.
   - Owner response: "a".
   - Final decision: (A). The motion is `M2-14-motion-on-built-screens`, waiting for the motion rules of M2-12 (moved to M8 as `M8-02-motion-on-built-screens` (owner, November 28th, 2026; decision 37)). The spec is renamed `M2-13-searchable-selects`. Spec Non-goals.
2. **Order against M2-12 and M2-05**
   - Question: M2-12 has no spec yet, and PROGRESS said M2-05 (leads inbox) builds the shared Combobox. (A) build the shared dropdown here first from the approved `m2-10` and `m2-12` mockups, and M2-05 reuses it; (B) wait for M2-12 and M2-05. Recommended A.
   - Owner response: "a".
   - Final decision: (A). M2-13 builds the dropdown now; M2-05 reuses it. M2-05 still waits for the DESIGN.md part of M2-12 (earlier owner decision, unchanged). Spec Dependencies.
3. **Search box in short lists**
   - Question: a search box helps in long lists (Destination, Hotel) but gets in the way in short ones: on a phone, "Sort by" on `/trips` would open the keyboard just to pick one of 3 options. (A) a search box only from 8 options; (B) a search box in every list. Recommended A.
   - Owner response: "explain", then "3 a" after the explanation (the example above, and the `m2-12` profile mockup, where the birth month picker has no search and the year picker has one).
   - Final decision: (A). Destination, Hotel, Trip, City (9 options) and Country code (9) get a search box; Sort by (3), Room type and Who is travelling (about 7) do not. Spec AC-7.
4. **Phone country code**
   - Question: the country code is a native select today so phones show their own picker; the approved profile mockup uses the Combobox. (A) change it here, on every form with a phone; (B) leave it for M2-07. Recommended A.
   - Owner response: "a but make sure the phone picker and phone-number input field should act as 1 field not 2 fields."
   - Final decision: (A), with the code and the number in one box: one border, one focus ring, the whole box marked invalid with one error message. This differs from `m2-12-profile.html`, which shows two boxes side by side. "Other countries" still shows the "Country code" input below, as today (assumption, not asked). Spec AC-10.

Spec approved by the owner on November 26th, 2026.

## Facts found while drafting

- No new packages are needed: `cmdk` is installed, and `ui/command.tsx` and `ui/popover.tsx` exist (the admin Command palette already uses Command).
- None of the built admin screens has a select yet; every select today is on the public site (`/request-quote`, the quote dialog, `/trips`, `/destinations`, plus `CityField` and `PhoneField`).
- The mockups (`m2-09` to `m2-12`, `mockup.js`) have no text for a search with no match; the spec uses "No matches".
- `PHONE_COUNTRY_CODES` in `src/lib/constants.ts` has 9 entries, including "Other countries".
