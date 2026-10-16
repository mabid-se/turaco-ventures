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
- Section 15 explains how to build this project with AI agents efficiently (workflow, AGENTS.md, skills, credit-saving rules).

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

---

## 15. AI agent development guide (backend repo)

This guide explains how to build this project with AI agents (GitHub Copilot agent mode in VS Code, and sometimes Google Antigravity) so that you get correct output in fewer prompts and spend fewer credits. It was checked against current documentation on October 15, 2026. Agent tools change quickly, so re-check the "Verify" notes before relying on them.

### 15.1 Why credits disappear (and what to do about it)

- Since June 1, 2026, GitHub Copilot bills by tokens (GitHub AI Credits) instead of a simple count of requests. Agent sessions read many files, run commands and retry, so they use far more tokens than a normal chat question. Antigravity also has usage limits that vary by plan.
- Tokens are spent on: (1) everything the agent reads, (2) everything it writes, (3) the whole conversation, which is re-sent on every turn. Long chats are the most expensive habit.
- So efficiency means: **short, precise context; small tasks; clear "done" checks; fresh chats; the right model for each job.**

**Money-saving rules (follow these first)**

1. **One task per chat.** Start a new chat for every slice of work. Do not continue a 60-message thread.
2. **Never attach the whole requirements document.** Attach only the milestone file you are working on (see step 2 in 15.3).
3. **Keep AGENTS.md short** (under about 120 lines). It is loaded on every task. Put detailed recipes in skills, which are loaded only when needed.
4. **Put the commands in AGENTS.md** (install, dev, lint, typecheck, test, build) so the agent never wastes tokens discovering them.
5. **Use official CLIs for boilerplate** (create the project, add shadcn components, run `prisma init`, `nest g resource`). Do not pay an agent to hand-write scaffolding.
6. **Give the agent a self-check.** If `typecheck`, `lint` and tests exist, tell it to run them and fix errors before it replies. This saves the round trips where you paste errors back.
7. **Ask for a plan first on anything bigger than one file.** A plan costs little; a wrong 20-file implementation costs a lot. Review the plan, then say "implement".
8. **Send one batch instruction rather than many small replies.** Each message in agent mode starts a new charge, so write the full instruction once.
9. **Match the model to the job.** Use a lower-cost, faster model for CRUD pages, forms, tests and renames. Use a stronger model only for planning, tricky bugs and security-sensitive code. Model prices and names change, so check the current pricing page in your tool.
10. **Paste only what matters.** For a bug: the failing test name, the error message and the file path. Not the whole terminal log.
11. **Commit after every green slice.** Reverting costs nothing; re-prompting costs credits.
12. **Set a spending limit or budget** in your GitHub billing settings (verify where it is in your account) and check usage weekly during the first month.
13. **Spread work across tools.** If one tool's allowance is low, use the other for a different slice (for example mockup-to-code in one, backend tests in the other). Keep the same AGENTS.md and skills so both behave the same.

### 15.2 What to add to the repo (works in both Copilot and Antigravity)

| Purpose | File or folder | Copilot (VS Code) | Antigravity |
|---|---|---|---|
| Always-on project rules (the one file to maintain) | `AGENTS.md` in the repo root | Yes, in agent mode (verify the AGENTS.md setting is enabled) | Yes |
| Copilot-only short rules (optional) | `.github/copilot-instructions.md` | Yes | No |
| Rules for certain files only (optional) | `.github/instructions/*.instructions.md` with an `applyTo` pattern | Yes | No (use `.agents/rules/`) |
| **Skills** (recipes loaded on demand) | `.agents/skills/<skill-name>/SKILL.md` | Yes | Yes |
| Slash-command workflows (optional) | `.agents/workflows/*.md` (Antigravity) or `.github/prompts/*.prompt.md` (VS Code) | Prompt files only | Workflows |
| Progress memory | `docs/PROGRESS.md` | Read by the agent when told to | Same |

Recommended minimum: **`AGENTS.md` + `.agents/skills/` + `docs/` folder.** Add the rest only if you need them. Do not duplicate the same rules in several files; the copies drift apart and the agent gets conflicting instructions.

Important: do **not** put `.agents/` in `.gitignore`; Antigravity needs to see it.

