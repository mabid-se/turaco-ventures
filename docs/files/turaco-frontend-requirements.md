# Turaco Ventures - Frontend Requirements

**Project:** Tourism management web app (domestic tourism, Pakistan)
**Document:** Frontend (Next.js web app) requirements, v1.0
**Date:** October 15, 2026
**Companion document:** Turaco Ventures - Backend Requirements (NestJS API)

---

## 1. Overview

Turaco Ventures sells domestic tourism: school, college and university trips, plus family, honeymoon and corporate trips. It also sells transport bookings and hotel bookings, buying from outside vendors (hotels and transporters) who do NOT use the system.

The web app has three audiences:

1. **Public visitors** browse destinations, trips, transport and hotels, and submit a quote request (guests allowed, login optional).
2. **Customers** (logged in) see their quotes, itineraries and payment history, and submit booking requests.
3. **Staff** (admin side, role-based) manage destinations, trips, transport, hotels, vendors, leads, quotations, trip expenses and customer payments.

All customer payments happen offline for now. The app only RECORDS them.

---

## 2. Decisions and assumptions

| # | Decision / assumption | Status |
|---|---|---|
| 1 | Two separate repos: `turaco-web` (this document) and `turaco-api` (NestJS). No monorepo. | Decided |
| 2 | Web app first. iOS and Android (Expo) come later and reuse the same API. | Decided |
| 3 | English only, PKR only. WhatsApp highlight text can be generated in English and Urdu. | Decided |
| 4 | Login: Email, Google, Facebook at launch. Apple sign-in comes with the mobile apps. | Decided |
| 5 | Guests can submit the quote form; login is optional. | Decided |
| 6 | Leads, quotations and bookings stay separate modules for now, but link cleanly so they can be connected later. | Decided |
| 7 | Flat vendor rates now; UI and data must not block seasonal rates later. | Decided |
| 8 | Visitors do NOT see a price after submitting the quote form; staff contact them by WhatsApp or call. | Assumption (easy to flip) |
| 9 | Trips can be tagged scheduled departure, flexible date, or both. | Decided |
| 10 | Staff roles: super admin, sales, operations, accounts. Exact permissions are in the backend doc, section 7. | Assumption |
| 11 | No mockups exist yet. AI agents will produce them from section 10 of this document. | Decided |
| 12 | Mobile-first design for the staff expense-entry screen. | Decided |
| 13 | Launch order: public website goes live first (milestone M1). | Decided |

---

## 3. Tech stack (frontend)

| Area | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | SSR/ISR for public pages (SEO), client components for admin |
| Styling | Tailwind CSS + shadcn/ui | Design tokens set once in M0 |
| Data fetching | TanStack Query | Wraps the generated OpenAPI client |
| API client | Generated from the backend's OpenAPI spec (`openapi-typescript` or Orval) | Re-generate on every API change; never hand-write types for API data |
| Forms | react-hook-form + zod | Same validation rules as the API |
| Tables | TanStack Table (shadcn data-table) | Server-side pagination and filters |
| Auth | Better Auth client | Sessions via cookies; role read from session |
| Rich text | Tiptap or a simple markdown textarea | For destination and trip descriptions (decide in M3) |
| File upload | Direct upload to storage with a presigned URL from the API | Images and receipt photos |
| Hosting | To be verified (see section 11) | Free-tier terms for commercial use must be checked |
| PWA | Web manifest + service worker (next-pwa or Serwist) | Staff install the app on their phone |

---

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

---

## 5. Project structure and conventions

```
turaco-web/
  src/
    app/
      (public)/            # landing, about, contact, destinations, trips, ...
      (auth)/              # login, register
      account/             # customer area
      admin/               # staff area (layout enforces login + role)
      q/[token]/           # public shareable quote page
    components/
      ui/                  # shadcn components
      shared/              # DataTable, PageHeader, MoneyText, StatusBadge, ImageUploader, ...
      features/            # destinations/, trips/, leads/, quotations/, expenses/, ...
    lib/
      api/                 # generated client + wrapper (adds auth, error handling)
      auth/                # Better Auth client, role helpers
      utils/               # formatPKR, formatDate, slugify
    hooks/
    styles/
  public/
```

