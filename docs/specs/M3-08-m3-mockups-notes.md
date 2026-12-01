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