**What a skill is.** A skill is a folder with a `SKILL.md` file: a short header (name and a one-line description of when to use it) and step-by-step instructions, optionally with example files or scripts. The agent sees only the name and description until the task matches, then loads the full skill. This keeps everyday prompts small while still giving the agent your exact recipe. Skills follow an open standard (agentskills.io), so the same folder works in both tools.

**Be careful with downloaded skills.** Community skills can include scripts. Read a skill (and any script in it) before installing it, and prefer writing your own short ones from the templates in this document.

### 15.3 Step-by-step workflow

**Phase A - one-time setup (do this before the first feature)**

1. **Create the repo and scaffold with official tools.** Initialize git, create the project with its CLI, commit the empty scaffold.
2. **Split this requirements document into one file per milestone.** Put them in `docs/milestones/M0-foundations.md`, `M1-...md` and so on. Each file holds: goal, features covered, routes or endpoints, rules, acceptance criteria. Keep the full document in `docs/` for reference, but attach only the current milestone to prompts. (Ask me and I will split the documents for you.)
3. **Write `AGENTS.md`** from the template in section 15.5.
4. **Add the core skills** from section 15.6 (start with 3 or 4, not 15).
5. **Make the checks automatic.** Add scripts for lint, typecheck, test and build, plus a pre-commit hook (for example Husky + lint-staged) so errors are caught without prompts.
6. **Create `docs/PROGRESS.md`** with three headings: Done, Next, Decisions and known issues. Keep it under one page.
7. **Create the mockups and a design file** (frontend repo only; see 15.7), and commit them under `docs/design/`.
8. **Set your budget limit and default model** in the tool settings.

**Phase B - the loop for every slice of work (repeat for each feature)**

1. Open a **fresh chat** on a new branch (for example `m3-hotels-panel`).
2. **Plan prompt** (cheap): "Read AGENTS.md, docs/PROGRESS.md and docs/milestones/M3-...md. Plan the hotels panel. List the files you will create or change and any questions. Do not write code yet."
3. Answer questions, correct the plan in one message.
4. **Implement prompt**: use the template in 15.4. One vertical slice only (for example "hotels list page + create form", not "the whole panel").
5. The agent runs lint, typecheck and tests itself and fixes failures.
6. **You review the diff** (this is the step that prevents rework later). Check against the acceptance criteria.
7. Commit. Ask the agent: "Update docs/PROGRESS.md in 5 lines." Close the chat.
8. Next slice: go back to step 1.

**Phase C - working across the two repos (contract first)**

The backend and frontend meet at the OpenAPI spec. Work in this order for every feature:

1. Backend: build the endpoint, add Swagger decorators, confirm it in `/api/docs`.
2. Backend: export the spec (`openapi.json`) and commit it.
3. Frontend: copy or fetch the spec, regenerate the typed client, commit.
4. Frontend: build the screen using the generated client only.

Never let the frontend agent guess an endpoint. If the spec is missing something, fix the backend first.

**Phase D - end of each milestone**

1. Run the full checks and the acceptance criteria from the milestone file, one by one.
2. Tag the release (`m1-done`), deploy, test on a real phone.
3. Update `docs/PROGRESS.md`; archive anything stale.
4. Retrospective (5 minutes): which prompts needed rework? Add that missing rule to AGENTS.md or a skill. This is how the setup gets better over time.

### 15.4 Prompt template (copy and fill)

```
Context: Read AGENTS.md and docs/milestones/<file>.md (section "<name>").
Task: <one slice, one sentence>.
Use: skill <skill-name>; API methods <names from the generated client / endpoints>.
Constraints: only change <folders>; no new dependencies; follow existing patterns in <example file>.
Done when: <typecheck, lint, tests> pass, and <acceptance criterion in plain words>.
Reply with: a 5-line summary of what changed and anything you were unsure about.
```

**Examples of good scope**
- Good: "Implement the hotels list page with search and pagination using skill new-admin-crud-page."
- Too big: "Build the admin panel."
- Too vague: "Make it look better."

**When the agent goes wrong**
- Do not argue in a long thread. Revert to the last commit, tighten the prompt (add the missing constraint), and start a fresh chat.
- If the same mistake happens twice, add one line to AGENTS.md or the relevant skill so it never happens again.

