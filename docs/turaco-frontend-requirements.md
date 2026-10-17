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

| #   | Decision / assumption                                                                                          | Status                    |
| --- | -------------------------------------------------------------------------------------------------------------- | ------------------------- |
| 1   | Two separate repos: `turaco-web` (this document) and `turaco-api` (NestJS). No monorepo.                       | Decided                   |
| 2   | Web app first. iOS and Android (Expo) come later and reuse the same API.                                       | Decided                   |
| 3   | English only, PKR only. WhatsApp highlight text can be generated in English and Urdu.                          | Decided                   |
| 4   | Login: Email, Google, Facebook at launch. Apple sign-in comes with the mobile apps.                            | Decided                   |
| 5   | Guests can submit the quote form; login is optional.                                                           | Decided                   |
| 6   | Leads, quotations and bookings stay separate modules for now, but link cleanly so they can be connected later. | Decided                   |
| 7   | Flat vendor rates now; UI and data must not block seasonal rates later.                                        | Decided                   |
| 8   | Visitors do NOT see a price after submitting the quote form; staff contact them by WhatsApp or call.           | Assumption (easy to flip) |
| 9   | Trips can be tagged scheduled departure, flexible date, or both.                                               | Decided                   |
| 10  | Staff roles: super admin, sales, operations, accounts. Exact permissions are in the backend doc, section 7.    | Assumption                |
| 11  | No mockups exist yet. AI agents will produce them from section 10 of this document.                            | Decided                   |
| 12  | Mobile-first design for the staff expense-entry screen.                                                        | Decided                   |
| 13  | Launch order: public website goes live first (milestone M1).                                                   | Decided                   |

---

## 3. Tech stack (frontend)

| Area          | Choice                                                                    | Notes                                                                |
| ------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Framework     | Next.js (App Router) + TypeScript                                         | SSR/ISR for public pages (SEO), client components for admin          |
| Styling       | Tailwind CSS + shadcn/ui                                                  | Design tokens set once in M0                                         |
| Data fetching | TanStack Query                                                            | Wraps the generated OpenAPI client                                   |
| API client    | Generated from the backend's OpenAPI spec (`openapi-typescript` or Orval) | Re-generate on every API change; never hand-write types for API data |
| Forms         | react-hook-form + zod                                                     | Same validation rules as the API                                     |
| Tables        | TanStack Table (shadcn data-table)                                        | Server-side pagination and filters                                   |
| Auth          | Better Auth client                                                        | Sessions via cookies; role read from session                         |
| Rich text     | Tiptap or a simple markdown textarea                                      | For destination and trip descriptions (decide in M3)                 |
| File upload   | Direct upload to storage with a presigned URL from the API                | Images and receipt photos                                            |
| Hosting       | To be verified (see section 11)                                           | Free-tier terms for commercial use must be checked                   |
| PWA           | Web manifest + service worker (next-pwa or Serwist)                       | Staff install the app on their phone                                 |

---

## 4. Users and roles (as seen by the UI)

| Role        | Sees                                                                    | Typical user                               |
| ----------- | ----------------------------------------------------------------------- | ------------------------------------------ |
| Guest       | Public site, quote form                                                 | Anyone                                     |
| Customer    | Public site + `/account`                                                | Parent, teacher, corporate contact, family |
| Super admin | Everything, including staff management                                  | Owner                                      |
| Sales       | Leads, quotations; read-only on trips, destinations, vendors            | Sales team                                 |
| Operations  | Destinations, trips, vendors, transport, hotels, trip runs and expenses | Trip managers                              |
| Accounts    | Payments, expenses, reports; read-only elsewhere                        | Accountant                                 |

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
- Folder names should be kebab-case and components name should be pascal-case
- All money is shown through one `<MoneyText>` / `formatPKR()` helper (format: `PKR 12,500`).
- All dates shown in Pakistan time (Asia/Karachi) via one helper. The API stores UTC.
- All forms use react-hook-form + zod; show field errors inline and a toast on success or failure.
- Every list page has loading skeletons, an empty state and an error state.
- Status values (lead, quotation, booking, trip run) use one shared `<StatusBadge>`.
- Environment variables: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, Better Auth client settings.

---

## 6. Milestone overview

