# Turaco Ventures - Backend Requirements (Beginner-Friendly)

**Project:** Tourism management API (domestic tourism, Pakistan)
**Document:** Backend (NestJS API) requirements, v1.0
**Date:** October 15, 2026
**Companion document:** Turaco Ventures - Frontend Requirements (Next.js web app)
**Written for:** a frontend developer who is new to backend and databases

---

## 0. How to read this document

- Sections 1-5 explain the ideas in plain English. Read them once, in order.
- Section 6 describes the database as simple tables.
- Section 7 is the permission rules (who can do what).
- Section 8 sets the API rules every endpoint follows.
- Section 9 is the build plan: one block per milestone, with endpoints, business rules and "how to build it" steps.
- Sections 10-14 cover price calculation, security, deployment, testing and open items.

Whenever a word is new, it is explained in the glossary in section 4.

---

## 1. The big picture

The frontend (Next.js) is what people see. The backend is the program that:

1. **Stores data** safely in a database (destinations, trips, leads, quotes, expenses, payments).
2. **Applies rules** (who may see what, how a quote total is calculated).
3. **Answers requests** from the frontend over HTTP (for example "give me all trips" or "save this expense").

```
Browser (Next.js)  --HTTP request-->  NestJS API  --SQL-->  Postgres database
                   <--JSON response--              <--rows--
                                         |
                                         +--> File storage (images, receipts)
                                         +--> PDF generator (quotes, receipts)
```

Why this matters for you: the frontend must never be trusted. For example, the browser may show a quote total, but the backend calculates the real one. Anyone can change what their browser sends.

---

## 2. Decisions and assumptions

| # | Decision / assumption | Status |
|---|---|---|
| 1 | Separate repo `turaco-api`. No monorepo. | Decided |
| 2 | NestJS + TypeScript | Decided |
| 3 | REST API documented with OpenAPI (Swagger). The frontend generates its typed client from it. | Decided |
| 4 | PostgreSQL database. Neon is the suggested free host. | Recommended |
| 5 | ORM: **Prisma** (friendliest for beginners: one schema file, auto migrations, visual Prisma Studio). Drizzle is a valid alternative. | Recommended |
| 6 | Auth: Better Auth (Email, Google, Facebook). Apple later. | Decided |
| 7 | Payments are offline. The API only records them. No payment gateway. | Decided |
| 8 | Vendors (hotels, transporters) never log in. They are address-book records. | Decided |
| 9 | Money is stored as whole PKR integers (no decimals). | Assumption |
| 10 | Flat rates now, but rates carry optional valid-from/valid-to dates so seasonal rates need no redesign. | Decided |
| 11 | A quotation stores a **snapshot** of prices when created. Later rate changes do not alter old quotes. | Required |
| 12 | The public quote form can optionally include chosen hotels/vehicles; then the API creates a draft quotation automatically. The visitor does not see the price. | Assumption |
| 13 | Roles: super_admin, sales, operations, accounts, customer. | Assumption (section 7) |
| 14 | File storage: Supabase Storage or Cloudflare R2 (verify free limits). | To verify |
| 15 | Small scale: under 5 staff, under 50 bookings a month in year one. | Decided |

---

## 3. Tech stack (backend)

| Area | Choice | Why |
|---|---|---|
| Framework | NestJS | Clear structure; same TypeScript you already know |
| Database | PostgreSQL | Data is linked (leads -> quotes -> trips -> expenses); relational fits |
| ORM | Prisma | Schema file + migrations + Studio |
| Validation | class-validator + class-transformer (or Zod) | Reject bad input at the door |
| API docs | @nestjs/swagger | Auto-generates the OpenAPI spec the frontend uses |
| Auth | Better Auth (NestJS integration) | Sessions, social login |
| PDF | PDFKit or Puppeteer/React-PDF based renderer | Quote PDF and payment receipt PDF |
| File upload | Presigned URLs to object storage | Browser uploads directly; API stays light |
| Email | Resend (free tier) or SMTP | Verification, reset password; later notifications |
| Rate limiting | @nestjs/throttler | Protects public forms |
| Spam protection | Cloudflare Turnstile verification | On public forms |
| Logging | Pino or Nest logger | Find problems fast |
| Hosting | To be verified (see section 14) | Free-tier terms matter |

---

## 4. Backend crash course (glossary)

You will meet these words constantly.