### 15.5 AGENTS.md (template)

Create this file in the repo root and edit the bracketed parts.

```
# AGENTS.md - turaco-api (NestJS API)

## What this is
REST API for Turaco Ventures (domestic tourism, Pakistan): content, leads,
quotations, bookings, trip expenses and offline payments. Requirements:
docs/milestones/. Progress: docs/PROGRESS.md.
The owner is a frontend developer new to backend work. In your final summary,
explain any non-obvious backend choice in one or two plain sentences, and
prefer simple, conventional solutions over clever ones.

## Commands
- Install: `pnpm install`
- Dev server: `pnpm start:dev`
- Lint: `pnpm lint`   Typecheck: `pnpm typecheck`
- Unit tests: `pnpm test`   E2E tests: `pnpm test:e2e`
- New migration: `pnpm prisma migrate dev --name <short_name>`
- Generate Prisma client: `pnpm prisma generate`
- Seed: `pnpm prisma db seed`   Browse data: `pnpm prisma studio`
- Export OpenAPI spec to openapi.json: `pnpm openapi:export`
Always run lint, typecheck and tests before saying a task is done.

## Stack
NestJS, TypeScript strict, PostgreSQL (Neon), Prisma, Better Auth,
class-validator DTOs, @nestjs/swagger, @nestjs/throttler.

## Rules
- One feature = one module folder: module, controller, service, dto/.
- Every request body uses a DTO with validation. Global ValidationPipe uses
  whitelist: true.
- Every non-public route has a guard and @Roles(...). Permissions live only in
  src/auth/permissions.ts.
- /me routes always filter by the logged-in user. Never accept a userId from
  the client.
- Money is whole PKR integers. Totals are always calculated on the server in
  src/quotations/pricing.ts. Never trust a total from the client. Quotation
  items store a snapshot of name and price.
- Dates are UTC ISO strings.
- Soft delete (deletedAt) for business data. Never hard delete payments,
  expenses or quotations.
- Use the response, error and pagination shapes from the requirements doc
  (section 8).
- Every controller method has Swagger decorators (@ApiTags, @ApiOperation,
  @ApiResponse) so the frontend client generates cleanly.
- Public endpoints: throttled, validated, never return unpublished data.
- Schema changes only through Prisma migrations. Never edit an applied
  migration.
- Business rules (pricing, summaries, permissions) need unit tests.

## Boundaries
- Never run destructive database commands (migrate reset, db push --force-reset,
  DROP, TRUNCATE) against anything except the local development database.
- Never connect to or print production credentials. Use the config module and
  .env.example; no secrets in code.
- Do not add dependencies without asking.
- Do not change files outside the module named in the task.
- If the Prisma schema must change, state the migration name and its impact
  before applying it.

## Working style
- For changes touching more than one module, give a short plan first.
- Finish with a 5-line summary: what changed, what you were unsure about,
  and which endpoints the frontend can now use.
```

### 15.6 Skills to add

Start with the first four in the list. Add the others when you reach the milestone that needs them. Each skill is a folder `.agents/skills/<name>/SKILL.md`.

| # | Skill name | Use it when | What it contains | Needed from |
|---|---|---|---|---|
| 1 | `new-nest-feature-module` | Starting any feature | The 8-step recipe from section 4.3, folder layout, DTO and guard patterns (example below) | M0 |
| 2 | `prisma-migration` | Changing the database | Safe workflow: edit schema, name the migration, review SQL, seed, never edit applied migrations, local-only destructive commands | M0 |
| 3 | `openapi-docs` | Adding or changing any endpoint | Required Swagger decorators, response DTOs, export `openapi.json`, tell the frontend to regenerate | M0 |
| 4 | `public-endpoint-hardening` | Building anything under `/public` | Throttling, Turnstile check, honeypot, published-only filtering, no price leaks | M1 |
| 5 | `rbac-permissions` | Adding a route that needs a role | `@Roles`, `permissions.ts` update, permission test for each role | M2 |
| 6 | `file-upload-presign` | Image or receipt uploads | Presigned URL flow, type and size limits, storing only the URL | M3 |
| 7 | `money-calculation` | Quotation totals, payments, summaries | Integer PKR rules, rate lookup by date, snapshot rule, unit test template with the worked example from section 10 | M4 |
| 8 | `pdf-documents` | Quote or receipt PDFs | Template structure, branding, numbering (`QT-`, `RC-`), testing the output | M4, M6 |
| 9 | `audit-logging` | Sensitive actions | What to log, how to write entries, how to test | M7 |
| 10 | `api-tests` | Writing tests | Jest and Supertest patterns, test database, auth helpers per role | M2 onward |

