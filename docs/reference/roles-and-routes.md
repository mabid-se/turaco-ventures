<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 4. Users and roles (as seen by the UI)

| Role | Sees | Typical user |
|---|---|---|
| Guest | Public site, quote form | Anyone |
| Customer | Public site + `/account` | Parent, teacher, corporate contact, family |
| Super admin | Everything, including staff management | Owner |
| Sales | Leads, quotations; read-only on trips, destinations, vendors | Sales team |
| Operations | Destinations, trips, vendors, transport, hotels, trip runs and expenses; read-only on leads, quotations, booking requests and reviews; no payments (decision 26) | Trip managers |
| Accounts | Payments, expenses, reports; read-only on content, leads, quotations, booking requests and trip runs; no reviews | Accountant |

The UI hides what a role cannot use, but the API is the real gatekeeper. Never rely on hiding buttons for security.


## 9. Route map (summary)

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/privacy`, `/terms`, `/q/[token]` |
| Auth | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/accept-invite`, `/403` |
| Customer | `/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/itineraries`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`, `/account/reviews`, `/account/profile` |
| Admin | `/admin`, `/admin/leads`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations`, `/admin/quotations/new`, `/admin/quotations/[id]`, `/admin/destinations`, `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors` (each with `/new` and `/[id]`), `/admin/bookings`, `/admin/reviews`, `/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]`, `/admin/reports`, `/admin/staff`, `/admin/audit-log` |