| Word | Plain-English meaning | Example in this project |
|---|---|---|
| **Endpoint** | A URL the frontend can call, with a method (GET read, POST create, PATCH update, DELETE remove) | `GET /api/v1/public/trips` |
| **Controller** | The file that receives requests for one feature and hands them to a service | `TripsController` |
| **Service** | The file that holds the real logic and talks to the database | `TripsService` |
| **Module** | A folder-level bundle: controller + service + related files for one feature | `TripsModule` |
| **DTO** (data transfer object) | A class describing what a request body must look like, with validation rules | `CreateLeadDto` |
| **Guard** | A gatekeeper that runs before a controller (is the user logged in? has the right role?) | `RolesGuard` |
| **Pipe** | Converts or validates incoming data (for example turns "5" into the number 5) | `ValidationPipe` |
| **Prisma schema** | One file listing all tables and how they link | `schema.prisma` |
| **Migration** | A saved database change (add table, add column) that can be applied anywhere | `prisma migrate dev` |
| **Seed** | A script that fills the database with starting data | Roles, categories, demo trips |
| **Foreign key** | A column pointing to a row in another table | `quotation.lead_id` points to `lead.id` |
| **Soft delete** | Marking a row as deleted instead of removing it, so history stays | `deleted_at` column |
| **Environment variable** | A secret or setting kept outside the code | `DATABASE_URL` |
| **JWT/session** | Proof that a user is logged in, sent with each request | Cookie from Better Auth |
| **Idempotent** | Doing it twice gives the same result as once | Safe retries on a payment save |

### 4.1 What happens when the frontend calls the API

```
Request arrives
  -> Guard: logged in? right role?          (reject with 401/403 if not)
  -> Pipe: is the body valid?               (reject with 400 if not)
  -> Controller method runs
  -> Service does the work, uses Prisma to read/write the database
  -> Response is sent back as JSON
```

### 4.2 A tiny example (read once, do not memorize)

```ts
// create-lead.dto.ts  - what the form must send
export class CreateLeadDto {
  @IsString() @MinLength(2) name: string;
  @IsString() phone: string;
  @IsOptional() @IsEmail() email?: string;
  @IsInt() @Min(1) adults: number;
}

// leads.controller.ts - the URL
@Controller('admin/leads')
export class LeadsController {
  constructor(private leads: LeadsService) {}

  @Post()
  @Roles('sales', 'super_admin')
  create(@Body() dto: CreateLeadDto) {
    return this.leads.create(dto);
  }
}

// leads.service.ts - the logic
@Injectable()
export class LeadsService {
  constructor(private prisma: PrismaService) {}
  create(dto: CreateLeadDto) {
    return this.prisma.lead.create({ data: { ...dto, status: 'new' } });
  }
}
```

### 4.3 The recipe for every feature (use it 30 times)

1. Add the table(s) to `schema.prisma`, run a migration.
2. Create a Nest module folder: `module`, `controller`, `service`, `dto/`.
3. Write DTOs with validation.
4. Write service methods (create, list, get, update, archive).
5. Write controller routes; add `@Roles(...)` and Swagger decorators.
6. Test the routes in the Swagger page (`/api/docs`).
7. Write a few tests for the business rules.
8. Tell the frontend to regenerate the client.

---

## 5. Project structure

```
turaco-api/
  prisma/
    schema.prisma
    migrations/
    seed.ts
  src/
    main.ts                   # starts the app, sets prefix, CORS, Swagger
    app.module.ts
    common/                   # guards, decorators, filters, pagination helpers
    config/                   # reads environment variables
    prisma/                   # PrismaService
    auth/                     # Better Auth setup, RolesGuard, @Roles decorator
    users/
    public/                   # public (no login) endpoints
    destinations/
    trips/
    vendors/
    hotels/
    vehicles/
    leads/
    quotations/
    bookings/
    trip-runs/
    expenses/
    payments/
    reports/
    uploads/
    pdf/
    notifications/            # empty at first, ready for email/WhatsApp later
  test/
  .env.example
```

Keep one feature = one folder. If a feature file grows over about 300 lines, split it.

---

## 6. Database in plain English

Think of each table as a spreadsheet. Each row has a unique `id`. Columns named `xxx_id` point to a row in another table. Every table also has `created_at` and `updated_at`; most have `deleted_at` (soft delete).

### 6.1 People and access

