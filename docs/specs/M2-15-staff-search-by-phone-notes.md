# M2-15 Staff search by phone: notes

## Checked on November 30th, 2026

- The app's staff search box says "Name or email" (`StaffFilters`), and the no-match line says "Try another name or email, or clear the filters." (`StaffList`).
- The mockup `m2-11-staff.html` already shows the hint "Name, email or phone"; its no-match line still says "name or email". It is reference only and not edited in this slice.
- The API's committed `openapi.json` describes `q` on `GET /admin/staff` as "Matches the name or the email, case-insensitively".
- API `M2-15-staff-search-by-phone` has no spec and is not built: it is an unticked item in the API's `PROGRESS.md`. The web build waits for it.
- The Maestro flow `.maestro/11_admin/ad02_staff.yaml` searches the sales person by name; the build adds a search by phone.

## Questions and owner answers (November 30th, 2026)

### Q1 Second phone

Since M2-07, a staff member such as Bilal Ahmed can have a second phone on his profile, but the staff list shows only his main phone. If Ayesha searches that second number, should Bilal come up?

- A: main phone only (every match can be explained by what the list shows).
- B: both phones (like the vendor search, which matches either phone).
- Recommended: A.

Owner: "1 a"

Result: only the main phone matches; the second phone does not. Recorded in the spec's Decisions, the web `PROGRESS.md` (item 8b) and the API `PROGRESS.md` (the `M2-15` item), so the API spec carries it.

## Approval

Owner: "Spec approved if no further questions." No further questions, so the spec is approved on November 30th, 2026.