Conventions:

- One folder per feature under `components/features/`, each with its list, form and detail components.
- All money is shown through one `<MoneyText>` / `formatPKR()` helper (format: `PKR 12,500`).
- All dates shown in Pakistan time (Asia/Karachi) via one helper. The API stores UTC.
- All forms use react-hook-form + zod; show field errors inline and a toast on success or failure.
- Every list page has loading skeletons, an empty state and an error state.
- Status values (lead, quotation, booking, trip run) use one shared `<StatusBadge>`.
- Environment variables: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, Better Auth client settings.

---

## 6. Milestone overview

| Milestone | Name | Outcome |
|---|---|---|
| M0 | Foundations | Repo, design system, API client, deployment pipeline |
| M1 | Public website and lead capture | **Go-live #1.** Public site collects quote requests |
| M2 | Authentication and admin shell | Staff can log in; leads inbox; roles; staff management |
| M3 | Content panels | Destinations, trips, hotels, transport, vendors managed in admin |
| M4 | Leads tracker and quotations | Manual leads, quotation builder, PDF, share link, WhatsApp text |
| M5 | Customer account and booking requests | Customers view quotes, itineraries, payments; submit booking requests |
| M6 | Trip operations and finance | Trip runs, expense entry (mobile-first), payments ledger, receipts, profit/loss |
| M7 | Hardening and launch polish | Performance, accessibility, error tracking, analytics, QA |

Dependencies: M1 needs backend M0-M1. Content for M1 is loaded by a seed script (see M1 note) until M3 gives staff a real admin panel.

---

## 7. Milestones in detail

### M0 - Foundations

**Goal:** Everything needed so feature work can start without setup friction.

**Features covered**
- Next.js project with TypeScript, Tailwind, shadcn/ui, ESLint, Prettier
- Brand setup: logo, color palette, fonts, favicon (inputs needed from owner, see section 10)
- Layout shells: public layout (header, footer, WhatsApp floating button), admin layout (sidebar + topbar), account layout
- Generated API client from the backend's OpenAPI spec + TanStack Query provider
- Shared components: PageHeader, DataTable, MoneyText, StatusBadge, EmptyState, ConfirmDialog, FormField wrappers
- Utilities: formatPKR, date helpers, slugify
- Environment config for local, preview and production
- CI: lint + type-check + build on every push; automatic deploy of main branch

**Acceptance criteria**
- `npm run dev` works from a clean clone with a documented `.env.example`
- A sample page fetches data from the API through the generated client
- A push to main deploys automatically

---

### M1 - Public website and lead capture (GO-LIVE #1)

**Goal:** A professional public website that turns visitors into leads.

**Features covered**
- Landing page: hero, trip categories (school, college, university, family, honeymoon, corporate), featured destinations, featured trips, how it works, testimonials placeholder, contact strip
- About page
- Contact page with a contact form and the company's phone, WhatsApp, Facebook and Instagram links
- Destinations list (search, filter by region) and destination detail page (photos, description, attractions, linked hotels, map location, travel tips, best season)
- Trips list (filter by category, scheduled vs flexible) and trip detail page (day-by-day itinerary, inclusions, exclusions, price, upcoming departures if scheduled)
- Transport page (listed vehicles) and Hotels page (listed hotels), each with a "Request a quote" button that pre-fills the quote form
- **Quote request form** (guest allowed): name, phone, email, city, destination, number of days, adults, children, trip category, optional chosen hotels/vehicles, notes
- Success page after submission ("We will contact you on WhatsApp or by phone")
- SEO: page titles, meta descriptions, Open Graph images, sitemap, robots, structured data for trips
- Spam protection on forms (honeypot field + Cloudflare Turnstile or similar)
- Responsive design, accessible forms, fast image loading (next/image)

**Routes**
`/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/request-quote/thank-you`, `/privacy`, `/terms`

