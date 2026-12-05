# M3 - Content panels (destinations, trips, hotels, transport, vendors)

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M2 |
| Counterpart | `turaco-api` milestone M3 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/roles-and-routes.md`, `docs/reference/cross-cutting.md`, `docs/reference/mockup-brief.md` (batch 3) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M3-08-m3-mockups`: the batch 3 HTML mockups (Tests: n/a, mockup; owner, December 1st, 2026): vendors list and form, destination form (images, attractions), hotel form (room types, rates), vehicle form (rates), trip form (itinerary builder, inclusions, departures). Built in rounds like `M2-08-m2-mockups` (proposed: vendors; destination and hotel; vehicle and trip; the spec settles them). Comes first in M3: every panel below waits for its round. Needs no API change (API `M3-01` to `M3-07` are built). Owner, December 2nd, 2026: the form mockups are confirmed for PC (1280 px and up) only: layout B (section summaries, "Edit" opens the section in a dialog), best season F; below 1280 px the panels use the interim phone layout 2 (a list of sections that open full screen) until web `M8-09-admin-forms-phone-tablet-mockups` and `M8-10-admin-forms-phone-tablet-build`
- `M3-01-image-uploader`: shared component with progress, reorder, delete, caption. Waits for the matching `M3-08-m3-mockups` round (the first with image fields)
- `M3-02-vendors-panel`: list, add, the Details section and archive; builds the shared admin form page (section summaries, "Edit" in a dialog, At a glance). Waits for the matching `M3-08-m3-mockups` round (round 1, approved December 1st, 2026) and API `M3-09-vendor-code-and-list-filters` (codes like `TVN-001`, Type and City filters with several values; merged December 3rd, 2026)
- `M3-02b-vendor-links-and-bank-accounts` (owner, December 3rd, 2026, Q1 A of `M3-02-vendors-panel`): "Link a hotel" and "Link a vehicle" on the vendor page (M3-08 Q8 B; a hotel or vehicle linked elsewhere moves to this vendor), and the bank accounts and wallets section (super admin and accounts edit, operations reads; decision 30). Uses the built API `M3-01b`, `M3-03` and `M3-04`; needs its approved spec first
- `M3-03-destinations-panel`: with attractions and hotel links. Waits for the matching `M3-08-m3-mockups` round (round 2), approved December 1st, 2026, and API `M3-09-vendor-code-and-list-filters` (list filters with several values); its location field gets an OpenStreetMap "Pick on map" (Q9 A; the map package is asked for at its handoff)
- `M3-04-hotels-panel`: room types and rates. Waits for the matching `M3-08-m3-mockups` round (round 2, approved December 1st, 2026) and API `M3-09-vendor-code-and-list-filters` (list filters with several values)
- `M3-05-transport-panel`: vehicles and rates. Waits for the matching `M3-08-m3-mockups` round (round 3, approved for PC December 2nd, 2026) and API `M3-09-vendor-code-and-list-filters` (list filters with several values)
- `M3-06-trips-panel`: list, form, categories, price visibility, publish. Waits for the matching `M3-08-m3-mockups` round (round 3, approved for PC December 2nd, 2026) and API `M3-09-vendor-code-and-list-filters` (list filters with several values); and API `M3-10-trip-next-departure-and-day-zero` for the next departure in the list (owner, December 4th, 2026, its Q1 A)
- `M3-07-itinerary-inclusions-departures`: day builder, inclusions and exclusions, departures. Waits for the matching `M3-08-m3-mockups` round (round 3, approved for PC December 2nd, 2026), and API `M3-10-trip-next-departure-and-day-zero` for Day 0 (owner, December 4th, 2026, its Q1 A)
- `M3-09-phone-field-all-countries` (owner, December 1st, 2026, Q7 A of `M3-08-m3-mockups`): one phone box everywhere. The searchable country code list holds every country (most used first); no "Other countries" and no second "Country code" box. Changes the shared `PhoneField` (contact form, quote dialogs, profile) and the M1 and M2 mockups that show it. Needs no API change (`normalizePhone` takes any code of 1 to 3 digits). Spec approved December 4th, 2026; implemented December 5th, 2026

---

**Goal:** Staff manage all website content and the rate cards that quotations will use.

**Features covered**

_Destinations panel_
- List, create, edit, archive; fields: name, slug, region, short and long description, best season as twelve months each marked best, possible or closed (the "May–Sep" text is built from them), travel tips as a list of lines, map location, featured, cover and gallery images with captions
- Attractions list inside a destination (name, description, image), in an order staff set
- Link hotels to a destination

_Trips panel_
- List with filters (category, scheduled/flexible, active)
- Trip form: title, slug, categories (one or more of students, families, honeymoon, friends and solo, corporate teams, visitors from abroad; custom trip is for leads only, see M1 notes), type (scheduled, flexible, both), destinations, duration, start city, schedule label (for example "Every Thursday"), highlights, best season (for example "May–Sep"), card note (for example "Custom groups of 10 or more"), base price (PKR), show price publicly, featured, description, images with captions
- Day-by-day itinerary builder (add, reorder, delete days; title, details, timed stops such as "7:00 AM Pickup in Islamabad", meals, night stop and travel time per day)
- Inclusions and exclusions lists
- Departures (for scheduled trips): date, seats, price override, status

_Hotels panel_
- Hotel list and form: name, destination, address, star rating, amenities, images with captions, show price publicly, vendor link
- Room types per hotel (name, capacity; shown on the public hotel card) with per-room-per-night rate (flat rate now; form has an optional "valid from/to" collapsed section for later seasonal rates). A rate is the customer price; an optional cost price (what the vendor charges) is shown and edited only for the super admin (owner, November 9th, 2026)

_Transport panel_
- Vehicles list and form: name, type (car, van (Hiace), 4x4 jeep, coaster, bus), capacity, description, features, show price publicly, vendor, images with captions
- Rate per day per vehicle (flat now, same optional validity dates), with the same owner-only cost price

_Vendors directory (internal only)_
- Vendor list and form: name, type (hotel, transporter, other), contact person, phone, city, notes
- Vendors never log in; this is just the team's address book
- Bank accounts and mobile wallets on the vendor page (bank or wallet name, account title, account number, optional branch and notes; several per vendor, in order; saved as one list): the super admin and accounts edit them, operations reads them to pay on a trip, sales and admins never see them (decision 30; API M3-01b, `GET` and `PUT /admin/vendors/{id}/bank-accounts`)

_Shared_
- Image uploader with progress, reorder, delete and a caption per image (shown in the public photo viewer and used as alt text)
- "Public price visible" toggle per item
- Publish/unpublish toggles

**Routes**
`/admin/destinations`, `/admin/destinations/new`, `/admin/destinations/[id]`, same pattern for `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors`

**Acceptance criteria**
- A staff member with the operations role can publish a new trip with a 5-day itinerary without developer help
- Changes appear on the public site within a minute
- Sales and admin roles see these panels read-only (decision 29)
- Rates saved here are the ones used by quotations in M4