| Table | What it stores | Key columns |
|---|---|---|
| `user` | Everyone who can log in (managed with Better Auth) | name, email, phone, role, is_active |
| `account` / `session` | Login method and session data (created by Better Auth) | provider (email, google, facebook) |
| `staff_invite` | Pending invitations for staff | email, role, token, expires_at |

### 6.2 Content (what the company sells)

| Table | What it stores | Key columns |
|---|---|---|
| `destination` | A place (Hunza, Swat, Murree...) | name, slug, region, description, best_season, travel_tips, latitude, longitude, is_published |
| `destination_image` | Photos of a destination | destination_id, url, sort_order |
| `attraction` | Things to see in a destination | destination_id, name, description, image_url |
| `trip` | A sellable package | title, slug, category, type (scheduled/flexible/both), duration_days, base_price, description, is_published |
| `trip_destination` | Links trips to destinations (many-to-many) | trip_id, destination_id |
| `trip_day` | One day of the itinerary | trip_id, day_number, title, details |
| `trip_inclusion` | Inclusion or exclusion lines | trip_id, text, kind (included/excluded) |
| `trip_image` | Photos of a trip | trip_id, url, sort_order |
| `departure` | A scheduled date for a trip | trip_id, start_date, seats_total, seats_taken, price_override, status |

`category` values: `family`, `honeymoon`, `school`, `college`, `university`, `corporate`, `other`. This single field answers "is it a family trip, college or corporate?".

### 6.3 Vendors, hotels, vehicles and rates

| Table | What it stores | Key columns |
|---|---|---|
| `vendor` | Outside hotels and transporters (address book only) | name, type, contact_person, phone, city, notes |
| `hotel` | A hotel we can offer | name, destination_id, vendor_id, address, star_rating, amenities, is_published, is_price_public |
| `hotel_room_type` | Room types of a hotel | hotel_id, name (Deluxe, Family...), capacity |
| `hotel_rate` | Price per room per night | room_type_id, price_per_night, valid_from (nullable), valid_to (nullable), season_label (nullable) |
| `vehicle` | A vehicle type we can book | name, type (car, van, coaster, bus), capacity, vendor_id, is_published, is_price_public |
| `vehicle_rate` | Price per day | vehicle_id, price_per_day, valid_from (nullable), valid_to (nullable), season_label (nullable) |

Seasonal pricing later: add another row with dates and a season label. Today you keep one row with empty dates, meaning "always valid".

### 6.4 Leads, quotations, bookings

| Table | What it stores | Key columns |
|---|---|---|
| `lead` | An enquiry | name, phone, email, city, destination_text, days, adults, children, category, source (website, whatsapp, call, walk_in, facebook, instagram), status, assigned_to_id, user_id (nullable), notes |
| `lead_note` | Timeline notes on a lead | lead_id, author_id, text |
| `quotation` | A priced offer | number (QT-2026-0001), lead_id, user_id (nullable), status, valid_until, subtotal, discount, total, share_token, is_auto_generated, notes |
| `quotation_item` | One line of a quotation | quotation_id, kind (hotel, vehicle, trip, extra), description, quantity, unit_price, line_total, plus references to the source hotel/rate or vehicle/rate |
| `booking_request` | A customer asking to book | user_id, trip_id / hotel_id / vehicle_id (one of them), dates, people, notes, status, quotation_id (nullable) |

Statuses:
- Lead: `new`, `contacted`, `quoted`, `negotiating`, `won`, `lost`
- Quotation: `draft`, `sent`, `accepted`, `rejected`, `expired`
- Booking request: `pending`, `confirmed`, `cancelled`

### 6.5 Running trips and money

| Table | What it stores | Key columns |
|---|---|---|
| `trip_run` | A trip that is actually happening | title, start_date, end_date, status (planned, ongoing, completed, cancelled), customer_name, people_count, trip_id (nullable), departure_id (nullable), quotation_id (nullable), user_id (nullable) |
| `expense` | One spending | trip_run_id, amount, category, payment_method (cash, transaction), spent_at, note, receipt_url (nullable), added_by_id |
| `expense_category` | Allowed categories (editable list) | name, is_active |
| `payment` | Money received from a customer (offline) | trip_run_id (or quotation_id), amount, method (cash, bank_transfer, mobile_wallet, cheque, other), paid_at, reference, note, received_by_id, receipt_number |
| `audit_log` | Who changed what and when | actor_id, entity, entity_id, action, before/after (JSON) |