**Notes**
- Until M3, destinations, trips, hotels and vehicles are loaded into the database with a seed script or database studio, by the developer. This is a known trade-off of going public first.
- Until M2, new leads are read in the database studio. Consider forwarding to a shared inbox as a temporary bridge.
- Prices on public pages are optional per item (the API sends a flag; the UI shows "From PKR X" or "Contact us").

**Acceptance criteria**
- A visitor on a phone can find a destination, open a trip and submit a quote request in under two minutes
- Submitted requests appear in the database with all fields
- Lighthouse scores: performance and SEO both 90+ on landing and trip detail pages (mobile)
- Forms reject bad input with clear messages; bots are blocked

---

### M2 - Authentication and admin shell

**Goal:** Staff can sign in and see incoming leads; customers can create accounts.

**Features covered**
- Login and register pages: Email + password, Google, Facebook (Better Auth)
- Forgot/reset password, email verification flow
- Session handling, logout, "remember me"
- Route protection: `/admin/*` requires a staff role; `/account/*` requires login; unauthorized users see a friendly 403 page
- Role-aware admin sidebar (menu items shown per role)
- Admin dashboard (v1): counts of new leads, open quotations, upcoming trip runs (numbers can be placeholders until later milestones)
- **Website leads inbox:** list of leads submitted through the public form, with status and search (read, change status, add note)
- Staff management (super admin only): invite staff by email, assign role, deactivate
- Profile page for any logged-in user (name, phone, change password)
- Optional: when a logged-in customer submits the quote form, the lead is linked to their account

**Routes**
`/login`, `/register`, `/forgot-password`, `/reset-password`, `/admin`, `/admin/leads`, `/admin/leads/[id]`, `/admin/staff`, `/account/profile`, `/403`

**Acceptance criteria**
- Each role sees only its allowed menu items
- A customer cannot open `/admin` by typing the URL
- Google and Facebook login work in production (apps configured by the owner)
- Super admin can create a staff user and that user logs in with the assigned role

---

### M3 - Content panels (destinations, trips, hotels, transport, vendors)

**Goal:** Staff manage all website content and the rate cards that quotations will use.

**Features covered**

*Destinations panel*
- List, create, edit, archive; fields: name, slug, region, short and long description, best season, travel tips, map location, cover and gallery images
- Attractions list inside a destination (name, description, image)
- Link hotels to a destination

*Trips panel*
- List with filters (category, scheduled/flexible, active)
- Trip form: title, slug, category (family, honeymoon, school, college, university, corporate), type (scheduled, flexible, both), destinations, duration, base price (PKR), description, images
- Day-by-day itinerary builder (add, reorder, delete days; title + details per day)
- Inclusions and exclusions lists
- Departures (for scheduled trips): date, seats, price override, status

*Hotels panel*
- Hotel list and form: name, destination, address, star rating, amenities, images, vendor link
- Room types per hotel with per-room-per-night rate (flat rate now; form has an optional "valid from/to" collapsed section for later seasonal rates)

*Transport panel*
- Vehicles list and form: type (car, van, coaster, bus...), capacity, vendor, images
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

---

### M4 - Leads tracker and quotations

**Goal:** Turn leads into quotations quickly and share them in three ways.

**Features covered**

*Leads tracker*
- Manual "Add lead" form (staff enter leads from calls, WhatsApp, walk-ins, Facebook, Instagram)
- Lead fields: name, phone, email, city, destination, days, adults, children, category, source, notes, assigned staff member
- Status pipeline: new, contacted, quoted, negotiating, won, lost
- Table view with filters (status, source, assignee, date) and search; optional kanban view
- Lead detail with notes timeline and activity log

*Quotation builder*
- "Create quotation" button on every lead; opens a form pre-filled from the lead
- Line items: hotels (hotel, room type, rooms, nights, rate), transport (vehicle, days, rate), extras (custom description, quantity, unit price), discount
- Rates auto-fill from M3 and can be overridden per quote
- Live total calculation as the user edits (the API recalculates and is the source of truth)
- Quote statuses: draft, sent, accepted, rejected, expired; validity date
- Auto-draft quotations created by the website form when the visitor chose services (shown with an "auto" tag for review)

