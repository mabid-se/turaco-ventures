# M4-09 Batch 4 mockups: notes

Spec: `docs/specs/M4-09-m4-mockups.spec.md`.

## Found while drafting (December 6th, 2026)

- The API side of M4 is built and every operation the screens need is in the generated client (leads, quotations,
  PDF, share link, WhatsApp text, public quote, insights). No mockup shows a field the API lacks.
- The API's PDF (M4-05) already fixes its content: logo, company details, number, issue date, customer, type, travel
  date, validity, lines, totals, notes and terms, and a status label except for sent quotes.
- `/admin/quotations` is a milestone route but the mockup brief's batch 4 does not list it.

## Questions and answers (December 6th, 2026)

Owner's reply: "1 a, 2 a, 3 a, 4 a".

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Where the board goes (Ayesha, admin, presses "Board") | A new file `m4-01-leads-board.html`, m2-09 only links to it; B a Board view inside m2-09 | A | A |
| Q2 | Quote PDF layout mockup (the API already draws it) | A none, the PDF stays as built; B an A4 mockup, changes become an API slice | A | A |
| Q3 | Editing a lead's details (Bilal fixes a phone number) | A the add-lead form filled in, one Save; B a dialog per section on m2-10 | A | A |
| Q4 | Quotations list page | A mockup in round 3; B build from the m3-07 frame | A | A |
