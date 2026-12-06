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

## Owner's review of round 1 (December 6th, 2026)

Owner: "the lead card you've created and the overall layout is too old-fashioned, out-dated and messy. Find some good
practices and draft 3 more mockups for it".

Practices found and applied (sources: Linear board layout and display options, HubSpot board cards, ClickUp board
view, the Smartsheet and Jestor card density notes, SaaS kanban pattern write-ups):

- Design the card face for scanning: three or four facts; colour only for status and one flag (Unassigned).
- Compact column headers; columns about 250 to 400 px wide that scroll sideways inside the board.
- Hide or collapse empty columns (Linear "Show empty groups", ClickUp "Collapse empty columns"): Invalid with 0
  shrinks to its header.
- Peek for detail instead of crowding the card (Linear peek): design C's side preview.
- Density is a choice: A (comfortable), B (rich), C (compact).
- Hover actions also show on touch and keyboard focus (DESIGN.md "Hover only adds").

Page: the filters and board no longer sit in one bordered card; the Open / New / Finished / All views are a segmented
control with the sort on the same line; search and chips on the next line; the explanatory sentence is gone.

Dates stay in the one format ("December 4th, 2026"); the cards show the travel start date and the day count (from
`countCalendarDays`) instead of the whole range, and the received date without the time (the time is on the lead page
and in design C's preview). The first draft is replaced, not kept beside the three designs.

## Owner's review of revision 1 (December 6th, 2026)

Owner: "these are all same with just different contents inside cards. Can you please look into some over all 3
different mockups for board."

Revision 2 keeps the page and the card from revision 1 and changes the board's structure:

- A Kanban and pipeline: a pipeline bar on top (every status's share and count, from the API totals), open
  columns that collapse to their header, and the four finished statuses stacked in one side panel.
- B Status lanes: one full-width row per status (open ones expanded, finished and empty ones closed); cards
  scroll sideways inside the lane, so nine statuses never make the page wide.
- C Split view (mail-client pattern): statuses on the left with a share bar, the chosen status's leads as a list
  in the middle, the chosen lead on the right; below 1280 px the right pane drops out and an arrow opens the lead.

Dragging (owner, the same day: "let's implement the darg and drop in milestone 4. not later"): web `M8-11` is folded into `M4-01` (AC-11), so the board mockup gains a
"Dragging" state on the Move switch: Faisal Mahmood lifted over Quoted (A: a column, B: a lane, C: the status in the
left list), the drop target outlined, the card's old place dashed. Letting go leads to the Moving and Moved states.

Owner, the same day: "can't you add darg and drop in mockups so that I can better choose". The cards now really drag
in all three designs (`mockup.js` "Board drag", HTML drag and drop, so a mouse; most phones do not drag this way): a
drop on another status moves the card, changes both counts and shows "Lead updated"; Hamza Iqbal (unassigned, New)
is refused with the API's message; the "Move to" menu items move the card the same way. A reload resets the board.

Choice (owner, the same day): "i like the c. don't delete code of a and b comment it". Q5 is C. As in `m2-09`, the Design switch is commented out in the mockup bar and A
and B stay in the file, hidden, marked "not chosen; kept for reference". Two additions to C that M4-01 needs: each row
has the "..." Move to menu (the keyboard way, and the only menu below 1280 px where the preview is left out), and the
preview's Move to buttons move the chosen lead.

## Round 2 (December 6th, 2026)

Choices made while drafting, for the owner's review:

- The form reuses the approved m1-08 fields, so staff and customers see the same request. Only name, phone, source and
  request type are required (API M4-01 Q1 B); the request fields have no stars and no website errors.
- The API's fourth request type, `general`, shows as "Something else" (where to, dates, people); it defaults to Trip.
- Edit details lives at `/admin/leads/[id]/edit` and leaves status and assignee to the lead page, where they already
  change. A website lead's Source shows "Website" and cannot change (API M4-01 AC-10).
- Archive asks first and says it cannot be undone (the API has no restore); the app then opens the leads list.
- The lead page's Quotations card shows number, status, Quick tag, type, valid until and total; rows and "Create
  quotation" open the builder of round 3.

## Round 3 (December 6th, 2026)

Choices made while drafting, for the owner's review:

- A new quotation and a draft are the same form; "New" is filled in from the lead's request (trip and departure,
  travellers, the hotel and room, the vehicle). Sent, accepted, rejected and expired quotations are a read view, since
  the API changes only drafts; Duplicate is how a sent quote changes (milestone).
- Each line shows the server's priced lines under it, and the totals panel repeats them; nothing is added up in the
  browser. A typed price is marked "Your price" with "Use the rate" to go back; the rate it replaces stays in the hint.
- Cost and margin sit in a muted box only the super admin sees, with "not known" when a line has no cost (API M4-02).
- Operations and accounts read quotations but cannot make them: the read view everywhere and the 403 card on New.
- The list has no Add button: a quotation always starts from a lead (milestone). Sales see their own leads' quotations.
- Sample "today" stays November 17th, 2026: QT-2026-0014 was made and sent on November 16th; the expired copy was
  valid until November 16th.

Owner's review (the same day): "The quote form you created is too large. draft 3 more mockups for the form." Q7 (open):
which form design. The "Form design" switch on `m4-03` shows four; the read views and every state are the same in each.

- A Full form: the first draft. Every field of every line is open; the totals sit on the right.
- B Line table: the details on one line, one row per line (item, quantity, price, total) and the notes folded. One picker
  holds the hotel and room (grouped by hotel), one the trip and departure. Totals, discount and Save in a bar that stays
  at the bottom of the screen, so the page uses the full width. Shortest page that still edits everything in place.
- C Summaries and dialogs: the details and each line as one short row; the pencil or "Add line" opens a dialog with that
  line's fields. Same pattern as the M3 forms' layout B, which the owner chose. Shortest page; one more click per change.
- D Steps: details, lines, then discount and notes, one at a time, with the totals always on the right. Lines fold open
  one at a time.

Q8 (owner, December 6th, 2026): "the purpose of having two different quotes was to entertain the user by friendly and simple experience".
A quick quote is what a guest sends from the website with limited details (it cannot be final); a salesperson calls back,
gathers the rest, and staff build the detailed quote, which the customer can accept. So the staff screens lose the
Quick or Detailed choice (builder), the "Quick or detailed" chip and Quick tag (list) and the Quick tag (lead page).
Website leads get a "Quick quote" label ("very essential because these are basically leads too"), and the website
quick-quote form is redefined: both in `M4-07-quick-quote-review`. Q9 open: keep the API's `level` (always `detailed`)
or remove it in an API slice; the website request already has its own endpoint (`POST /public/quote-requests`).

Q9 A (owner, December 6th, 2026): API `M4-10-drop-quotation-level` removes `level`. The quick quote keeps its own endpoint
(`POST /public/quote-requests`); it changes only if the redefined form makes a field required that is optional today.
Quick-quote fields ("email city and contact details are necessary in quick-quote also"): what for (trip, hotel or transport; filled in when opened from a trip, hotel or vehicle), which one, when (rough dates), people (adults, children), name, phone (WhatsApp), email, city, preferred contact (WhatsApp or call) and an optional note.

Q7 D (owner, December 6th, 2026): "I will choose D for quote form. don't delete code a b c comment it". As with the board, the "Form
design" switch is commented out in the mockup bar and A to C stay in the file, hidden, marked "not chosen; kept for
reference". Two changes to D the same day: Type is four cards (icon, name, one line), the add-lead form's request type
pattern, not a tabs control ("dont use tab for type field"); and the lines step is "Services" ("rename lines steps to a
suitable word"), since trip, hotel, transport and extras are all services ("Add a service", "Remove service"). The read
view's card says "Services" too.

Round 3 approved (owner, December 6th, 2026: "round 3 approved."). `M4-07` quick quote, "keep suggestion": a dialog behind every quote
button, and `/request-quote` stays a page with the same short form for direct links.

## Round 4 (December 6th, 2026)

Choices made while drafting, for the owner's review:

- "Share" is one menu beside the status actions, on every saved quotation (the API shares every status; a draft's PDF
  and page say "Draft"). Operations and accounts read quotations, so they get the PDF and the WhatsApp text, not a link
  (the API refuses them a link).
- The PDF is drawn by the API (API M4-05), so there is no PDF mockup; "Download PDF" saves QT-2026-0014.pdf.
- The link dialog shows the link with Copy. "Make a new link" warns first, because the old link then shows "Quote not
  found" (the API has no other way to stop a link).
- The WhatsApp texts are the API's own English and Urdu templates filled with this quotation, so the mockup shows the
  real wording. Urdu is right to left. Edits are for this copy only. "Open in WhatsApp" goes to the lead's phone.
- The public page calls the statuses Valid (sent), Draft, Accepted, Declined (rejected) and Expired, words a customer
  reads more easily, with a short line for each but Valid. Buttons: WhatsApp (+92 305 3554532, with the quote number in
  the message) and Call (+92 330 5978097), as M0-17. No breadcrumb and noindex: the page is reached only by its link.

### Phone and tablet stepper (December 6th, 2026)

Owner: "draft the mobile-tablet mockup again by implementing a real stepper. with 2-4 fields max per step." Below
1024 px the quotation form is a stepper; from 1024 px the approved three-step D stays.

- Steps (the sample draft): 1 Details (type, travel start, valid until), 2 Trip (trip and departure, adults, children),
  3 Trip price (price a person, child price), 4 Hotel (hotel and room, rooms, nights, price), 5 Transport (vehicle,
  vehicles, days, price), 6 Extra (description, quantity, unit price), 7 Discount and notes, 8 Review.
- One step a service; the trip takes two so no step has more than 4 fields. "Add a service" on Review adds a step before
  "Discount and notes"; "Remove this service" sits on the service's step.
- Numbered circles joined by lines; finished steps show a tick and stay tappable (a 44 px tap area). Back and Next sit
  in a bar at the bottom with the total; the last step saves. In the app Next checks the step's fields first.

The owner approved the stepper the same day: "mobile is approved".

### Quick quote stepper (December 6th, 2026)

Owner: "can you please do the same for quick quote also." New `m4-07-quick-quote.html` (web M4-07):

- 1 What you need: trip, hotel or transport (cards), then which one (one list, by the choice). 2 When and who: a trip
  picks a departure (or "My own dates"); a hotel or transport gets "Around when?" and nights or days; adults and
  children. 3 About you: name, phone (WhatsApp), email (optional). 4 How we reach you: city and WhatsApp or call
  (required, Q10), a note (optional), then Send request.
- A stepper at every width: the form is short and the dialog is phone-wide anyway.
- The dialog opens from a trip page with step 1 and the departure filled in; on phones it is a sheet from the bottom.
- States as m1-08: sending, failed (toast, details kept), too many (429), sent (summary, a salesperson calls back) and
  duplicate (409). An "Errors" preview marks the open step's fields.
- Not checked at the time (found December 7th, 2026, drafting web M4-07): the dropped fields and the "not sure" choices
  break the API's per-type rules (a trip or destination, days, rooms, a vehicle and its count). Only city and contact
  went to the API (Q10, M4-11). Web M4-07 Q1 A added API `M4-13-quick-quote-rules`.

Owner's review the same day: "1 approved. 2 what's your call. 3 keep suggestion. 5. if user clicked on request quote it
will get quick-quote, if user is on trips page and clicked quick-quote the trip is default selected same for hotels and
transport. 6 check yourself."

- Claude's call (2): a stepper at every width (the form is short and the dialog is phone-wide), and children under 10,
  the age the quotation's WhatsApp text and child prices already use (`m1-08` said under 12). Owner: "2 keep
  suggestions".
- Kept (3): "usually within a day" in the sent message and the "Not sure, suggest one" options.
- Openings (5): the header's "Request a quote" opens the dialog empty; a trip, hotel or vehicle page opens it with that
  item chosen. The dialog's "Opened from" switch previews all four; the footer link keeps the `/request-quote` page.
- Browser check (6), 375, 768 and 1280 px: the quick quote's step 3, the `m4-03` phone form ("The lead asked for") and
  its read view were wider than 375 px, because a one-column grid grew to its widest line; they now use one shrinkable
  column. `m4-05`'s "Ask about this quote on WhatsApp" did not fit at 375 px; it is now "Ask on WhatsApp". On the page,
  Back and Next end the step instead of sticking, because the floating WhatsApp button covered Next.

Round 4 approved: "m4-03 approved, m4-05 approved. go ahead for m4-06". The public quote page keeps "Valid" and
"Declined" as drawn.

## Round 5 (December 6th, 2026)

`m4-06-dashboard-insights.html`: the approved `m2-07` dashboard (B split) with an Insights section below it. Choices
made while drafting, for the owner's review:

- Period picker: This month (the API's default), Last 3 months, This year and Custom: one date-range field with a
  range calendar (owner: "for custom range can we use one Date-Range field instead of 2 fields"). The heading, that field and the period buttons share one line (owner); on phones the field
  drops below the buttons. "Month by month"
  shows only for periods longer than a month; a one-bar chart says nothing.
- Five team tiles, then highlights (best month, top trip, top source; "Most confirmed" for admins only), the people
  table with a Team row, then the charts. The team total also counts leads not assigned to anyone; the page says so
  instead of working out how many (the web never counts).
- Each bar is one lead group split into confirmed and the rest. Owner's review (December 6th, 2026): each trip,
  source and city gets its own colour, "dark blue for confirmed and light blue for not confirmed". So: solid shade for
  confirmed, a 60% shade for the rest (the legend says "Solid" and "Faded", because in dark mode the confirmed shade is
  the brighter one). Colours follow the item, not its rank: ocean, terracotta, navy, pine in that order (the only order
  that passes the colour-blind check between neighbours); "No trip chosen" and "Other cities" are grey; the month chart
  stays ocean. Amber is left out (its faded shade disappears on the card) and kept for the primary button. Names stay
  written on every bar, so colour never carries meaning alone.
- Rows sort by leads, most first; "No trip chosen" sorts with the others. Cities past 10 fold into "Other cities".
- Phones: month labels shorten to one letter; tooltips and tables keep the full names.
- Sales see "Your leads only" with their own numbers; operations and accounts see only the `m2-07` card (API 403).

Round 5 approved (owner, December 6th, 2026): "insights approved". All five rounds are approved.

## "Quick quote" tag (owner's choice A, December 6th, 2026)

An outline badge "Quick quote" marks a lead sent through the website's quick-quote form (`m4-07`): a website lead
whose request is a trip, hotel or transport. A website contact-form message ("Contact form message") gets no tag.
Where: `m2-09` beside the name in table rows and phone cards; `m4-01` first in a card's chips row (beside the name on
compact finished cards and in the split-view rows) and beside the status badge in the split-view panel; `m2-10` beside
the status badge in the header. The board shows from 1024 px; phones use the `m2-09` cards. M4-09 is complete.