Default expense categories: accommodation, fuel, meals, toll, parking, entry_tickets, activities, vehicle_rent, tips, miscellaneous.

### 6.6 How the tables link (simplified)

```
lead --< quotation --< quotation_item
  |           |
  |           +--> trip_run --< expense
  |                    |
user --< booking_request         +--< payment
trip --< trip_day, trip_inclusion, departure
destination --< attraction, hotel --< hotel_room_type --< hotel_rate
vehicle --< vehicle_rate
vendor --< hotel, vehicle
```

The links between lead, quotation, booking and trip_run are **optional** (nullable) on purpose. Today each module works on its own. Later you connect them without changing the tables.

---

## 7. Roles and permissions

Legend: C = create, R = read, U = update, D = archive/delete, - = no access.

| Feature | super_admin | sales | operations | accounts | customer |
|---|---|---|---|---|---|
| Staff and roles | CRUD | - | - | - | - |
| Destinations, trips, hotels, vehicles | CRUD | R | CRUD | R | - |
| Vendors and rates | CRUD | R | CRUD | R | - |
| Leads | CRUD | CRUD | R | R | - |
| Quotations | CRUD | CRUD | R | R | R (own only) |
| Booking requests | CRUD | CRU | CRU | R | CR (own only) |
| Trip runs | CRUD | R | CRUD | R | - |
| Expenses | CRUD | - | CRU (own entries; no delete) | CRUD | - |
| Payments | CRUD | R | R | CRUD | R (own only) |
| Reports | R | - | R (trip level) | R | - |
| Audit log | R | - | - | - | - |

This is an assumption. Keep the rules in ONE file (`permissions.ts`) so changing them later is easy.

---

## 8. API conventions (apply to every endpoint)

- **Base path:** `/api/v1`. Public endpoints live under `/api/v1/public`. Staff endpoints under `/api/v1/admin`. Customer endpoints under `/api/v1/me`.
- **Format:** JSON in, JSON out. Field names in `camelCase`.
- **IDs:** UUIDs. Public pages use `slug` instead.
- **Money:** whole PKR integers (for example `12500`).
- **Dates:** ISO 8601 in UTC (for example `2026-11-05T09:30:00Z`).
- **Pagination:** `?page=1&pageSize=20`. Responses: `{ "data": [...], "meta": { "page": 1, "pageSize": 20, "total": 134 } }`.
- **Filtering and search:** query parameters such as `?status=new&q=hunza`.
- **Errors:** one shape everywhere: `{ "statusCode": 400, "message": "...", "errors": [{ "field": "phone", "message": "..." }] }`.
- **Status codes:** 200 OK, 201 created, 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 429 too many requests.
- **Validation:** global `ValidationPipe` with `whitelist: true` (extra fields are stripped).
- **Docs:** Swagger UI at `/api/docs`, JSON spec at `/api/docs-json` (the frontend generates its client from this).
- **CORS:** only the site's own domains allowed.
- **Soft delete:** "delete" means archive; list endpoints hide archived rows by default.

---

## 9. Milestones in detail

Backend milestones match the frontend milestones, so both sides finish a slice together.

| Milestone | Name | Outcome |
|---|---|---|
| M0 | Foundations | Project, database, docs page, deployment |
| M1 | Public API and lead capture | **Go-live #1.** Public content endpoints and quote form |
| M2 | Auth, roles and staff | Login, roles, staff management, leads inbox |
| M3 | Content management | Staff CRUD for destinations, trips, hotels, vehicles, vendors, uploads |
| M4 | Leads and quotations | Lead tracker, price calculation, quote PDF, share link, WhatsApp text |
| M5 | Customer area | Customer endpoints, booking requests |
| M6 | Trip operations and finance | Trip runs, expenses, payments, receipts, reports |
| M7 | Hardening | Audit log, backups, tests, monitoring, docs |

---

### M0 - Foundations

**Goal:** A running, deployed, documented empty API connected to a database.

**Features covered**
- NestJS project with config module and environment validation (app refuses to start if `DATABASE_URL` is missing)
- Postgres database (Neon) + Prisma set up, first migration, `seed.ts`
- Global validation, exception filter (the single error shape), logging
- Swagger at `/api/docs` and OpenAPI JSON export
- Health endpoint `GET /api/v1/health` (checks the database)
- CORS, helmet (security headers), throttling
- Dockerfile (needed by most free hosts) and a deployment pipeline
- `.env.example` documenting every setting