| Milestone | Name                                  | Outcome                                                                         |
| --------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| M0        | Foundations                           | Repo, design system, API client, deployment pipeline                            |
| M1        | Public website and lead capture       | **Go-live #1.** Public site collects quote requests                             |
| M2        | Authentication and admin shell        | Staff can log in; leads inbox; roles; staff management                          |
| M3        | Content panels                        | Destinations, trips, hotels, transport, vendors managed in admin                |
| M4        | Leads tracker and quotations          | Manual leads, quotation builder, PDF, share link, WhatsApp text                 |
| M5        | Customer account and booking requests | Customers view quotes, itineraries, payments; submit booking requests           |
| M6        | Trip operations and finance           | Trip runs, expense entry (mobile-first), payments ledger, receipts, profit/loss |
| M7        | Hardening and launch polish           | Performance, accessibility, error tracking, analytics, QA                       |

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

_Destinations panel_

- List, create, edit, archive; fields: name, slug, region, short and long description, best season, travel tips, map location, cover and gallery images
- Attractions list inside a destination (name, description, image)
- Link hotels to a destination

_Trips panel_

- List with filters (category, scheduled/flexible, active)
- Trip form: title, slug, category (family, honeymoon, school, college, university, corporate), type (scheduled, flexible, both), destinations, duration, base price (PKR), description, images
- Day-by-day itinerary builder (add, reorder, delete days; title + details per day)
- Inclusions and exclusions lists
- Departures (for scheduled trips): date, seats, price override, status

_Hotels panel_

- Hotel list and form: name, destination, address, star rating, amenities, images, vendor link
- Room types per hotel with per-room-per-night rate (flat rate now; form has an optional "valid from/to" collapsed section for later seasonal rates)

_Transport panel_

- Vehicles list and form: type (car, van, coaster, bus...), capacity, vendor, images
- Rate per day per vehicle (flat now, same optional validity dates)

_Vendors directory (internal only)_

- Vendor list and form: name, type (hotel, transporter, other), contact person, phone, city, notes
- Vendors never log in; this is just the team's address book

_Shared_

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

_Leads tracker_

- Manual "Add lead" form (staff enter leads from calls, WhatsApp, walk-ins, Facebook, Instagram)
- Lead fields: name, phone, email, city, destination, days, adults, children, category, source, notes, assigned staff member
- Status pipeline: new, contacted, quoted, negotiating, won, lost
- Table view with filters (status, source, assignee, date) and search; optional kanban view
- Lead detail with notes timeline and activity log

_Quotation builder_

- "Create quotation" button on every lead; opens a form pre-filled from the lead
- Line items: hotels (hotel, room type, rooms, nights, rate), transport (vehicle, days, rate), extras (custom description, quantity, unit price), discount
- Rates auto-fill from M3 and can be overridden per quote
- Live total calculation as the user edits (the API recalculates and is the source of truth)
- Quote statuses: draft, sent, accepted, rejected, expired; validity date
- Auto-draft quotations created by the website form when the visitor chose services (shown with an "auto" tag for review)

_Sharing_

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

_Trip runs (a trip actually happening)_

- Create a trip run from a quotation, a departure, or from scratch
- Fields: title, dates, destination(s), customer/group name, number of people, status (planned, ongoing, completed, cancelled)
- Overview tab: summary cards (total received, total spent, profit/loss)

_Expense tracking (mobile-first, installable PWA)_

- "Add expense" screen optimized for one hand on a phone: amount, category, payment method (cash or transaction), date/time (defaults to now), note, optional receipt photo (camera or gallery)
- Categories: accommodation, fuel, meals, toll, parking, entry tickets, activities, vehicle rent, tips, miscellaneous (custom categories allowed)
- Expense list per trip with filters and daily subtotals; edit and delete rules by role
- Quick-add chips for common entries (for example "Toll", "Fuel", "Breakfast")
- Receipt photo viewer

_Customer payments ledger (offline payments recorded by staff)_

- Record payment: amount, date, method (cash, bank transfer, mobile wallet, cheque, other), reference, note
- Advance and installments shown as a schedule with remaining balance
- **PDF receipt** generated when a payment is recorded; download and share via WhatsApp text

_Reports_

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

