# M4-01 Leads tracker list and board: notes

Spec: `docs/specs/M4-01-leads-tracker-list.spec.md`.

## Found while drafting (December 6th, 2026)

- The API needs no change: the board makes one `listLeads` call per status column (the API allows 50 rows per page at
  most) and moves a lead with `updateLead` (status only). API `M4-01-manual-leads-and-filters` is a different slice
  (manual leads, detail edits, archive); the web builds that part in `M4-02-add-lead-and-lead-detail`.
- No batch 4 mockup existed for the board (`docs/reference/mockup-brief.md` lists "Leads tracker (table and optional
  board) with add-lead form" for batch 4).

## Questions and answers (December 6th, 2026)

- Q1 Mockup first? A: a new slice `M4-09-m4-mockups`, round 1 the board. B: build from `m2-09` and DESIGN.md.
  Owner: A.
- Q2 How does a lead move? A: drag and drop (new package `@dnd-kit/core`) plus a "Move to" menu. B: "Move to" menu
  only, dragging later. C: no moving. Owner first wrote "2 a (but dragging must be recorded for later)"; asked again,
  the owner chose "Menu now, drag later": B, with dragging recorded as its own slice, web `M8-11-leads-board-drag`.
  The `@dnd-kit/core` package is not approved yet; that slice's spec asks for it.
- Q3 Which columns? A: they follow the status filter (Open five, Finished four, All nine). B: always nine. C: five
  open plus Confirmed. Owner: A.
- Q4 A column with more leads than it shows? A: "Show 20 more". B: a link to the table filtered to that status.
  Owner: A.

## Change to Q2 (December 6th, 2026)

Owner, while reviewing the board mockups: "let's implement the darg and drop in milestone 4. not later". Q2 is now A: dragging comes with the "Move to" menu in this
slice, and web `M8-11-leads-board-drag` is folded in (AC-11). Dragging is for a mouse and touch; the keyboard and
screen readers keep "Move to" (WCAG 2.5.7 asks for a way that needs no dragging). It needs the new package
`@dnd-kit/core`, approved with this spec. The `M4-09` board mockup shows a "Dragging" state in all three designs.

## Board design (December 6th, 2026)

The owner chose the split view in web `M4-09` (Q5 C: "i like the c. don't delete code of a and b comment it"). The criteria now describe it: statuses on the left with
totals (AC-2, AC-3), rows in the middle (AC-4, AC-6), the preview on the right from 1280 px (AC-7), "Move to" on the
row and in the preview (AC-8) and dragging a row onto a status in the left list (AC-11). The API calls stay the same.

## Refresh and approval (December 7th, 2026)

- Owner: "is anythin blocking M4-01 and M4-02?" Answer: only this spec's approval; no API change, the board mockup
  approved, `@dnd-kit/core` to install once approved.
- Owner: "I want to do both in one go. Run prompt a for both." The spec stays its own slice (twelve criteria; a merged
  spec would pass the 120-line limit) and is built together with web `M4-02-add-lead-and-lead-detail`, on one branch,
  this slice first (it restyles the toolbar where M4-02 adds "Add lead").
- Refresh: the mockup is named (`m4-01-leads-board.html`, design C; the view switch in `m2-09`); repeated lines cut
  to 120. Criteria unchanged; no new questions.
- Owner: "record QnAs in notes. approved". The spec is approved, and with it the new package `@dnd-kit/core` (Q2 A).
