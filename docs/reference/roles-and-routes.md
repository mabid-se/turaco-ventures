<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 4. Users and roles (as seen by the UI)

| Role | Sees | Typical user |
|---|---|---|
| Guest | Public site, quote form | Anyone |
| Customer | Public site + `/account` | Parent, teacher, corporate contact, family |
| Super admin | Everything, including staff management | Owner |
| Sales | Leads, quotations; read-only on trips, destinations, vendors | Sales team |
| Operations | Destinations, trips, vendors, transport, hotels, trip runs and expenses | Trip managers |
| Accounts | Payments, expenses, reports; read-only elsewhere | Accountant |

The UI hides what a role cannot use, but the API is the real gatekeeper. Never rely on hiding buttons for security.


## 9. Route map (summary)

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/q/[token]` |
| Auth | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| Customer | `/account`, `/account/quotes`, `/account/bookings`, `/account/payments`, `/account/reviews`, `/account/profile` |
| Admin | `/admin`, `/admin/leads`, `/admin/quotations`, `/admin/destinations`, `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors`, `/admin/bookings`, `/admin/reviews`, `/admin/trip-runs`, `/admin/reports`, `/admin/staff` |