| Area     | Routes                                                                                                                                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public   | `/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/q/[token]`                                                               |
| Auth     | `/login`, `/register`, `/forgot-password`, `/reset-password`                                                                                                                                                         |
| Customer | `/account`, `/account/quotes`, `/account/bookings`, `/account/payments`, `/account/profile`                                                                                                                          |
| Admin    | `/admin`, `/admin/leads`, `/admin/quotations`, `/admin/destinations`, `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors`, `/admin/bookings`, `/admin/trip-runs`, `/admin/reports`, `/admin/staff` |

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

---

## 12. AI agent development guide (frontend repo)

This guide explains how to build this project with AI agents (GitHub Copilot agent mode in VS Code, and sometimes Google Antigravity) so that you get correct output in fewer prompts and spend fewer credits. It was checked against current documentation on October 15, 2026. Agent tools change quickly, so re-check the "Verify" notes before relying on them.

### 12.1 Why credits disappear (and what to do about it)

- Since June 1, 2026, GitHub Copilot bills by tokens (GitHub AI Credits) instead of a simple count of requests. Agent sessions read many files, run commands and retry, so they use far more tokens than a normal chat question. Antigravity also has usage limits that vary by plan.
- Tokens are spent on: (1) everything the agent reads, (2) everything it writes, (3) the whole conversation, which is re-sent on every turn. Long chats are the most expensive habit.
- So efficiency means: **short, precise context; small tasks; clear "done" checks; fresh chats; the right model for each job.**

**Money-saving rules (follow these first)**

1. **One task per chat.** Start a new chat for every slice of work. Do not continue a 60-message thread.
2. **Never attach the whole requirements document.** Attach only the milestone file you are working on (see step 2 in 12.3).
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

### 12.2 What to add to the repo (works in both Copilot and Antigravity)

| Purpose                                            | File or folder                                                                    | Copilot (VS Code)                                            | Antigravity               |
| -------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------- |
| Always-on project rules (the one file to maintain) | `AGENTS.md` in the repo root                                                      | Yes, in agent mode (verify the AGENTS.md setting is enabled) | Yes                       |
| Copilot-only short rules (optional)                | `.github/copilot-instructions.md`                                                 | Yes                                                          | No                        |
| Rules for certain files only (optional)            | `.github/instructions/*.instructions.md` with an `applyTo` pattern                | Yes                                                          | No (use `.agents/rules/`) |
| **Skills** (recipes loaded on demand)              | `.agents/skills/<skill-name>/SKILL.md`                                            | Yes                                                          | Yes                       |
| Slash-command workflows (optional)                 | `.agents/workflows/*.md` (Antigravity) or `.github/prompts/*.prompt.md` (VS Code) | Prompt files only                                            | Workflows                 |
| Progress memory                                    | `docs/PROGRESS.md`                                                                | Read by the agent when told to                               | Same                      |

Recommended minimum: **`AGENTS.md` + `.agents/skills/` + `docs/` folder.** Add the rest only if you need them. Do not duplicate the same rules in several files; the copies drift apart and the agent gets conflicting instructions.

Important: do **not** put `.agents/` in `.gitignore`; Antigravity needs to see it.

**What a skill is.** A skill is a folder with a `SKILL.md` file: a short header (name and a one-line description of when to use it) and step-by-step instructions, optionally with example files or scripts. The agent sees only the name and description until the task matches, then loads the full skill. This keeps everyday prompts small while still giving the agent your exact recipe. Skills follow an open standard (agentskills.io), so the same folder works in both tools.

**Be careful with downloaded skills.** Community skills can include scripts. Read a skill (and any script in it) before installing it, and prefer writing your own short ones from the templates in this document.

### 12.3 Step-by-step workflow

**Phase A - one-time setup (do this before the first feature)**

1. **Create the repo and scaffold with official tools.** Initialize git, create the project with its CLI, commit the empty scaffold.
2. **Split this requirements document into one file per milestone.** Put them in `docs/milestones/M0-foundations.md`, `M1-...md` and so on. Each file holds: goal, features covered, routes or endpoints, rules, acceptance criteria. Keep the full document in `docs/` for reference, but attach only the current milestone to prompts. (Ask me and I will split the documents for you.)
3. **Write `AGENTS.md`** from the template in section 12.5.
4. **Add the core skills** from section 12.6 (start with 3 or 4, not 15).
5. **Make the checks automatic.** Add scripts for lint, typecheck, test and build, plus a pre-commit hook (for example Husky + lint-staged) so errors are caught without prompts.
6. **Create `docs/PROGRESS.md`** with three headings: Done, Next, Decisions and known issues. Keep it under one page.
7. **Create the mockups and a design file** (frontend repo only; see 12.7), and commit them under `docs/design/`.
8. **Set your budget limit and default model** in the tool settings.