**Beginner steps**
1. `nest new turaco-api`; add Prisma (`npx prisma init`).
2. Create a Neon project; paste its connection string into `.env`.
3. Add a first tiny model, migrate, and confirm it appears in Prisma Studio.
4. Add `/health`; deploy; open the live health URL.

**Acceptance criteria**
- Live health URL returns OK
- Swagger page loads in production
- A migration can be applied to a fresh database with one command

---

### M1 - Public API and lead capture (GO-LIVE #1)

**Goal:** Serve the public website and save quote requests.

**Features covered**
- Read-only public endpoints for destinations, trips, hotels, vehicles
- Contact form and quote request form saved as leads
- Optional auto-draft quotation when the visitor selected hotels/vehicles
- Spam protection (Turnstile token check, honeypot field, rate limit per IP)
- Seed script with starter content (until M3 admin panels exist)

**Endpoints**

| Method | Path | Purpose |
|---|---|---|
| GET | `/public/destinations` | List published destinations (search, region filter) |
| GET | `/public/destinations/:slug` | One destination with images, attractions, linked hotels |
| GET | `/public/trips` | List published trips (category, type filters) |
| GET | `/public/trips/:slug` | One trip with itinerary, inclusions, departures |
| GET | `/public/hotels` | List published hotels (prices only if `is_price_public`) |
| GET | `/public/vehicles` | List published vehicles (prices only if `is_price_public`) |
| POST | `/public/quote-requests` | Create a lead (+ optional draft quotation) |
| POST | `/public/contact` | Create a lead from the contact form |

**Business rules**
- Only rows with `is_published = true` and not archived are returned.
- A quote request needs: name, phone, destination, days, adults. Children, email, city, notes are optional. Reject children or adults below 0.
- The lead is created with `source = website` and `status = new`.
- If the request includes hotel/vehicle choices, create a `quotation` with `is_auto_generated = true` and `status = draft` using the price rules in section 10. The response never includes the price.
- If the visitor is logged in, link the lead to their `user_id`.
- Limit to a small number of submissions per IP per hour.

**Acceptance criteria**
- Public endpoints work without login and never return unpublished or archived data
- A quote request creates exactly one lead (and one draft quotation when services were selected)
- Bots without a valid Turnstile token get 400

---

### M2 - Authentication, roles and staff

**Goal:** Secure login, role checks, staff management and a leads inbox for staff.

**Features covered**
- Better Auth: email + password, Google, Facebook; email verification and password reset
- `role` on users; `RolesGuard` and `@Roles()` decorator; permissions file (section 7)
- Staff invitations: super admin invites by email with a role; invite expires
- Deactivate a staff user (cannot log in)
- Leads inbox endpoints (read, status change, notes)
- User profile endpoints

**Endpoints** (Better Auth also exposes its own `/api/auth/*` routes for login, logout and OAuth callbacks.)

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `/me` | any logged-in | Current user and role |
| PATCH | `/me` | any logged-in | Update name, phone |
| GET | `/admin/staff` | super_admin | List staff |
| POST | `/admin/staff/invites` | super_admin | Invite staff by email and role |
| PATCH | `/admin/staff/:id` | super_admin | Change role or deactivate |
| GET | `/admin/leads` | staff (see matrix) | List leads (filters, search, pagination) |
| GET | `/admin/leads/:id` | staff | Lead detail with notes |
| PATCH | `/admin/leads/:id` | sales, super_admin | Change status, assignee |
| POST | `/admin/leads/:id/notes` | sales, super_admin | Add a note |

**Business rules**
- New sign-ups are `customer` by default. Only an accepted staff invite grants a staff role.
- The very first super admin is created by a seed script using an environment variable (never through the public sign-up).
- Deactivated users are rejected on every request.

**Acceptance criteria**
- A customer calling any `/admin/*` endpoint gets 403
- A sales user cannot change staff roles
- Google and Facebook login create a `customer` user
- The first super admin can log in after seeding

---

### M3 - Content management

**Goal:** Staff maintain all website content and rate cards without developer help.

**Features covered**
- CRUD for destinations (+ images, attractions), trips (+ days, inclusions, images, departures), hotels (+ room types and rates), vehicles (+ rates), vendors
- Publish/unpublish and archive
- Image upload via presigned URLs
- Slug generation and uniqueness
- Public price visibility flags