**Skill file format**

```
---
name: <folder-name>
description: <one sentence: what it does and WHEN to use it>
---

# <Title>

## When to use
## Steps
## Rules / Do not
## Checklist before finishing
```

Writing tips: keep each skill under about 80 lines; write steps as commands ("Create...", "Run..."); link to one example file in the repo instead of pasting code; state what NOT to do (that is where most rework comes from).

**Example skill**

```
---
name: new-nest-feature-module
description: Create a new NestJS feature module (table, DTOs, service, controller, Swagger, tests). Use when starting any feature such as destinations, hotels, leads or expenses.
---

# New NestJS feature module

## When to use
Any new resource with its own table and endpoints.

## Steps
1. Add or change the model in prisma/schema.prisma (use the prisma-migration
   skill). Include createdAt, updatedAt and deletedAt.
2. Create src/<feature>/ with: <feature>.module.ts, <feature>.controller.ts,
   <feature>.service.ts, dto/create-<feature>.dto.ts, dto/update-<feature>.dto.ts,
   dto/<feature>-response.dto.ts.
3. DTOs: validate every field with class-validator. Use Swagger decorators.
4. Service: create, findAll (pagination + filters), findOne, update, archive
   (set deletedAt). Business rules live here, not in the controller.
5. Controller: standard REST routes under /admin/<feature>. Add @Roles(...)
   from src/auth/permissions.ts and Swagger decorators on every route.
6. Register the module in app.module.ts.
7. Write unit tests for any business rule and one permission test per role.
8. Run pnpm openapi:export and tell the frontend which endpoints are ready.

## Do not
- Return Prisma models directly; map to a response DTO.
- Skip validation or guards "for now".
- Hard delete business data.
- Put business logic in controllers.

## Checklist before finishing
- Endpoint works in /api/docs for each allowed role and is blocked for others
- Archived rows are hidden from list endpoints
- pnpm lint, pnpm typecheck and pnpm test pass
- openapi.json regenerated
```

### 15.7 Extra tools that reduce iterations

**Learning backend while building (without wasting credits)**

- Keep the "explain in one or two sentences" rule in AGENTS.md. It teaches you as you go without long lectures.
- Use **Swagger UI** (`/api/docs`) to test every endpoint yourself before telling the frontend it is ready. This is free.
- Use **Prisma Studio** to look at the data. It is free and visual, like a spreadsheet of your tables.
- Re-read sections 4 and 6 of this document when something feels unclear, instead of asking the agent to explain the basics each time.

**Database safety (important for a first backend)**

- Keep three databases: local (or a Neon dev branch) for building, a test database for automated tests, and production. The agent only ever touches the first two.
- Never put the production connection string on your laptop's `.env` while an agent is running.
- If you connect a database MCP server to the agent, make it read-only and point it at the dev database. Verify the current setup steps for the server you choose.
- Take a backup (or a Neon branch) before applying any migration to production.

**MCP servers (add few; each adds text to every request)**

- A documentation lookup server (for example Context7) so the agent reads current NestJS, Prisma and Better Auth docs rather than guessing.
- Optionally a read-only database server for the dev database, as above.
- Verify current install steps for each one and remove any you do not use.

**Automatic checks (cheaper than prompts)**

- TypeScript strict mode, ESLint, Prettier.
- Husky + lint-staged to run lint and typecheck on commit.
- GitHub Actions to run lint, typecheck, unit tests and e2e tests (against a test database) on every push.
- Unit tests first for money and permissions (section 13 of this document).

### 15.8 Definition of done for every agent-built slice

- [ ] Lint, typecheck and tests pass
- [ ] Matches the acceptance criteria in the milestone file
- [ ] No unrelated files changed (check the diff)
- [ ] No secrets, console logs or leftover TODOs
- [ ] `docs/PROGRESS.md` updated
- [ ] Committed on a branch with a clear message