**Phase B - the loop for every slice of work (repeat for each feature)**

1. Open a **fresh chat** on a new branch (for example `m3-hotels-panel`).
2. **Plan prompt** (cheap): "Read AGENTS.md, docs/PROGRESS.md and docs/milestones/M3-...md. Plan the hotels panel. List the files you will create or change and any questions. Do not write code yet."
3. Answer questions, correct the plan in one message.
4. **Implement prompt**: use the template in 12.4. One vertical slice only (for example "hotels list page + create form", not "the whole panel").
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

### 12.4 Prompt template (copy and fill)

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

### 12.5 AGENTS.md (template)

Create this file in the repo root and edit the bracketed parts.

```
# AGENTS.md - turaco-web (Next.js web app)

## What this is
Public website, customer account and admin panel for Turaco Ventures
(domestic tourism, Pakistan). It talks to the NestJS API in the separate
`turaco-api` repo. Requirements: docs/milestones/. Progress: docs/PROGRESS.md.
Design: docs/design/DESIGN.md.

## Commands
- Install: `pnpm install`
- Dev server: `pnpm dev`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Unit tests: `pnpm test`   E2E tests: `pnpm test:e2e`
- Build: `pnpm build`
- Regenerate API client from openapi.json: `pnpm api:generate`
Always run lint and typecheck before saying a task is done.

## Stack
Next.js (App Router), TypeScript strict, Tailwind, shadcn/ui, TanStack Query,
TanStack Table, react-hook-form + zod, Better Auth client.
English only. PKR only.

## Rules
- Get all API data through the generated client in src/lib/api. Never
  hand-write API types or fetch URLs.
- Never calculate prices or totals in the browser to be saved. Show what the
  API returns.
- Use shadcn/ui and the design tokens. No new UI libraries. Follow DESIGN.md.
- Money: formatPKR() / <MoneyText>. Dates: the Pakistan-time helper.
- Server components by default. Add "use client" only when needed.
- Forms: react-hook-form + zod, inline errors, toast on success or failure.
- Every list page has loading, empty and error states.
- Public pages need SEO metadata. /admin, /account and /q are noindex.
- Mobile-first. The staff expense screen must work one-handed on a phone.
- Hiding a button is not security. The API enforces roles.

## Boundaries
- Do not add dependencies without asking.
- Do not edit generated files (src/lib/api/generated).
- Do not touch .env files or commit secrets.
- Do not change files outside the folders named in the task.
- If an endpoint is missing from the generated client, stop and report it.
  Do not invent it.

## Working style
- For changes touching more than one file, give a short plan first.
- Reuse components in components/shared before creating new ones.
- Finish with a 5-line summary: what changed, what you were unsure about.
```

### 12.6 Skills to add

Start with the first four in the list. Add the others when you reach the milestone that needs them. Each skill is a folder `.agents/skills/<name>/SKILL.md`.

| #   | Skill name             | Use it when                                                      | What it contains                                                                                            | Needed from |
| --- | ---------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------- |
| 1   | `api-client-sync`      | Any time the API changes or a screen needs data                  | How to regenerate the client from `openapi.json`, naming of hooks, error handling, "never hand-write types" | M0          |
| 2   | `design-handoff`       | Turning a mockup export (Stitch, v0, Figma) into real components | Map markup to shadcn/ui, move colors to tokens, remove inline styles, check against DESIGN.md               | M0          |
| 3   | `new-public-page`      | Building a public page                                           | SEO metadata, static/ISR choice, `next/image`, structured data, accessibility checklist                     | M1          |
| 4   | `money-and-dates`      | Showing prices, totals or dates                                  | `formatPKR`, Pakistan time, rounding display rules                                                          | M1          |
| 5   | `new-admin-crud-page`  | Any admin list/create/edit screen                                | DataTable with server pagination, zod form, mutation + refresh, states, role guard (example below)          | M2-M3       |
| 6   | `auth-and-roles`       | Login, route guards, role-aware menus                            | Better Auth client usage, middleware, 403 page, role helper                                                 | M2          |
| 7   | `image-upload`         | Any image or receipt upload                                      | Presigned upload flow, progress, reorder, delete, size and type limits                                      | M3          |
| 8   | `quotation-builder-ui` | Building the quotation form                                      | Line items, live preview via the `preview` endpoint, no client-side totals                                  | M4          |
| 9   | `mobile-first-form`    | Expense entry, quote request                                     | Input types, large tap targets, camera upload, retry on weak network                                        | M1, M6      |
| 10  | `pwa-setup`            | Making the app installable                                       | Manifest, service worker, install prompt                                                                    | M6          |
| 11  | `e2e-flows`            | Writing end-to-end tests                                         | Playwright patterns for the five critical flows                                                             | M7          |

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
name: new-admin-crud-page
description: Create an admin list plus create/edit screen for a resource (destinations, trips, hotels, vehicles, vendors, leads). Use when adding any CRUD screen under /admin.
---

