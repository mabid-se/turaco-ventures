# M4-02 Add lead, edit details and archive: notes

Spec: `docs/specs/M4-02-add-lead-and-lead-detail.spec.md`.

## Found while drafting (December 7th, 2026)

- The API side is built (API `M4-01-manual-leads-and-filters`, implemented November 30th, 2026) and its operations are
  in the generated client: `createLead`, `updateLead` (detail fields), `archiveLead`, `createLeadNote`. No API change.
- The milestone's "notes timeline, activity log" is already on the lead page: M2-05 AC-14 shows staff notes and the
  API's `history` notes ("Notes and history"). The API writes "Lead added by ... from Call" and "Details changed:
  name, phone" as history notes, so they appear with no web change.
- `createLead` requires `adults` and `children` in the request; the form sends 1 and 0 unless staff change them (the
  API's website defaults, API M4-01 AC-4).
- The API lets sales edit and archive their own leads; the `m2-10` mockup shows "Edit details" and "More actions" to
  every role with lead access.
- The website quote form loads only published destinations, trips, hotels and vehicles (`getQuoteOptions`). The API
  lets staff pick unpublished ones too (API M4-01 AC-5), but the admin lists give no departures or room types, so
  that would take one request per trip or hotel (Q3).
- The approved `m2-10` round 2 also adds a Quotations card and "Create quotation"; both open the builder of web
  M4-03 (Q1).
- The owner asked to build M4-01 and M4-02 together (December 7th, 2026: "I want to do both in one go"). They stay
  two specs (M4-01 already has twelve criteria); both share the inbox toolbar, where M4-01 restyles it and M4-02
  adds "Add lead".

## Questions and answers (December 7th, 2026)

Owner's reply: "1 a, 2 a, 3 a (but ask the staff i.e. admins to add the requested trip if possible)".

| Q | Question (short) | Options | Recommended | Answer |
| --- | --- | --- | --- | --- |
| Q1 | Quotations card on the lead page | A in M4-03 with the builder; B here, "Create quotation" off | A | A |
| Q2 | Save in Edit details with nothing changed | A open the lead page, send nothing; B Save off until a change | A | A |
| Q3 | Trip, hotel and vehicle lists | A published only, as the website; B every one not archived | A | A, plus a hint |

Q3 addition: a hint under the trip, hotel and vehicle lists tells staff to choose "No specific trip" (or "Let us
choose"), write the request in "What the customer said" and ask for it to be added. The owner wrote "admins", but in
the API only the super admin and operations may add trips, hotels and vehicles (`content:create`), so the hint names
them. A real request to them (a notification or task) would need an API slice; not in M4-02.

Owner, the same day: "super admin, operations and admins all can add trip. record in api also if needed." So the hint
names an admin, operations or the super admin. Admins cannot add content yet (API `content:create` and
`content:update` are super admin and operations; the web's `content-editing` area matches). Recorded as API
`M4-12-admins-manage-content` and web `M4-10-admins-manage-content`; M4-02 does not wait for them (the hint is text).
