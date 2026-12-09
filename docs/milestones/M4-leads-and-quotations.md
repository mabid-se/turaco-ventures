# M4 - Leads tracker and quotations

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M3 |
| Counterpart | `turaco-api` milestone M4 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/cross-cutting.md`, `docs/reference/mockup-brief.md` (batch 4) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M4-01-leads-tracker-list`: builds on the M2-05 inbox (its table, filters and sorting); adds the board (columns follow the status filter, a "Move to" menu, "Show 20 more"; owner, December 6th, 2026) and dragging cards to another status (owner, December 6th, 2026: moved here from `M8-11-leads-board-drag`; new package `@dnd-kit/core`, approved with the spec). Waits for `M4-09-m4-mockups` round 1
- `M4-02-add-lead-and-lead-detail`: notes timeline, activity log
- `M4-03-quotation-builder`: line items, rates auto-fill, live total from the preview endpoint. No Quick or Detailed choice; needs API `M4-10-drop-quotation-level` (owner, December 6th, 2026, Q9 A; built, PR #82). Spec approved December 8th, 2026: the new and draft pages, the lead page's Quotations card; Q1 B moved status, Duplicate and the list to `M4-11-quotation-status-and-list`; Q2 A the pickers offer unpublished items too
- `M4-11-quotation-status-and-list` (owner, December 8th, 2026, M4-03 Q1 B): the read view of a quotation that is not a draft (also for operations and accounts), Mark as sent, accepted or rejected, Duplicate, and `/admin/quotations` (`m4-04`) with its Quotations menu item. Waits for `M4-03-quotation-builder`; no API change (API `M4-03-quotation-crud-and-preview` and `M4-04-quotation-numbering-and-status` are built). Spec approved December 9th, 2026 (Q1 A: a confirm before each status change); built in one go with M4-04 and M4-05 and implemented the same day
- `M4-04-quotation-sharing`: PDF download and share link. Spec approved December 9th, 2026 (M4-05 Q1 B: a draft reminder in the Share menu); built in one go with M4-11 and M4-05 and implemented the same day
- `M4-05-whatsapp-text-dialog`: English and Urdu tabs, edit and copy. Spec approved December 9th, 2026 (owner: its own spec, built in the same go as M4-11 and M4-04); implemented the same day
- `M4-06-public-quote-page`: /q/[token]. Spec drafted December 9th, 2026, built in one go with M4-08 (owner); Q1 B: the accepted date comes from API `M4-14-quote-decided-date-and-lead-filters`, built first. Approved and implemented December 9th, 2026 (Prompt B); merged December 10th, 2026 (pull request #80)
- `M4-07-quick-quote-review` (owner, December 6th, 2026, Q8 of `M4-09`): a quick quote is the guest's request from the website, with only the essential details; it becomes a lead and a salesperson calls back. This slice redefines the website quick-quote form (fields, owner, December 6th, 2026: what for (trip, hotel or transport; filled in when opened from a trip, hotel or vehicle), which one, when (rough dates), people (adults, children), name, phone (WhatsApp), email, city, preferred contact (WhatsApp or call) and an optional note; mockup `m4-07-quick-quote.html`, approved December 6th, 2026: a four-step stepper, 2 to 4 fields a step, at every width; the header button opens it empty and a trip, hotel or vehicle page opens it with that item chosen; children under 10; city and preferred contact required, email optional (Q10); API `M4-11-quick-quote-required-fields` makes the API require them; owner, December 6th, 2026, "keep suggestion": the form opens in a dialog behind every quote button (header, trip, hotel and vehicle pages, filled in from the item), and `/request-quote` stays a page with the same form for links from Instagram, ads, Google and WhatsApp) and labels website quick-quote leads "Quick quote" in the inbox, the board and the lead page (owner's choice A, December 6th, 2026: source `website` with a trip, hotel or transport request; a contact-form message, request `general`, gets no tag; no API change). Spec approved December 7th, 2026: Q1 A, API `M4-13-quick-quote-rules` lets the short form say "not sure" and leave out days, rooms and vehicle count (built first); Q2 A, every "Request a quote" button opens the dialog, only the footer and outside links use the page. Implemented and merged December 8th, 2026
- `M4-08-dashboard-insights`: per staff member and team insights on `/admin` (owner, November 26th, 2026); needs its API counterpart and a batch 4 mockup. Spec drafted December 9th, 2026 (built in one go with M4-06); Q1 C: API `M4-14` adds trip and exact city filters so every bar opens its leads (and a Trip chip in the inbox); Q2 B: the Open quotations card joins this slice. Approved and implemented December 9th, 2026 (Prompt B); merged December 10th, 2026 (pull request #80)
- `M4-09-m4-mockups` (owner, December 6th, 2026, M4-01 Q1 A): the batch 4 HTML mockups in `docs/design/mockups` (`docs/reference/mockup-brief.md` batch 4), in rounds like `M3-08-m3-mockups` (Tests: n/a, mockup; skill `html-mockup`). Round 1 is the leads board for `M4-01`; later rounds the add-lead form, quotation builder, PDF layout, public quote page, WhatsApp text dialog and dashboard insights. Needs its approved spec first. Not the API's `M4-09-fast-local-e2e` (the repos number slices separately). Implemented December 6th, 2026: all five rounds approved by the owner, then the "Quick quote" tag on website quick-quote leads (owner's choice A).
- `M4-10-admins-manage-content` (owner, December 7th, 2026, M4-02 Q3: "super admin, operations and admins all can add trip"): admins get the add and edit buttons on the destinations, trips, hotels and transport panels, as operations (the `content-editing` area). Needs API `M4-12-admins-manage-content` (built, PR #83, December 7th, 2026: admins archive too, vendors unchanged). Spec approved December 8th, 2026 (Q1 A: no new Maestro flow); implemented the same day

---

**Goal:** Turn leads into quotations quickly and share them in three ways.

**Features covered**

_Leads tracker_
- Manual "Add lead" form (staff enter leads from calls, WhatsApp, walk-ins, Facebook, Instagram); the phone is required. A lead added by sales is assigned to them; one added by an admin or the super admin starts unassigned or with the assignee they pick (decision 29)
- Quotations follow their lead: sales see and manage only the quotations of leads assigned to them; the super admin and admins see all (decision 29)
- Lead fields: request type (trip, hotel, transport, general), name, phone, preferred contact, email, city, destination or trip (and departure), start or pickup city, travel dates, days, adults, children, category, chosen hotels and vehicles, source, notes, assigned staff member (picked from `GET /admin/staff/options`)
- Statuses: the nine lead statuses from M2 (New, In discussion, Quoted, Postponed, Confirmed, No response, Not interested, Cancelled, Invalid; API M2-04), not a separate pipeline (aligned November 26th, 2026)
- The M2-05 leads inbox carries on (lead number, sorting, page size, filters that take several values and include or exclude them, search); M4 adds the "Add lead" form and an optional kanban view
- Lead detail with notes timeline and activity log

_Quotation builder_
- "Create quotation" button on every lead; opens a form pre-filled from the lead
- Quotation type: trip, hotel, transport or custom. Line items: trip (trip, departure, travellers, price), hotels (hotel, room type, rooms, nights, rate), transport (vehicle, days, rate), extras (custom description, quantity, unit price), discount
- Rates auto-fill from M3 and can be overridden per quote
- Live total calculation as the user edits (the API recalculates and is the source of truth)
- "Duplicate" on a quotation (`POST /admin/quotations/:id/duplicate`): a sent quote is changed through a new copy
- Quote statuses: draft, sent, accepted, rejected, expired; validity date
- Quick quote and detailed quote (owner, December 6th, 2026; replaces the November 7th, 2026 wording): the quick quote is the guest's request from the website (limited details, never final; it is a lead, labelled "Quick quote"). The detailed quote is the quotation staff build after talking to the customer; it is the one the customer can accept. Staff quotations have no Quick or Detailed choice
- Every saved quotation shows its real number (`QT-YYYY-####`)
- Vendor cost prices are never shown to public visitors or normal staff screens (owner-only)
- Rollout plan: show customer-facing sell prices first; after API M4-02 locks the final margin formula, use that one rule across builder, preview and displays

_Sharing_
1. **Branded PDF** download (generated by the API; the UI shows a preview and a download button)
2. **Public link** to quote details (`/q/[token]`, read-only page, no login)
3. **WhatsApp text**: main highlights as copyable text, English and Urdu tabs, editable before copying, "Open in WhatsApp" button

_Dashboard insights (owner, November 26th, 2026; slice `M4-08-dashboard-insights`, after the quotation slices)_
- `/admin` gains interactive widgets: a period picker (this month, last 3 months, this year, custom), charts with hover details, and a click on a bar or a number opens the leads list filtered to it
- Per staff member: customers dealt with (leads handled in the period), confirmed leads and the success rate; quotations sent and accepted once M4 builds them
- Breakdowns: month by month, by trip, by lead origin (source) and by the customer's city
- Highlights: short lines such as the best month, the top trip, the top source and the person with the most confirmed leads
- Who sees what (decision 29): sales see only their own numbers; the super admin and admins see every person and the team total; operations and accounts see none of the lead insights
- Every number comes from an API insights endpoint (API M4 counterpart slice); the web never counts from lists
- For the spec: how the success rate is counted (confirmed leads out of all leads handled, or out of finished leads), which date puts a lead in a month (received or confirmed), and whether revenue joins once M6 payments exist

**Routes**
`/admin/leads`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations`, `/admin/quotations/new?leadId=`, `/admin/quotations/[id]`, `/q/[token]`

**Acceptance criteria**
- From a new lead to a shared PDF in under five minutes
- Totals shown in the UI always equal the API's total
- Changing a hotel rate in M3 does NOT change old quotations
- The public quote page works on mobile and shows no staff-only information
- A sales person sees only their own dashboard insights; an admin sees every staff member and the team total
- Every number on the dashboard insights equals the API's figure
