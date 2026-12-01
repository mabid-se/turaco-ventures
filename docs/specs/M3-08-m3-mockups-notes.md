# M3-08 notes

## Owner answers (December 1st, 2026)

- Q1: owner asked why C; explained in chat (see below). Then: "1 keep suggestion" (C).
- Q5: "5 a" (Markdown).
- Q2, Q3, Q4: "keep suggestion".
- New rule from the owner: "for every field for description should use the text-editor field."

## Why C for Q1 (as explained to the owner)

The four content lists share the same frame: search, filters, Published and Featured badges, the Archived view,
pagination, cards on phones, and loading, empty, no match and error states. Only the columns and filters differ. One
file shows the frame once and a Type switch swaps the columns, so a review comment is made once, and it maps to one list
component in the app. A gives four near-identical files to review and keep in step; B leaves the trips list (photo,
price) unseen until it is built.

## Text editor

- Fields: destination, attraction, vehicle and trip description, and a day's details. Vendor notes, summary and card note
  stay plain (short card text or internal notes).
- Public pages today show these fields as plain paragraphs (`splitParagraphs`). With Markdown (Q5 A) old text still
  shows the same; with HTML (Q5 B) the API must sanitise it first.
- The editor and the Markdown display each need a package, asked for at the first handoff (M3-03).

## After round 1 (December 1st, 2026)

- Round 1 approved: "round 1 is approved".
- Q6 (several values in the vendor Type and City filters): "keep suggestion" (A, an API slice).
- Vendor code: "for vendor code can we use it like \"TVN-001\"". The API builds the code from `code_number` when it
  reads a vendor, so this is a format and search change with no migration; recorded in API
  `M3-09-vendor-code-and-list-filters`. Assumed: three digits, then more after `TVN-999` (`TVN-1000`); old `VN-` searches
  stop matching.

## Owner's review of round 2 (December 1st, 2026)

1. "add highlights section on right-side so that user can read them on-the-go": the At a glance panel (AC-13) on the
   vendor, destination and hotel pages; the section links moved into it.
2. "on selecting the other a new field is shown. it should not work like this. one field is enough": the admin phone
   boxes list every country in the searchable code list; no "Other countries" and no second box. Scope is Q7.
3. "vendors form how to link the hotel and vehicles? a dropdown will be shown?": today the hotel or vehicle form picks
   the vendor (API M3-03 and M3-04 set `vendorId`); the vendor page only lists them. Q8.
4. "select the location from google map and manual entry both ... on backend in db there should be one field": the
   API stores `latitude` and `longitude`, both or neither. Q9.
5. "photos are shown in very big size ... show them in list with small sizes ... enlarged-view ... set any as cover":
   done in AC-6; "Set as cover" moves the photo first, because the API treats the first image as the cover.

Answers (owner, the same day): "7 a, 8 b, 9 a". Q7 A became web `M3-09-phone-field-all-countries`, recorded in both repos.

## Owner's review of round 3 (December 2nd, 2026)

- Vendor: bank account details in a dialog, the added accounts in a list. Destination: attraction fields in a dialog,
  the attractions in a list. Trip: itinerary fields in a dialog (designs D and E).
- "every section has its own post/put or single for complete form - separate will be good my suggestion": already
  separate (one PATCH or PUT per section, list rows through dialogs); recorded as a decision.
- "Best Season field: give me 3 more ui mockups ... in glance sections it's not looking great": Q11 B to D; the glance
  and read view show "May–Sep" with a short line and a slim colour bar.
- "room types and rates ... 2 3 more mockups": Q12 B to D.
- "draft 2 more mockups for all these forms, as the forms are getting too long ... UWQHD monitor still seems too long":
  Q10 B and C on every form (vendor, destination, hotel, vehicle, trip).
- "variant options like Role, Page ... I have to scroll up the page": a floating "Mockup options" panel at the bottom
  left on every M3 screen.

## Owner's choices after the round 3 review (December 2nd, 2026)

- "layout: b - comment other a and b mockups": Q10 B on every form; A and C kept, their switch commented out.
- "Best season: A is good but too many boxes": options E, F and G added (Q11 still open).
- "Itinerary: Added a day - comment other options": unclear which design is meant; asked (Q4 still open).
- "for mobiles and tablets we'll have to find something else": Q13, three phone and tablet layouts below 1280 px.
- "for the QHD screens the font sizes and spaces are too much": web `M8-08-large-screen-scale`, recorded in both repos.
