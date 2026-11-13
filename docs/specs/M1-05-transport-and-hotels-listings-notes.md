# M1-05 Transport and hotels listings - question and answer notes

Date: November 14th, 2026
Related spec: `docs/specs/M1-05-transport-and-hotels-listings.spec.md`

## Q&A decisions

1. **Date fields in the quote dialog**
   - Question: the shadcn Calendar in a Popover, showing the chosen date as "November 20th, 2026" (STANDARDS 13.4; needs the new package `react-day-picker`, which M1-06 will also use), or the browser's native date field (no package, but the date text follows the browser, for example "20/11/2026" or "11/20/2026").
   - Owner response: "keep the suggestion".
   - Final decision: the shadcn Calendar in a Popover, through a new shared `DateField`; `react-day-picker` is approved. Spec AC-7, AC-8, Affected modules, Dependencies.
2. **Order of work**
   - Question: `docs/PROGRESS.md` puts the M0-16 mockup follow-up before M1-05. Build M1-05 now (the spec already names the follow-up pieces it needs), or do the mockup task first.
   - Owner response: "keep m1-05 specs as it is start mockup first".
   - Final decision: the M1-05 spec stays as drafted. The mockup task `M0-17-m1-mockup-follow-up` is specified, approved and built first; M1-05 is built after it, against the updated `m1-06` and `m1-07`.
3. **Vehicle type names**
   - Question: the API's type `van` against the mockup's "Hiace" (chips "Cars", "4x4", "Hiace", "Coaster", "Bus").
   - Owner response: "keep suggestion".
   - Final decision: the mockup's names; a `van` shows as "Hiace". Spec AC-4.
4. **Your details between items**
   - Question: a visitor asks about Riverside Hotel, closes the dialog, then opens Lake View Lodge. Start every field empty again, or keep "Your details".
   - Owner response: "keep suggestion".
   - Final decision: name, phone, contact choice and email stay filled while the visitor is on the page (page memory only, never stored); the hotel or vehicle fields and the notes reset. Spec AC-9, Assumptions.

## Owner's steps (November 14th, 2026)

1. Complete the M1-05 spec (done: answers recorded, open questions closed).
2. Write these notes.
3. Draft the spec for the mockup task (`docs/specs/M0-17-m1-mockup-follow-up.spec.md`).
4. Build the mockup task after the owner approves its spec.
