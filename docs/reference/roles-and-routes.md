<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 4. Users and roles (as seen by the UI)

| Role | Sees | Typical user |
|---|---|---|
| Guest | Public site, quote form | Anyone |
| Customer | Public site + `/account` | Parent, teacher, corporate contact, family |
| Super admin | Everything, including staff management | Owner |
| Admin | Every lead (assigns leads to staff) and every quotation; booking requests like sales; review moderation; adds, edits and archives destinations, trips, hotels and transport like operations (spec M4-10, API M4-12), but never sees cost prices; read-only on vendors, trip runs, payments, expenses, reports and the audit log; no staff management, cost prices or vendor bank accounts (decisions 29 and 30) | Office manager |
| Sales | Only the leads assigned to them and those leads' quotations (cannot assign; a lead they add is assigned to them); read-only on trips, destinations, vendors, without vendor bank accounts (decisions 29 and 30); read-only on trip runs, and on the payments of runs made from their own leads' quotations, with no expenses, trip summary or reports (API M6-01, M6-03, M6-05; web M6-08 Q6 A) | Sales team |
| Operations | Destinations, trips, vendors, transport, hotels, trip runs and expenses; read-only on quotations, booking requests, reviews and vendor bank accounts (decision 30); no leads (decision 29); no payments (decision 26) | Trip managers |
| Accounts | Payments, expenses, reports, vendor bank accounts (decision 30); read-only on content, quotations, booking requests and trip runs; no leads (decision 29); no reviews | Accountant |

The UI hides what a role cannot use, but the API is the real gatekeeper. Never rely on hiding buttons for security.

Only the super admin invites staff or changes a role, including making someone an admin; staff accounts come only from invites.


## 9. Route map (summary)

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/privacy`, `/terms`, `/q/[token]` |
| Auth | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/accept-invite`, `/403` |
| Customer | `/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/itineraries`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`, `/account/reviews`, `/account/profile` |
| Admin | `/admin`, `/admin/leads`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations`, `/admin/quotations/new`, `/admin/quotations/[id]`, `/admin/destinations`, `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors` (each with `/new` and `/[id]`), `/admin/gallery` (super admin, admin and operations), `/admin/trips/[id]/costs` (super admin only), `/admin/bookings`, `/admin/reviews`, `/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]`, `/admin/reports`, `/admin/staff`, `/admin/audit-log` |