# New admin CRUD page

## When to use
Any new resource screen under src/app/admin/<resource>.

## Steps
1. Confirm the endpoints exist in the generated client. If not, stop and report.
2. Create src/components/features/<resource>/ with: <Resource>Table.tsx,
   <Resource>Form.tsx, schema.ts (zod), hooks.ts (TanStack Query hooks).
3. List page src/app/admin/<resource>/page.tsx: shared DataTable, server-side
   pagination, search and filters kept in the URL query string.
4. Create and edit pages reuse <Resource>Form. Validate with zod and map API
   field errors onto the form fields.
5. On mutation success: toast, invalidate the list query, go back to the list.
6. Archive uses ConfirmDialog. Never hard delete.
7. Show the sidebar item only for allowed roles (src/lib/auth/roles.ts).

## Do not
- Hand-write API types or fetch calls.
- Compute totals in the browser.
- Create new base components; reuse components/shared and shadcn/ui.
- Format money or dates inline; use MoneyText and formatDate.

## Checklist before finishing
- Loading skeleton, empty state and error state exist
- Works at 375px width (table becomes cards)
- pnpm lint and pnpm typecheck pass
```

### 12.7 Extra tools that reduce iterations

**Mockups (you have none yet)**

- **Recommended: Google Stitch.** As far as I could verify in October 2026, it is free (Google account, daily generation limits), accepts text, images and sketches, and exports to Figma, HTML/CSS and React. It can also export a `DESIGN.md` file holding your design system (colors, type, spacing) that coding agents can read. Verify that it is still free when you start.
- **Alternatives:** v0 by Vercel (prompt to React with shadcn/ui components, so it matches your stack; paid from roughly $20 per month, verify), or Figma Make (part of Figma plans).
- **How to use it without wasting credits**
  1. Prepare your brand inputs (logo, colors, photos) from section 10.
  2. Generate screens in the priority order of section 10, two or three screens per session, using the prompt template there.
  3. Save the design system as `docs/design/DESIGN.md` and screenshots in `docs/design/`.
  4. Treat exported code as a **reference**, not as final code. The `design-handoff` skill maps it to your shadcn/ui components and tokens.
  5. Never ask the coding agent to invent a design. Mockups are cheaper to change than code.

**MCP servers (add few; each one adds text to every request)**

- A documentation lookup server (for example Context7) so the agent reads current Next.js, Tailwind and shadcn docs instead of guessing from memory.
- The shadcn registry MCP server, if you want the agent to add components for you (or just use the shadcn CLI yourself, which is free).
- Playwright MCP only when you are debugging a browser issue.
- Verify the current install steps for each one and remove any you do not use.

**Automatic checks (cheaper than prompts)**

- TypeScript strict mode, ESLint with the accessibility plugin (`jsx-a11y`), Prettier.
- Husky + lint-staged to run lint and typecheck on commit.
- GitHub Actions to run lint, typecheck, unit tests and build on every push.
- Playwright for the five critical flows (milestone M7).

### 12.8 Definition of done for every agent-built slice

- [ ] Lint, typecheck and tests pass
- [ ] Matches the acceptance criteria in the milestone file
- [ ] No unrelated files changed (check the diff)
- [ ] No secrets, console logs or leftover TODOs
- [ ] `docs/PROGRESS.md` updated
- [ ] Committed on a branch with a clear message