*Sharing*
1. **Branded PDF** download (generated by the API; the UI shows a preview and a download button)
2. **Public link** to quote details (`/q/[token]`, read-only page, no login)
3. **WhatsApp text**: main highlights as copyable text, English and Urdu tabs, editable before copying, "Open in WhatsApp" button

**Routes**
`/admin/leads`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations`, `/admin/quotations/new?leadId=`, `/admin/quotations/[id]`, `/q/[token]`

**Acceptance criteria**
- From a new lead to a shared PDF in under five minutes
- Totals shown in the UI always equal the API's total
- Changing a hotel rate in M3 does NOT change old quotations
- The public quote page works on mobile and shows no staff-only information

---

### M5 - Customer account and booking requests

**Goal:** Logged-in customers see their own trip information and can request bookings.

**Features covered**
- Customer dashboard: upcoming trip, latest quote, quick links
- "My quotes": list and detail (same layout as the public quote page)
- "My itineraries": day-by-day plan for confirmed trips
- "My payments": payment history with downloadable PDF receipts
- Booking request flow: from a trip, hotel or vehicle page, a logged-in customer fills a short request (dates, people, notes); status shown as pending, confirmed or cancelled
- Cancel a pending request
- Notifications area (in-app list; email and WhatsApp automation comes later)

**Routes**
`/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`

**Staff side**
- `/admin/bookings`: list of booking requests, change status, link to a lead or quotation

**Acceptance criteria**
- A customer sees only their own data (verified with two test accounts)
- A booking request created by a customer appears for staff immediately
- Payment receipts open and download correctly on mobile

---

### M6 - Trip operations and finance

**Goal:** Track what each running trip costs and earns.

**Features covered**

*Trip runs (a trip actually happening)*
- Create a trip run from a quotation, a departure, or from scratch
- Fields: title, dates, destination(s), customer/group name, number of people, status (planned, ongoing, completed, cancelled)
- Overview tab: summary cards (total received, total spent, profit/loss)

*Expense tracking (mobile-first, installable PWA)*
- "Add expense" screen optimized for one hand on a phone: amount, category, payment method (cash or transaction), date/time (defaults to now), note, optional receipt photo (camera or gallery)
- Categories: accommodation, fuel, meals, toll, parking, entry tickets, activities, vehicle rent, tips, miscellaneous (custom categories allowed)
- Expense list per trip with filters and daily subtotals; edit and delete rules by role
- Quick-add chips for common entries (for example "Toll", "Fuel", "Breakfast")
- Receipt photo viewer

*Customer payments ledger (offline payments recorded by staff)*
- Record payment: amount, date, method (cash, bank transfer, mobile wallet, cheque, other), reference, note
- Advance and installments shown as a schedule with remaining balance
- **PDF receipt** generated when a payment is recorded; download and share via WhatsApp text

*Reports*
- Trip summary: income, expenses by category, profit/loss
- Simple date-range report across trips (for accounts)
- Export to CSV

**Routes**
`/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]` (tabs: overview, expenses, payments, summary), `/admin/trip-runs/[id]/expenses/new`, `/admin/reports`

**Acceptance criteria**
- Adding an expense on a mid-range phone takes under 20 seconds
- Profit/loss on the summary equals payments received minus expenses recorded
- A recorded payment immediately produces a downloadable receipt
- The PWA can be installed and opens full-screen

---

### M7 - Hardening and launch polish

**Features covered**
- Accessibility pass (keyboard navigation, labels, contrast, focus states)
- Performance pass (image sizes, caching, bundle size)
- Error tracking (Sentry free tier or similar) and basic analytics (privacy-friendly)
- 404 and 500 pages, maintenance message
- End-to-end tests for the critical flows: quote request, login, create quotation, add expense, record payment
- Cross-browser and real-device testing (Android Chrome, iOS Safari)
- Content review: legal pages, contact details, social links
- Documentation: README, deployment guide, how to regenerate the API client

**Acceptance criteria**
- All critical flows pass automated tests
- No console errors on main pages
- Lighthouse accessibility 90+ on public pages

---

## 8. Cross-cutting requirements

- **Responsive:** design mobile-first. Breakpoints follow Tailwind defaults. Admin tables become card lists on small screens.
- **Accessibility:** WCAG 2.1 AA as a target. All inputs have labels. Dialogs trap focus.
- **SEO:** only the public routes are indexable. `/admin`, `/account` and `/q/[token]` are `noindex`.
- **Error handling:** one place converts API errors to messages. 401 sends the user to login, 403 shows the 403 page.
- **Loading states:** skeletons for lists, spinners on buttons, optimistic updates only where safe.
- **Security:** no secrets in the browser; no price calculation trusted from the client; sanitize rich text before rendering.
- **Images:** upload limit (for example 5 MB), accept JPEG/PNG/WebP, resize in the browser or on the server.
- **Privacy:** customer phone numbers and emails appear only to staff and to that customer.
- **Money:** whole rupees; display with thousand separators.
- **Time:** show Pakistan time; send ISO UTC to the API.

---

## 9. Route map (summary)

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/q/[token]` |
| Auth | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| Customer | `/account`, `/account/quotes`, `/account/bookings`, `/account/payments`, `/account/profile` |
| Admin | `/admin`, `/admin/leads`, `/admin/quotations`, `/admin/destinations`, `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors`, `/admin/bookings`, `/admin/trip-runs`, `/admin/reports`, `/admin/staff` |

