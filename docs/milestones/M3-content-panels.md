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

- `M3-01-image-uploader`: shared component with progress, reorder, delete
- `M3-02-vendors-panel`
- `M3-03-destinations-panel`: with attractions and hotel links
- `M3-04-hotels-panel`: room types and rates
- `M3-05-transport-panel`: vehicles and rates
- `M3-06-trips-panel`: list, form, categories, price visibility, publish
- `M3-07-itinerary-inclusions-departures`: day builder, inclusions and exclusions, departures

---

**Goal:** Staff manage all website content and the rate cards that quotations will use.

**Features covered**

*Destinations panel*
- List, create, edit, archive; fields: name, slug, region, short and long description, best season, travel tips, map location, featured, cover and gallery images
- Attractions list inside a destination (name, description, image)
- Link hotels to a destination

*Trips panel*
- List with filters (category, scheduled/flexible, active)
- Trip form: title, slug, categories (one or more of students, families, honeymoon, friends and solo, corporate teams, visitors from abroad; custom trip is for leads only, see M1 notes), type (scheduled, flexible, both), destinations, duration, start city, schedule label (for example "Every Thursday"), highlights, base price (PKR), show price publicly, featured, description, images
- Day-by-day itinerary builder (add, reorder, delete days; title, details, meals, night stop and travel time per day)
- Inclusions and exclusions lists
- Departures (for scheduled trips): date, seats, price override, status

*Hotels panel*
- Hotel list and form: name, destination, address, star rating, amenities, images, show price publicly, vendor link
- Room types per hotel with per-room-per-night rate (flat rate now; form has an optional "valid from/to" collapsed section for later seasonal rates)

*Transport panel*
- Vehicles list and form: name, type (car, van (Hiace), 4x4 jeep, coaster, bus), capacity, description, features, show price publicly, vendor, images
- Rate per day per vehicle (flat now, same optional validity dates)

*Vendors directory (internal only)*
- Vendor list and form: name, type (hotel, transporter, other), contact person, phone, city, notes
- Vendors never log in; this is just the team's address book

*Shared*
- Image uploader with progress, reorder, delete
- "Public price visible" toggle per item
- Publish/unpublish toggles

**Routes**
`/admin/destinations`, `/admin/destinations/new`, `/admin/destinations/[id]`, same pattern for `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors`

**Acceptance criteria**
- A staff member with the operations role can publish a new trip with a 5-day itinerary without developer help
- Changes appear on the public site within a minute
- Sales role sees these panels read-only
- Rates saved here are the ones used by quotations in M4