**Endpoints (pattern repeated per resource)**

| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/{resource}` | List with filters and pagination |
| POST | `/admin/{resource}` | Create |
| GET | `/admin/{resource}/:id` | Read one |
| PATCH | `/admin/{resource}/:id` | Update |
| DELETE | `/admin/{resource}/:id` | Archive (soft delete) |

Resources: `destinations`, `trips`, `hotels`, `vehicles`, `vendors`.

Extra endpoints:

| Method | Path | Purpose |
|---|---|---|
| PUT | `/admin/trips/:id/days` | Replace the itinerary (ordered list) |
| PUT | `/admin/trips/:id/inclusions` | Replace inclusions and exclusions |
| POST | `/admin/trips/:id/departures` | Add a departure |
| PATCH | `/admin/departures/:id` | Update seats, price, status |
| POST | `/admin/hotels/:id/room-types` | Add a room type |
| POST | `/admin/room-types/:id/rates` | Add a rate (dates optional) |
| POST | `/admin/vehicles/:id/rates` | Add a rate (dates optional) |
| POST | `/admin/uploads/presign` | Get a temporary upload URL for an image |

**Business rules**
- Slugs are lowercase, unique, generated from the title; changing a title does not silently break old links (keep the old slug unless staff edits it).
- A hotel or vehicle can have only one "always valid" rate (no dates). Date ranges for the same item must not overlap.
- Archived items stay in old quotations but disappear from public lists and new quotations.
- `seats_taken` can never exceed `seats_total`.
- Upload only JPEG, PNG or WebP, with a size limit (for example 5 MB).

**Acceptance criteria**
- An operations user can create and publish a full trip (5-day itinerary, inclusions, 2 departures) using only the API
- Overlapping rate dates are rejected with a clear message
- A sales user can read but not change these resources

---

### M4 - Leads and quotations

**Goal:** Create accurate quotations fast and share them three ways.

**Features covered**
- Manual lead creation (calls, WhatsApp, walk-ins, social)
- Lead tracker filters, assignment, activity timeline
- Quotation creation from a lead; server-side price calculation; price snapshot
- Quote numbering (`QT-2026-0001`)
- Quotation statuses and validity dates
- Branded PDF generation
- Public share link by secret token
- WhatsApp highlight text in English and Urdu (template based)

**Endpoints**

| Method | Path | Purpose |
|---|---|---|
| POST | `/admin/leads` | Create a lead manually |
| GET | `/admin/quotations` | List quotations (filters) |
| POST | `/admin/quotations` | Create from a lead (`leadId` + items) |
| GET | `/admin/quotations/:id` | Read one |
| PATCH | `/admin/quotations/:id` | Update items, discount, status, validity |
| POST | `/admin/quotations/preview` | Calculate totals without saving (for live totals in the UI) |
| GET | `/admin/quotations/:id/pdf` | Download branded PDF |
| POST | `/admin/quotations/:id/share-link` | Create or rotate the share token |
| GET | `/admin/quotations/:id/whatsapp-text?lang=en|ur` | Generated highlights text |
| GET | `/public/quotes/:token` | Read-only public quote data (no staff-only fields) |

**Business rules**
- Totals are always calculated on the server (section 10). The client sends choices and quantities, never totals.
- Items copy the rate, name and quantity at creation time (snapshot).
- Only `draft` quotations can have their items edited. After `sent`, create a new version instead of silently changing prices.
- Expired quotations (past `valid_until`) show as `expired` automatically.
- Share token: long random string, not guessable; staff can rotate it to revoke the old link.
- The public quote response contains no vendor names, internal notes or cost data.
- When a lead gets a quotation, move it to `quoted` (if it was `new` or `contacted`).

**WhatsApp text (idea)**
A template filled with quote data: customer name, destination, dates or days, people, inclusions summary, total, validity, contact number. Urdu text uses a separate template maintained by staff.

**Acceptance criteria**
- The same inputs always give the same total
- Changing a hotel rate afterwards does not change an existing quotation
- PDF opens correctly and contains logo, quote number, items, total, validity and terms
- A revoked share link returns 404

---

### M5 - Customer area

**Goal:** Customers see only their own information and can request bookings.

**Features covered**
- Customer endpoints for quotes, itineraries, payments and booking requests
- Booking request lifecycle (pending, confirmed, cancelled)
- Link a customer's earlier leads and quotations to their account when the phone or email matches (staff confirm the match)
- Staff booking-request endpoints

**Endpoints**

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `/me/quotes` | customer | Own quotations |
| GET | `/me/quotes/:id` | customer | One own quotation |
| GET | `/me/itineraries` | customer | Day-by-day plan for own confirmed trips |
| GET | `/me/payments` | customer | Own payment history |
| GET | `/me/payments/:id/receipt` | customer | Download own receipt PDF |
| POST | `/me/booking-requests` | customer | Create a request (trip, hotel or vehicle) |
| GET | `/me/booking-requests` | customer | List own requests |
| PATCH | `/me/booking-requests/:id/cancel` | customer | Cancel while pending |
| GET | `/admin/booking-requests` | staff | List all |
| PATCH | `/admin/booking-requests/:id` | sales, operations, super_admin | Confirm, cancel, link to quotation |

**Business rules**
- Every `/me/*` query is filtered by the logged-in user's id. Never accept a `userId` from the client.
- A customer may only cancel their own `pending` requests.
- A booking request must reference exactly one of trip, hotel or vehicle.

**Acceptance criteria**
- With two test customers, neither can read the other's data (try changing ids in URLs)
- Staff see a new booking request immediately

---

### M6 - Trip operations and finance

**Goal:** Know what each trip costs, what was received and what was earned.

**Features covered**
- Trip runs (create from scratch, a quotation or a departure)
- Expense entry with optional receipt photo
- Customer payments ledger with PDF receipts
- Per-trip summary and date-range reports; CSV export

**Endpoints**

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET/POST | `/admin/trip-runs` | operations, accounts, super_admin | List / create |
| GET/PATCH | `/admin/trip-runs/:id` | same | Read / update (status, dates) |
| GET | `/admin/trip-runs/:id/expenses` | operations, accounts, super_admin | List expenses (filters) |
| POST | `/admin/trip-runs/:id/expenses` | operations, accounts, super_admin | Add expense |
| PATCH | `/admin/expenses/:id` | author (operations) within edit window, accounts, super_admin | Edit |
| DELETE | `/admin/expenses/:id` | accounts, super_admin | Archive |
| GET | `/admin/trip-runs/:id/payments` | accounts, super_admin, sales (read) | List payments |
| POST | `/admin/trip-runs/:id/payments` | accounts, super_admin | Record a payment |
| GET | `/admin/payments/:id/receipt` | accounts, super_admin | Receipt PDF |
| GET | `/admin/trip-runs/:id/summary` | operations, accounts, super_admin | Totals: received, spent by category, profit/loss |
| GET | `/admin/reports/trip-runs?from=&to=` | accounts, super_admin | Range report |
| GET | `/admin/reports/trip-runs.csv?from=&to=` | accounts, super_admin | CSV export |

**Business rules**
- Expense: amount greater than 0; category must be active; `spent_at` defaults to now; payment method is `cash` or `transaction`.
- Payment: amount greater than 0; each gets a sequential receipt number (`RC-2026-0001`); the receipt PDF is generated from the saved record.
- Payments and expenses are never hard deleted. Corrections are edits with an audit entry, or a reversing entry.
- Profit/loss = total payments received minus total expenses. Also show the **expected** amount (quotation total) and the **balance due**.
- Operations staff can edit only their own entries and only within a short window (for example 24 hours).
- Receipt photos are uploaded straight to storage; the API stores only the URL.

**Acceptance criteria**
- Summary numbers equal the sums of the underlying rows (add a test)
- Recording a payment returns a valid receipt number and PDF
- An operations user cannot read or change payments

---

### M7 - Hardening

**Features covered**
- Audit log for sensitive actions (role changes, payments, expense edits and deletes, quotation status changes)
- Automated database backups and a documented restore test
- Unit tests for money rules; end-to-end tests for core flows
- Error tracking (Sentry free tier) and uptime check on `/health`
- Security review (section 11)
- Final API documentation and a README for deploying and restoring
- Notification module scaffold (email now, WhatsApp automation later)

**Acceptance criteria**
- Restore from a backup into a fresh database succeeds
- Core flows pass automated tests: quote request, login, quotation creation, expense add, payment record
- No critical findings in the security checklist

---

## 10. How a quotation total is calculated

This is the most important rule in the system, so here it is step by step.

**Inputs for each line**
- Hotel line: hotel, room type, number of rooms, number of nights
- Vehicle line: vehicle, number of days (and optionally number of vehicles)
- Extra line: description, quantity, unit price (entered by staff)

**Steps**
1. For every hotel or vehicle line, the server looks up the valid rate on the quotation date (a rate with no dates is always valid; a rate with dates is used only if the date falls inside the range).
2. `line_total = quantity x unit_price` where for hotels `quantity = rooms x nights`, for vehicles `quantity = vehicles x days`.
3. `subtotal = sum of all line_total`.
4. `total = subtotal - discount` (discount is a whole-rupee amount; it cannot exceed the subtotal).
5. Save every line with its own copy of the name and unit price. This is the snapshot.

**Worked example**
- Hotel: 3 rooms x 4 nights x PKR 8,000 = PKR 96,000
- Coaster: 1 vehicle x 5 days x PKR 30,000 = PKR 150,000
- Extra (guide): 1 x PKR 10,000 = PKR 10,000
- Subtotal = PKR 256,000. Discount PKR 6,000. **Total = PKR 250,000.**

**Rules**
- Staff may override a unit price on a quote line; the override applies to that quotation only.
- Money is whole rupees. If you ever add percentage rules (for example service charge), round to the nearest rupee at the line level.
- Never trust a total sent from the browser.

---

## 11. Security checklist (beginner version)

- [ ] All secrets in environment variables, never in git
- [ ] Every admin and `/me` route protected by a guard
- [ ] `ValidationPipe` with `whitelist: true` enabled globally
- [ ] Users can only access their own data on `/me/*` (filter by session user)
- [ ] Public forms: rate limit + Turnstile + honeypot
- [ ] Share tokens are long and random; revoking works
- [ ] File uploads limited by type and size; presigned URLs expire quickly
- [ ] CORS allows only your own domains
- [ ] Passwords handled only by Better Auth (never store plain text)
- [ ] Database user for the app has only the permissions it needs
- [ ] Backups run automatically and a restore has been tested
- [ ] Error messages do not leak internal details to the browser
- [ ] Customer phone numbers and emails are visible only to staff and the owner of the record

---

## 12. Environments and deployment

- **Environments:** local (your laptop), preview/staging (optional), production.
- **Database:** one Neon database per environment (free tier branching can help for staging).
- **Config:** a `.env.example` lists every variable (database URL, auth secrets, Google and Facebook client ids, storage keys, Turnstile secret, email key, frontend URL).
- **Migrations:** run `prisma migrate deploy` automatically on each deploy, never by hand on production.
- **Seeding:** run the seed script once for roles, categories and the first super admin.
- **Free-tier cautions:** some free hosts put the app to sleep when idle (first request is slow), and some free databases pause or scale to zero. For a business that takes leads, test cold-start behavior before launch.
- **Logs:** keep logs for at least 7 days; check them after each release.

---

## 13. Testing basics

You do not need to test everything. Focus on money and permissions.

- **Unit tests:** quotation calculator (the worked example above), expense and payment summary math, rate selection by date.
- **Permission tests:** each role against a few key endpoints (allowed and forbidden).
- **End-to-end tests:** quote request creates a lead; staff creates a quotation; payment creates a receipt.
- **Manual checks:** Swagger UI for every new endpoint before telling the frontend it is ready.

---

## 14. Open items to verify before building

- **Hosting for NestJS:** compare free options and their limits (for example Google Cloud Run's free allowance versus Render or Fly.io). Check cold starts and whether commercial use is allowed.
- **Database:** confirm Neon's current free limits (storage, compute, branching) and backup options on the free plan. Supabase is an alternative; free projects can pause when idle.
- **Better Auth + NestJS:** confirm the current recommended integration package and that it supports Prisma, Google and Facebook.
- **File storage:** choose Supabase Storage or Cloudflare R2 and confirm free limits.
- **PDF generation approach:** pick a library that renders on the chosen host (headless-browser approaches can be heavy on free tiers; PDFKit is lighter).
- **Email provider:** confirm Resend's free limits and sender domain requirements.
- **WhatsApp automation (later):** the WhatsApp Cloud API could push incoming messages into leads; it needs Meta business verification and a dedicated number. Leave a `source = whatsapp` value and a `notifications` module placeholder now.
- **Urdu text in PDFs:** if Urdu ever needs to appear inside PDFs, a suitable font and right-to-left support will be required. For now Urdu is only in the copyable WhatsApp text.