---

## 10. Mockup brief for AI design agents

No designs exist yet. Use this section as the prompt material.

**Brand inputs still needed from the owner:** logo file, brand colors, preferred fonts (if any), 10-20 real trip photos, company phone and WhatsApp number, office address, social links (Facebook and Instagram: turacoventures.pk).

**Tone:** friendly, trustworthy, family-oriented, adventurous. Northern Pakistan landscapes are likely the hero imagery.

**Screens to mock up, in priority order**

1. Landing page (mobile and desktop)
2. Trips list and trip detail with itinerary
3. Destination detail
4. Request-quote form (mobile first, 2-step form)
5. Login/register
6. Admin dashboard and sidebar (desktop)
7. Leads table and lead detail
8. Quotation builder (line items, live total) and quote PDF layout
9. Trip run page with expenses tab
10. Add-expense screen (phone, one-handed)
11. Customer account pages

**Prompt template for the AI agent**

> Design a [screen name] for Turaco Ventures, a domestic tourism company in Pakistan. Platform: [mobile web / desktop web]. Stack: Next.js, Tailwind CSS, shadcn/ui. Audience: [visitor / customer / staff role]. Show these elements: [list from the milestone]. Use clean cards, generous spacing, and the brand colors [add]. Include loading, empty and error states. Output production-quality React + Tailwind using shadcn/ui components.

**Design rules:** use shadcn/ui components only (no custom UI library), keep one primary action per screen, large tap targets on mobile (44px), PKR amounts right-aligned in tables.

---

## 11. Open items to verify before building

- **Hosting for the Next.js app:** confirm whether the chosen host's free plan allows commercial use (as far as I know, Vercel's free Hobby plan is non-commercial). Alternatives with free commercial tiers include Cloudflare and Netlify; verify current terms.
- **Facebook login:** requires a Meta developer app and may need app review and a privacy policy URL.
- **Google login:** requires a Google Cloud OAuth client and consent screen.
- **Apple sign-in:** requires a paid Apple Developer account; postponed to the mobile phase.
- **Image/receipt storage:** choose one (Supabase Storage, Cloudflare R2 or similar) and confirm free limits.
- **WhatsApp automation:** the WhatsApp Cloud API could auto-capture leads later; needs Meta business verification. Not in scope for the milestones above.
- **Rich text editor:** decide between Tiptap and plain markdown in M3.
