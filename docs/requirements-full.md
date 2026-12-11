# Turaco Ventures - Frontend Requirements

**Project:** Tourism management web app (domestic tourism, Pakistan)
**Document:** Frontend (Next.js web app) requirements, v1.1 (adds engineering standards: npm, strict TDD, hooks, styling and layering rules, Maestro, spec-first)
**Date:** October 17th, 2026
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
| 8 | Visitors do NOT see a price after submitting the quote form; staff contact them by WhatsApp or call. Public quote requests create leads only. Quick or detailed quotations are created by team members from leads and use real `QT-YYYY-####` numbers. | Decided (owner, November 7th, 2026) |
| 9 | Trips can be tagged scheduled departure, flexible date, or both. | Decided |
| 10 | Staff roles: super admin, sales, operations, accounts. Exact permissions are in the backend doc, section 7. | Assumption |
| 11 | Mockups are static HTML files the AI coding agent creates inside this repo (`docs/design/mockups/`), following section 10; the M1 batch is approved (M0-07, M0-11). They are reference material and are never deployed. | Decided |
| 12 | Mobile-first design for the staff expense-entry screen. | Decided |
| 13 | Launch order: public website goes live first (milestone M1). | Decided |
| 14 | npm is the only package manager. | Decided |
| 15 | Strict test-driven development; every task starts from an approved spec file written from the owner's template (required sections: Goal, Non-goals, Acceptance criteria, Affected modules, API contract, Data and transaction behavior, Authorization behavior, Error behavior, Observability behavior, Test evidence; extra sections are allowed). | Decided |
| 16 | Git hooks in both repos: Husky + lint-staged + Prettier, plus ESLint, whole-project typecheck, related tests and commitlint. | Decided (additions suggested) |
| 17 | Dates display as `May 12th, 2026` in Pakistan time; time as `3:30 PM`; date ranges as `May 12th, 2026 - May 17th, 2026`. | Decided (time and range formats assumed) |
| 18 | No inline styles; no ternaries in `className` (use `aria-*` or `data-*`); no nested or multiple inline ternaries. | Decided |
| 19 | E2E tests use Maestro. Web support is verified in an M0 spike; fallback decided only if the spike fails. | Decided / verify |
| 20 | Components are 200 lines at most. Structure follows the sibling project CaseInvestigation: `src/app/_components` (layout, shared, ui), route `_components`, `src/hooks`, `src/lib/constants.ts`; no files for 2 or 3 lines of code (owner, November 1st, 2026; replaces the views, containers, hooks, logic split). | Decided |
| 21 | Customer reviews (owner, October 25th, 2026): logged-in customers post a rating and text, optionally about a trip; staff publish them before they show. Built in M5. | Decided |
| 22 | Pricing-rule rollout (owner, November 7th, 2026): use interim sell-price handling first (vendor cost hidden from non-owner users), and lock one final margin formula in API M4-02 so UI behavior is consistent everywhere. | Decided |
| 23 | Auth runs in the API (owner, November 9th, 2026): Better Auth lives in NestJS on Neon (users with roles, sessions, staff invites). The web uses the Better Auth client only; Next.js rewrites `/api/auth/*` and logged-in `/api/v1/*` to the API so the session cookie stays on the web domain, and reads the user and role from `GET /me`. Drizzle and SQLite leave the web in M2. | Decided |
| 24 | Public cards (owner, November 9th, 2026): hotel and vehicle cards carry all their photos; the destination page's hotels use the same card as `/hotels`; hotel cards carry their room types, and the room type is optional in a hotel request ("Let us choose"). | Decided |
| 25 | Mockup details get content fields (owner, November 9th, 2026): image captions (viewer label and alt text), timed itinerary stops, best-season months (best, possible, closed), travel tips as a list and an attraction order. Staff enter them in M3. | Decided |
| 26 | Operations staff read leads, quotations, booking requests and reviews, and have no access to payments (owner, November 9th, 2026). Leads changed by decision 29: operations no longer reads leads. | Decided |
| 27 | A rate is the customer price; an optional vendor cost price on each rate is seen and edited only by the super admin (owner, November 9th, 2026). | Decided |
| 28 | The in-app notifications list moves to after launch (owner, November 9th, 2026); customers see statuses on their quotes and bookings pages. | Decided |
| 29 | Admin role and lead visibility (owner, November 16th, 2026; API decision 32; spec M2-09): a new **Admin** role, a manager without the owner's powers, sees every lead and quotation and assigns leads; manages booking requests like sales and moderates reviews; reads content, vendors, trip runs, payments, expenses, reports and the audit log; has no staff management, cost prices or vendor bank accounts. Only the super admin invites or promotes an admin. Sales see and manage only the leads assigned to them and those leads' quotations, and cannot assign. Operations and accounts have no lead access. A lead added by sales is assigned to its creator; one added by an admin or the super admin starts unassigned or with the assignee they pick; a website lead starts unassigned. | Decided |
| 30 | Vendor bank accounts (owner, November 15th, 2026; API decision 33, API spec M3-01b): a vendor can have several bank accounts or mobile wallets (JazzCash, Easypaisa), each with bank or wallet name, account title, account number, optional branch and notes, in the order staff set. The super admin and accounts edit the list; operations reads it to pay on a trip; sales and admins never see it. | Decided |
| 31 | Auth emails through the Gmail API (owner, November 19th, 2026; API decision 34, API spec M2-11): the API sends verification, reset and invite emails from one Gmail account, so they reach any address without a domain. Web change: the privacy page names Gmail for account emails, and the deployment guide links the new setup guide. | Decided; API M2-11 waits for approval |
| 32 | Leads inbox and staff list filters (owner, November 26th, 2026; from the web's M2-08 round 3 review; API decision 35; API spec M2-13): every lead gets a lead number `TV YYMM.serial` (for example `TV 2611.58`); the inbox sorts by received on, name or expected dates and shows 10, 20 or 50 rows; wherever staff filter a list, each filter takes several values and includes or excludes them, in the web and in the API. | Decided; API M2-13 after API M3-05, then web M2-05 |
| 33 | Dashboard insights (owner, November 26th, 2026; API decision 36; slice M4-08 in both repos): per staff member and team numbers on `/admin` (leads handled, confirmed, success rate; month, trip, source and city breakdowns), scoped like leads (decision 29); the API counts, the web shows. | Decided; later in M4 |
| 34 | Premium, modern experience (owner, November 26th, 2026; web only): guests, customers and staff should enjoy the app; not a conventional admin look; searchable dropdowns for every select and smooth transitions that respect reduced motion. Written into DESIGN.md by web `M2-12-premium-ux-direction`, which also refreshes the earlier mockups. | Decided; web M2-12 |
| 35 | Profile and avatars (owner, November 26th, 2026; from the web's M2-08 round 4 review; API decision 37; API spec M2-14): the profile holds name, phone, an optional second phone, city, preferred contact (WhatsApp or call), an emergency contact (name and phone) and date of birth, and shows read-only the verified email, member since, last sign-in and the sign-in methods; a new password is typed twice. Wherever a person appears (menus, lists, assignees, notes), the avatar shows their photo when there is one (the Google or Facebook picture), otherwise the first letters of their first and last names. Personal stats stay on the dashboard (M4-08), not on the profile. | Decided; API M2-14, then web M2-07 |

---

## 3. Tech stack (frontend)

| Area                     | Choice                                                                                                                        | Notes                                                                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package manager          | **npm**                                                                                                                       | Commit `package-lock.json`; CI uses `npm ci`; pin Node in `.nvmrc` and `engines`; no pnpm or yarn files                                                                                           |
| Framework                | Next.js (App Router) + TypeScript (strict)                                                                                    | SSR/ISR for public pages (SEO), client components for admin                                                                                                                                       |
| Styling                  | Tailwind CSS + shadcn/ui                                                                                                      | Design tokens set once in M0; no inline styles (section 13.5)                                                                                                                                     |
| Class helpers            | `cn()` (clsx + tailwind-merge), `cva` for variants                                                                            | Variants are lookups, never ternaries in `className`                                                                                                                                              |
| Data fetching            | TanStack Query                                                                                                                | Wraps the generated OpenAPI client; used from hooks in `src/hooks`, which components may call directly                                                                                                                                 |
| API client               | `openapi-typescript` (types) + `openapi-fetch` (typed fetch), generated from a committed copy of the backend's `openapi.json` | `npm run generate:type` copies the file from the sibling API repo and builds the types plus zod schemas in `src/types/schemas.ts` (`openapi-zod-client`); `generate:local` reads the running local API. Never hand-write types for API data|
| Forms                    | react-hook-form + zod                                                                                                         | Same validation rules as the API                                                                                                                                                                  |
| Tables                   | TanStack Table (shadcn data-table)                                                                                            | Server-side pagination and filters                                                                                                                                                                |
| Auth                     | Better Auth client (the server runs in the API; decision 23)                                                                                                            | Session cookie set by the API through the Next.js rewrite of `/api/auth/*`; user and role from `GET /me`; no auth database in the web after M2                                                                                                                                                      |
| Dates                    | date-fns (v4) + `@date-fns/tz`                                                                                                | Single `formatDate` helper; output like `May 12th, 2026` (section 13.4)                                                                                                                           |
| Unit and component tests | Vitest + React Testing Library + user-event                                                                                   | Strict TDD (section 13.2). Needs `@types/node@22` or newer (see `docs/SETUP-M0.md`)                                                                                                               |
| API mocking in tests     | MSW                                                                                                                           | The only thing mocked in tests besides time                                                                                                                                                       |
| E2E tests                | **Maestro** (YAML flows)                                                                                                      | Web support is **beta**, Chromium only, fixed viewport and `en-US` locale (so no 375 px phone-width check in Maestro; use a manual or Playwright screenshot for that). Spike in M0 (section 13.8) |
| Lint and format          | ESLint (+ jsx-a11y, testing-library, custom rules) + Prettier (+ `prettier-plugin-tailwindcss`)                               | Rules in section 13                                                                                                                                                                               |
| Git hooks                | Husky + lint-staged (+ commitlint)                                                                                            | Section 13.3                                                                                                                                                                                      |
| Rich text                | Tiptap or a simple markdown textarea                                                                                          | For destination and trip descriptions (decide in M3)                                                                                                                                              |
| File upload              | Direct upload to storage with a presigned URL from the API                                                                    | Images and receipt photos                                                                                                                                                                         |
| Hosting                  | Vercel (free plan now, paid when the business earns); API on Render                                                           | Deploys from GitHub; see `docs/reference/deployment.md`                                                                                                                                           |
| PWA                      | Web manifest + a small hand-written service worker, no package (web M6-07 Q1 A)                                               | Staff install the app on their phone                                                                                                                                                              |

---

## 4. Users and roles (as seen by the UI)

| Role | Sees | Typical user |
|---|---|---|
| Guest | Public site, quote form | Anyone |
| Customer | Public site + `/account` | Parent, teacher, corporate contact, family |
| Super admin | Everything, including staff management | Owner |
| Admin | Every lead (assigns leads to staff) and every quotation; booking requests like sales; review moderation; read-only on content, vendors, trip runs, payments, expenses, reports and the audit log; no staff management, cost prices or vendor bank accounts (decisions 29 and 30) | Office manager |
| Sales | Only the leads assigned to them and those leads' quotations (cannot assign; a lead they add is assigned to them); read-only on trips, destinations, vendors, without vendor bank accounts (decisions 29 and 30); read-only on trip runs, and on the payments of runs made from their own leads' quotations, with no expenses, trip summary or reports (API M6-01, M6-03, M6-05; web M6-08 Q6 A) | Sales team |
| Operations | Destinations, trips, vendors, transport, hotels, trip runs and expenses (expenses and the trip summary only on runs assigned to them, API M6-02 and M6-01b); read-only on quotations, booking requests, reviews and vendor bank accounts (decision 30); no leads (decision 29); no payments (decision 26) | Trip managers |
| Accounts | Payments, expenses, reports, vendor bank accounts (decision 30); read-only on content, quotations, booking requests and trip runs; no leads (decision 29); no reviews | Accountant |

The UI hides what a role cannot use, but the API is the real gatekeeper. Never rely on hiding buttons for security.

Only the super admin invites staff or changes a role, including making someone an admin; staff accounts come only from invites.

---

## 5. Project structure and conventions

```
turaco-web/
  src/
    app/                          # routes only; each page is thin (see UI/logic split)
      (public)/                   # landing, about, contact, destinations, trips, ...
      (auth)/                     # login, register
      account/                    # customer area
      admin/                      # staff area (layout enforces login + role)
      q/[token]/                  # public shareable quote page
      admin/hotels/               # example route
        page.tsx
        _components/              # components only this route uses
          HotelsList.tsx          # may call hooks directly
          HotelsList.test.tsx
      _components/
        layout/                   # SiteHeader/, SiteFooter, WhatsAppButton, later the admin sidebar
        shared/                   # presentational: PageHeader, DataTable/, MoneyText, form/ ...
        ui/                       # shadcn primitives (exempt from line limit)
    hooks/                        # use-api-status.ts, use-scrolled.ts, use-hotels.ts ...
    lib/
      api/                        # wrapper + generated/ client (never edit generated/)
      auth/                       # Better Auth client, role helpers
      format/                     # formatDate, formatPKR, ... (pure, fully tested)
      constants.ts                # app name, contact details, page links, nav lists
      utils.ts                    # cn() and small helpers
    test/                         # test setup, MSW handlers, factories
    styles/
  .maestro/                       # Maestro flows: 01_home/, 02_.../, utils/, env/, config.yaml
  public/
docs/
  milestones/                     # one file per milestone (M0..M7)
  specs/                          # one spec per task (section 14), plus _TEMPLATE.spec.md
  design/                         # DESIGN.md + HTML mockups (reference only, never deployed)
  STANDARDS.md                    # copy of section 13 of this document
  PROGRESS.md
AGENTS.md
.claude/skills/                   # agent skills (auto-loaded by Claude Code)
.husky/                           # git hooks
```

Conventions (details and lint rules in section 13):

- **Spec first, test first.** No task starts without an approved spec; no production code is written without a failing test.
- **Structure follows the sibling project (CaseInvestigation).** Components in `src/app/_components` (layout, shared, ui) or a route-local `_components` folder, hooks in `src/hooks`, constants in `src/lib/constants.ts`. Shared components only render props; layout and route components may call hooks. No files for 2 or 3 lines of code.
- **Components are at most 200 lines.** Split by responsibility.
- **No inline styles.** No ternaries inside `className`; use `aria-*` or `data-*` attributes with Tailwind variants. Avoid multiple or nested inline ternaries.
- All money is shown through one `<MoneyText>` / `formatPKR()` helper (format: `PKR 12,500`).
- All dates are shown through one `formatDate()` helper in Pakistan time (Asia/Karachi), in the form `May 12th, 2026`. The API stores UTC.
- All forms use react-hook-form + zod; show field errors inline and a toast on success or failure.
- Every list page has loading skeletons, an empty state and an error state.
- Status values (lead, quotation, booking, trip run) use one shared `<StatusBadge>`.
- Environment variables: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public; the secret stays in the API), Better Auth client settings. The full list with comments is `.env.example`.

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

### Which repo first (build order across `turaco-api` and `turaco-web`)

**Rule: the API leads, the web follows, one slice at a time.** For every feature, the API slice is specified, built with tests and exported to `openapi.json` first. Only then does the web slice start, using the generated client. Work in vertical slices (for example "destinations API", then "destinations admin page", then the next resource), not "all the API of the milestone, then all the web of the milestone". A contract mistake then shows up after one small slice, not after eight.

| Milestone | First                                                          | Then                                             | Notes                                                                                                                                                        |
| --------- | -------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| M0        | Both, mostly in parallel                                       | Web API-client slice waits                       | Web format helpers, design system and mockups need no API. The web `M0-03` (API client) waits for API `M0-05` (OpenAPI export) and `M0-06` (health endpoint) |
| M1        | API: public endpoints and lead form                            | Web: public pages and quote form                 | Web mockups for M1 are done in M0, so web UI work can start with static data only if the owner wants a preview; real wiring waits for the API                |
| M2        | API: Better Auth, roles, staff, leads inbox endpoints          | Web: login, guards, admin shell, leads inbox     | Auth is the riskiest cross-repo piece; test it end to end before anything else                                                                               |
| M3        | API: one resource at a time                                    | Web: that resource's admin page                  | Loop per resource: destinations, trips, hotels, vehicles, vendors and rates                                                                                  |
| M4        | API: pricing logic, quotations, PDF, share link, WhatsApp text | Web: quotation builder, share page               | The pricing worked example is the first API test; the web only displays what the preview endpoint returns                                                    |
| M5        | API: `/me` endpoints and booking requests                      | Web: customer account                            | Ownership tests on the API come first                                                                                                                        |
| M6        | API: trip runs, expenses, payments, receipts, reports          | Web: mobile-first expense entry, ledger, reports |                                                                                                                                                              |
| M7        | Both, in parallel                                              |                                                  | Performance, accessibility, error tracking, QA; security checks on the API                                                                                   |

**Exceptions where the web may go first:** HTML mockups and the design system (they are reference files, not code), pure UI components that need no data (shared components, layouts), and static content pages.

**Hand-over between the repos (3 commands):**

1. API repo: `npm run openapi:export`, commit `openapi.json`.
2. Web repo: `npm run generate:type` (copies `../turaco-ventures-api/openapi.json` to `openapi/openapi.json`, then writes `src/lib/api/generated/schema.d.ts`). To try API changes before they are exported and committed, `npm run generate:local` reads the running local API (`http://localhost:4000/api/docs-json`); run `generate:type` again before committing.
3. Web repo: commit both files with the feature.

The web repo keeps its own committed copy of `openapi.json`, so it builds without the API repo and agents never need access to the other repo. Specs record the link: the web spec lists the API spec under "Related spec" and "API contract".

## 7. Milestones in detail

### M0 - Foundations

**Goal:** Everything needed so feature work can start without setup friction.

**Features covered**

- Next.js project with TypeScript (strict), Tailwind, shadcn/ui, set up with **npm** (`package-lock.json`, `.nvmrc`, `engines`)
- Quality tooling: ESLint with the custom rules from section 13.5 to 13.7, Prettier (+ Tailwind plugin), Vitest, React Testing Library, MSW, Husky, lint-staged, commitlint (section 13.3)
- `docs/STANDARDS.md`, `docs/specs/_TEMPLATE.spec.md`, `AGENTS.md` and the first four skills (section 12)
- Brand setup: logo, color palette, fonts, favicon (inputs needed from owner, see section 10)
- Design system and mockups: `docs/design/DESIGN.md`, `mockup.css`, and approved HTML mockups for the M1 screens (section 10)
- Layout shells: public layout (header, footer, WhatsApp floating button), admin layout (sidebar + topbar), account layout
- Generated API client from the backend's OpenAPI spec + TanStack Query provider
- Shared components: PageHeader, DataTable, MoneyText, StatusBadge, EmptyState, ConfirmDialog, FormField wrappers
- Utilities with tests written first: `formatPKR`, `formatDate` and `formatCalendarDate` (`May 12th, 2026`), slugify
- Environment config for local, preview and production
- Maestro spike: one end-to-end flow running locally and in CI (section 13.8)
- CI: `npm ci`, lint, format check, type-check, tests, build on pull requests and `main` (docs-only changes skip CI, spec M2-16); automatic deploy of main branch

**Acceptance criteria**

- `npm run dev` works from a clean clone with a documented `.env.example`
- A deliberately bad commit (inline `style`, ternary in `className`, 250-line component, failing test) is blocked by the hooks or lint
- `formatDate` tests pass, including ordinal suffixes and the midnight time-zone case
- One Maestro flow passes in CI (or a documented fallback decision exists)
- A sample page fetches data from the API through the generated client
- A push to main deploys automatically
- DESIGN.md and the M1 mockups are reviewed and approved by the owner before M1 UI work starts

---

### M1 - Public website and lead capture (GO-LIVE #1)

**Goal:** A professional public website that turns visitors into leads.

**Features covered**
- Landing page (mockup approved in M0-07): hero with a destination photo slideshow (pause button, no autoplay with reduced motion), "Who we travel with" tiles for the seven trip categories (see Notes), featured trips, featured destinations, transport and hotels, how it works, testimonials placeholder, contact strip. Featured trips and destinations are the ones staff mark as featured
- About page
- Contact page with a contact form (name, phone, preferred contact WhatsApp or call, email, city, message) and the company's phone, WhatsApp, Facebook and Instagram links
- Destinations list (search, filter by region) and destination detail page (photos with captions, description, attractions in the order staff set, linked hotels with the shared hotel card, trips to this destination, map location, travel tips as a list, best season with a 12-month strip of best, possible and closed months; owner, November 9th, 2026)
- Trips list (filter by category, fixed or flexible dates; a trip of type `both` shows under both; fixed departures first, by next date) and trip detail page (photos with captions, start city, schedule such as "Every Thursday", highlights, day-by-day itinerary timeline with timed stops, meals, night stop and travel time, inclusions, exclusions, price, upcoming departures if scheduled)
- Transport page (listed vehicles) and Hotels page (listed hotels). Every hotel and vehicle card shows a photo carousel (previous and next, dots and a counter such as "2 / 4", swipe on phones, no autoplay) and a "View photos" button that opens a full-screen gallery of that item's photos with their captions; the same hotel card and vehicle card are used on every page that lists them (for example the destination page's hotels; owner, October 25th, 2026). Every hotel and vehicle has a "Get a quote" button that opens a quote-request dialog (a bottom sheet on phones): the item summary, then for hotels the room type (optional, "Let us choose" by default; the hotel card carries its room types), rooms and check-in and check-out dates, for vehicles the number of vehicles, pickup city, start date and days, then adults, children, name, phone, preferred contact and notes. It sends a hotel or transport quote request to the same endpoint as the quote form
- **Quote request form** (guest allowed): what the visitor needs (trip, hotel or transport, preset from the page they came from), name, phone (Pakistani or international, because Meta ads will also target overseas Pakistanis and foreign visitors; "Other countries" opens a country code input), preferred contact (WhatsApp or call), email, city, destination or chosen trip, travel dates (optional for trips: "not decided yet"; check-in and check-out for hotels), number of days, adults, children, trip category, starting city (trip) or pickup city (transport), optional chosen hotels/vehicles, notes
- Thank-you message on the same page after submission (no separate thank-you page; owner, October 25th, 2026): the form is replaced by "Thank you, we have your request" with focus on the heading, "We will contact you on WhatsApp or by phone", a summary of what was sent, no price, a WhatsApp action, "Send another request" (clears the form) and "Browse trips". If no hotels and no vehicles were selected, show the API's plain note (`addOnNote`) that these are optional add-ons. The analytics event `quote_request_sent` fires at that moment
- Duplicate requests (owner, October 25th, 2026): when the API answers 409 (the same phone already has an open request for the same trip or destination, hotel or vehicle on the same start date), the form and the quote-request dialogs show "We already have this request" with WhatsApp and "Change details"; nothing new is saved. Each form fill sends one `submission_key`, so a retry after a dropped connection never creates a second request
- Too many requests: when the API answers 429 (more than five forms an hour from one connection), the form keeps the visitor's details and asks them to try again later or send the request on WhatsApp
- SEO: page titles, meta descriptions, Open Graph images, sitemap, robots, structured data for trips
- Spam protection on forms (honeypot field + Cloudflare Turnstile or similar)
- Responsive design, accessible forms, fast image loading (next/image)

**Routes**
`/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/privacy`, `/terms`

**Notes**
- Until M3, destinations, trips, hotels and vehicles are loaded into the database with a seed script or database studio, by the developer. This is a known trade-off of going public first.
- Until M2, new leads are read in the database studio. Consider forwarding to a shared inbox as a temporary bridge.
- Prices on public pages are optional per item (the API sends a flag for trips, hotels and vehicles; the UI shows "From PKR X" or "Price on request").
- Filters and links use the API's enum values (for example `?category=friends_and_solo`, `visitors_from_abroad`, vehicle type `van`, region `gilgit_baltistan`). The mockups use shorter sample values (`friends`, `abroad`, `hiace`, `gb`); the app follows the API and needs no mapping, because the mockup values were never live (November 9th, 2026).
- The landing page testimonials stay sample reviews (marked as such) until customer reviews arrive in M5.
- Contact numbers (owner, November 9th, 2026): +92 305 3554532 takes WhatsApp only (no calls); it stays the main WhatsApp number (floating button, menus, "Chat on WhatsApp"). +92 330 5978097 takes both calls and WhatsApp and is the number for calls. A `tel:` link never uses +92 305 3554532.
- Trip categories (owner, October 24th, 2026): students (school, college and university), families, honeymoon, friends and solo, corporate teams, visitors from abroad (overseas Pakistanis and international guests), custom trip. They replace the earlier six (school, college, university, family, honeymoon, corporate) in the landing tiles, the trips filter, the quote form and the M3 trip form. A listed trip can fit more than one category (the weekly Naran departure suits friends, families and visitors from abroad). Decided October 25th, 2026: a trip has a list of categories and a lead has one; "custom trip" is for leads only. The API docs were aligned the same day, together with travel dates, the three quote types (trip, hotel, transport; quick and detailed) and 4x4 vehicles.
- Departure prefill (API decision, November 8th, 2026): links carry the trip slug and the departure date (`?trip=naran-kaghan-babusar&departure=2026-10-29`). The quote form reads the trip, resolves the date to the matching departure and sends `tripId` and `departureId`; without a match it sends `travelStartDate` and shows a short hint.
- Mockup details settled on November 9th, 2026 (spec `M0-16`): chip counts on the list filters ("Students 3") are counted on the web from the list, which is small in M1; a destination card's "Every Thursday" badge comes from its trips; the "Group trip / Private trip" label, the map's district line and departure notes ("Last of 2026") are dropped. Date-only values from the API (`2026-05-12`) are shown with `formatCalendarDate`. Descriptions are plain text until M3 decides the rich text format; blank lines separate paragraphs.
- API `M1-08-public-listing-and-quote-parity` must be built before `M1-03` to `M1-06`: hotel and vehicle `images[]`, destination hotels with the full card, room types, image captions, timed itinerary stops, season months, travel tips as a list, ordered attractions, the `both` type filter and the next-departure sort.

**Acceptance criteria**
- A visitor on a phone can find a destination, open a trip and submit a quote request in under two minutes
- Submitted requests appear in the database with all fields
- Sending the same request again (same phone, item and start date) shows "We already have this request" and creates no second lead
- Lighthouse scores: performance and SEO both 90+ on landing and trip detail pages (mobile)
- Forms reject bad input with clear messages; bots are blocked

---

### M2 - Authentication and admin shell

**Goal:** Staff can sign in and see incoming leads; customers can create accounts.

**Features covered**
- Login and register pages: Email + password, Google, Facebook (Better Auth). Register asks for name, email and password only; the phone is added on the profile page (M2-08 Q3)
- Forgot/reset password, email verification flow: `/verify-email` shows "Your email is verified" and goes on to sign in by itself after a 5 second countdown, with "Sign in now" and "Stay on this page"; an expired link offers "Send a new link" (M2-08 Q5, owner, November 17th, 2026)
- Session handling, logout, "remember me" ("Keep me signed in", ticked by default; Q4). After sign-in: the `next` page if there is one, otherwise staff go to `/admin` and customers to the home page (Q6)
- Public header (owner, November 17th, 2026; built in M2-01): a "Sign in" link, and once signed in an account menu with Profile, "Admin" for staff and Sign out (Q2)
- Route protection: `/admin/*` requires a staff role; `/account/*` requires login; unauthorized users see a friendly 403 page (one design: in the admin layout for staff, in the sign-in layout for customers; Q9)
- Role-aware admin sidebar (menu items shown per role: super admin, admin, sales, operations, accounts; decision 29). Only built items show, never greyed-out items (Q7)
- Auth runs in the API (owner, November 9th, 2026; decision 23): the web uses the Better Auth client only. Next.js rewrites `/api/auth/*` and logged-in `/api/v1/*` calls to the API so the session cookie stays on the web's own domain; `middleware.ts` checks that the cookie exists, layouts read the user and role from `GET /me` (the CaseInvestigation pattern), and Drizzle/SQLite leave the web
- Admin dashboard (v1): the "New leads" count from `GET /admin/dashboard` (for sales, only their own leads) and a "Newest leads" list of five (from the leads endpoint) with "View all leads". "Open quotations" and "Upcoming trip runs" stay hidden until M4 and M6 make them real, never cards showing 0 (M2-08 Q8). Per staff member and team insights (success rate; month, trip, source and city breakdowns) come later in M4 (`M4-08-dashboard-insights`, owner, November 26th, 2026)
- **Website leads inbox:** list of leads submitted through the public form, with filters and search, opening on the open statuses (New, In discussion, Quoted, Postponed). Filters (owner, November 26th, 2026): status, assignee, source and request type each take several values, and each filter either includes or excludes them (for example "Source is not Facebook"); the list sorts by received on, name or expected dates and shows 10, 20 or 50 leads a page; every lead has a lead number "TV YYMM.serial" (for example "TV 2611.58") shown with its name; lead detail with contact, request, status, assignee and notes (read, change status and assignee, add note; one search over the notes matches their text and who added them, owner, November 26th, 2026). The nine statuses: New, In discussion, Quoted, Postponed, Confirmed, No response, Not interested, Cancelled, Invalid. Status and assignee are saved only with "Save", in one request with only the changed fields (Q13). A lead past New needs an assignee (API M2-08), so admins and the super admin get "Me" preselected when they move an unassigned lead past New. Sales see only the leads assigned to them; the super admin and admins see every lead and assign it; operations and accounts have no lead access (decision 29)
- Staff management (super admin only): invite staff by email (the invited person sets a password on `/accept-invite`); the invite link is shown once after sending, with "Copy link" and "Share on WhatsApp" (Q15); cancel an invite; change the role (including admin; only the super admin invites or promotes an admin); deactivate and reactivate. Nobody changes their own role or deactivates themselves, and there must always be one active super admin (both answer 409)
- Profile page for any logged-in user at `/account/profile`, in the public site layout, with "Back to admin" for staff (Q14). Editable (owner, November 26th, 2026): name, phone, an optional second phone, city, preferred contact (WhatsApp or call), an emergency contact (name and phone) and date of birth. Read-only: the verified email, member since, last sign-in and the sign-in methods (email and password, Google, Facebook). Change password asks for the new password twice. Stats are not shown here; they are on the dashboard (M4-08)
- Linking a signed-in customer's quote request to their account moved to M5 (owner, November 17th, 2026)

**Routes**
`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/accept-invite`, `/admin`, `/admin/leads`, `/admin/leads/[id]`, `/admin/staff`, `/account/profile`, `/403`

**Acceptance criteria**
- Each role sees only its allowed menu items
- A sales user cannot open a lead assigned to someone else, and only the super admin and admins can assign a lead
- A customer cannot open `/admin` by typing the URL
- Google and Facebook login work in production (apps configured by the owner)
- Super admin can create a staff user and that user logs in with the assigned role

---

### M3 - Content panels (destinations, trips, hotels, transport, vendors)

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

---

### M4 - Leads tracker and quotations

**Goal:** Turn leads into quotations quickly and share them in three ways.

**Features covered**

_Leads tracker_
- Manual "Add lead" form (staff enter leads from calls, WhatsApp, walk-ins, Facebook, Instagram); the phone is required. A lead added by sales is assigned to them; one added by an admin or the super admin starts unassigned or with the assignee they pick (decision 29)
- Quotations follow their lead: sales see and manage only the quotations of leads assigned to them; the super admin and admins see all (decision 29)
- Lead fields: request type (trip, hotel, transport, general), name, phone, preferred contact, email, city, destination or trip (and departure), start or pickup city, travel dates, days, adults, children, category, chosen hotels and vehicles, source, notes, assigned staff member (picked from `GET /admin/staff/options`)
- Statuses: the nine lead statuses from M2 (New, In discussion, Quoted, Postponed, Confirmed, No response, Not interested, Cancelled, Invalid; API M2-04), not a separate pipeline (aligned November 26th, 2026)
- The M2-05 leads inbox carries on (lead number, sorting, page size, filters that take several values and include or exclude them, search); M4 adds the "Add lead" form and an optional kanban view
- Lead detail with notes timeline and activity log

_Quotation builder_
- "Create quotation" button on every lead; opens a form pre-filled from the lead
- Quotation type: trip, hotel, transport or custom. Line items: trip (trip, departure, travellers, price), hotels (hotel, room type, rooms, nights, rate), transport (vehicle, days, rate), extras (custom description, quantity, unit price), discount
- Rates auto-fill from M3 and can be overridden per quote
- Live total calculation as the user edits (the API recalculates and is the source of truth)
- "Duplicate" on a quotation (`POST /admin/quotations/:id/duplicate`): a detailed quote can start as a copy of the quick one, and a sent quote is changed through a new copy
- Quote statuses: draft, sent, accepted, rejected, expired; validity date
- Quick quotes are created by staff from leads (website, WhatsApp, call, walk-in, Facebook, Instagram), shown with a "quick" tag for review; staff send one as it is or build a detailed quote from it
- Every saved quotation shows its real number (`QT-YYYY-####`)
- Vendor cost prices are never shown to public visitors or normal staff screens (owner-only)
- Rollout plan: show customer-facing sell prices first; after API M4-02 locks the final margin formula, use that one rule across builder, preview and displays

_Sharing_
1. **Branded PDF** download (generated by the API; the UI shows a preview and a download button)
2. **Public link** to quote details (`/q/[token]`, read-only page, no login)
3. **WhatsApp text**: main highlights as copyable text, English and Urdu tabs, editable before copying, "Open in WhatsApp" button

_Dashboard insights (owner, November 26th, 2026; slice `M4-08-dashboard-insights`, after the quotation slices)_
- `/admin` gains interactive widgets: a period picker (this month, last 3 months, this year, custom), charts with hover details, and a click on a bar or a number opens the leads list filtered to it
- Per staff member: customers dealt with (leads handled in the period), confirmed leads and the success rate; quotations sent and accepted once M4 builds them
- Breakdowns: month by month, by trip, by lead origin (source) and by the customer's city
- Highlights: short lines such as the best month, the top trip, the top source and the person with the most confirmed leads
- Who sees what (decision 29): sales see only their own numbers; the super admin and admins see every person and the team total; operations and accounts see none of the lead insights
- Every number comes from an API insights endpoint (API M4 counterpart slice); the web never counts from lists
- For the spec: how the success rate is counted (confirmed leads out of all leads handled, or out of finished leads), which date puts a lead in a month (received or confirmed), and whether revenue joins once M6 payments exist

**Routes**
`/admin/leads`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations`, `/admin/quotations/new?leadId=`, `/admin/quotations/[id]`, `/q/[token]`

**Acceptance criteria**
- From a new lead to a shared PDF in under five minutes
- Totals shown in the UI always equal the API's total
- Changing a hotel rate in M3 does NOT change old quotations
- The public quote page works on mobile and shows no staff-only information
- A sales person sees only their own dashboard insights; an admin sees every staff member and the team total
- Every number on the dashboard insights equals the API's figure

---

### M5 - Customer account and booking requests

**Goal:** Logged-in customers see their own trip information, can request bookings and can review their trips.

**Features covered**
- Customer dashboard: upcoming trip, latest quote, quick links
- "My quotes": list and detail (same layout as the public quote page)
- "My itineraries": day-by-day plan for confirmed trips
- "My payments": payment history with downloadable PDF receipts
- Booking request flow: from a trip, hotel or vehicle page, a logged-in customer fills a short request (travel dates, people, notes; the same dialog as the M1 quote-request dialog, sent as a booking request); status shown as pending, confirmed or cancelled
- Cancel a pending request
- Reviews: a logged-in customer writes a review (star rating 1 to 5, text, optional trip from the published list) from their account or a trip page; "My reviews" shows pending, published or rejected (with the reason); published reviews appear on the trip page (with the average rating) and in the landing page testimonials, replacing the sample reviews; reviews from a completed trip get a "Travelled with us" badge
- In-app notifications moved to after launch (owner, November 9th, 2026; decision 28); customers see the status on their quotes and bookings pages
- A quote request sent while signed in is linked to the customer's account, so it shows in "My quotes" (moved from M2, owner, November 17th, 2026). Needs an API change first: `POST /public/quote-requests` does not read the session yet, and the API's `M5-06-link-earlier-leads-to-account` covers only staff-confirmed links of earlier leads

**Routes**
`/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/itineraries`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`, `/account/reviews`

**Staff side**
- `/admin/bookings`: list of booking requests, change status, link to a lead or quotation
- `/admin/leads/[id]`: confirm or reject a suggested match between a new customer account and earlier leads with the same phone or email (the API suggests, staff confirm)
- `/admin/reviews`: review moderation (publish, reject with a reason, feature on the landing page) by the super admin, admins and sales

**Acceptance criteria**
- A customer sees only their own data (verified with two test accounts)
- A booking request created by a customer appears for staff immediately
- Payment receipts open and download correctly on mobile
- A review appears on the site only after staff publish it
**Open questions (reviews)**

- Can guests post reviews, or only logged-in customers? Assumed: customers only.
- Can any customer review, or only those with a completed trip? Assumed: any customer, with a badge for travellers.
- Photos with reviews, and public staff replies? Assumed: later.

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
- Expense list per trip with filters and daily subtotals; edit and delete rules by role (admins read only)
- Quick-add chips for common entries (for example "Toll", "Fuel", "Breakfast")
- Receipt photo viewer

_Customer payments ledger (offline payments recorded by staff)_
- Record payment: amount, date, method (cash, bank transfer, mobile wallet, cheque, other), reference, note
- Advance and installments shown as the list of payments with a running balance against the expected amount (the quotation total) and the balance due; there is no plan of future due dates
- **PDF receipt** generated when a payment is recorded; download and share via WhatsApp text

_Reports_
- Trip summary: income, expenses by category, profit/loss
- Simple date-range report across trips (for accounts; the super admin and admins read it too)
- Export to CSV

**Routes**
`/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]` (tabs: overview, expenses, payments; the overview holds the trip summary, M6-08 Q1 B), `/admin/trip-runs/[id]/expenses/new`, `/admin/reports`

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
- Complete the Maestro flows for the critical journeys (quote request, login for each role, create quotation, add expense, record payment); flows are written progressively from M1
- Cross-browser and real-device testing (Android Chrome, iOS Safari)
- Content review: legal pages, contact details, social links
- Audit log page for the super admin (`/admin/audit-log`), reading the API's audit log
- Error reports carry the API's `x-request-id` (the API exposes the header through CORS in its M7)
- Documentation: README, deployment guide, how to regenerate the API client

**Acceptance criteria**
- All critical Maestro flows pass in CI
- Coverage floors from section 13.2 are met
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
- **Staff list filters** (owner, November 26th, 2026): wherever staff filter a list (leads, quotations, content, staff, trip runs, payments, expenses), each filter takes several values and either includes or excludes them, with a searchable dropdown; the API offers the same (API section 8). Exception (owner, December 10th, 2026; web M6-08 Q7 A): a trip run's expenses filter by one category, one method and a date range, and its payments have no filters, as the API offers. The leads inbox (M2-05) is the first.
- **Avatars** (owner, November 26th, 2026): wherever a person appears (menus, lists, assignees, notes, the profile), show their photo when the API gives one (the Google or Facebook picture), otherwise the first letters of their first and last names (for example "Muhammad Abid Khan" is "MK").
- **Time and dates:** show Pakistan time; send ISO UTC to the API; display dates as `May 12th, 2026` through `formatDate` only (section 13.4).
- **Styling:** no inline styles; no ternaries in `className` (use `aria-*` or `data-*` variants); avoid multiple inline ternaries (section 13.5).
- **Code structure:** components at most 200 lines; UI and logic in separate layers (sections 13.6 and 13.7).
- **Quality process:** spec first, strict TDD, npm only, git hooks on every commit (sections 13.1 to 13.3 and 14).

---

## 9. Route map (summary)

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/contact`, `/destinations`, `/destinations/[slug]`, `/trips`, `/trips/[slug]`, `/transport`, `/hotels`, `/request-quote`, `/privacy`, `/terms`, `/q/[token]` |
| Auth | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/accept-invite`, `/403` |
| Customer | `/account`, `/account/quotes`, `/account/quotes/[id]`, `/account/itineraries`, `/account/bookings`, `/account/bookings/[id]`, `/account/payments`, `/account/reviews`, `/account/profile` |
| Admin | `/admin`, `/admin/leads`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations`, `/admin/quotations/new`, `/admin/quotations/[id]`, `/admin/destinations`, `/admin/trips`, `/admin/hotels`, `/admin/transport`, `/admin/vendors` (each with `/new` and `/[id]`), `/admin/bookings`, `/admin/reviews`, `/admin/trip-runs`, `/admin/trip-runs/new`, `/admin/trip-runs/[id]`, `/admin/reports`, `/admin/staff`, `/admin/audit-log` |

---

## 10. Mockup brief (HTML mockups built by the coding agent)

No designs exist yet. The AI coding agent will create the mockups **inside this repo as plain HTML files**. They are review material and a visual reference for building the real Next.js screens. They are never deployed and never imported by the app.

### 10.1 How the mockup phase works

1. **Brand inputs** (the owner provides what exists; the agent uses neutral placeholders for the rest so nothing is blocked): logo file, brand colors, preferred fonts, 10-20 real trip photos, company phone and WhatsApp number, office address, social links (Facebook and Instagram: turacoventures.pk).
2. **Design system first (one chat).** The agent writes `docs/design/DESIGN.md` (palette, typography, spacing, radius, shadows, tone, list of reusable components) and `docs/design/mockups/mockup.css` (the design tokens as CSS variables). The owner reviews and approves these before any screen is made.
3. **Screens in small batches (two or three per chat).** One HTML file per screen. Each screen is responsive (mobile and desktop in the same file, using breakpoints), so there is no separate mobile file.
4. **Review in the browser** at 375 px (phone) and 1280 px (desktop). Send ALL feedback for a screen in one message.
5. **Approve and record.** Mark the screen approved in `docs/design/mockups/README.md`.
   Each mockup batch also gets a short spec in `docs/specs/` (section 14) with "Tests: n/a (mockup)", so the screen list and acceptance checks are written down before the agent starts.
6. **Build from the mockup.** When implementing the real screen, the `design-handoff` skill converts the approved HTML into Next.js + shadcn/ui components.

**Mock up just in time.** Create mockups for a milestone's screens right before building that milestone, not all 25+ screens up front. Early screens teach you what you want, and later milestones will change some decisions. This also saves credits.

### 10.2 Files and conventions

```
docs/design/
  DESIGN.md                 # approved design system
  mockups/
    README.md               # status table: screen, milestone, approved yes/no
    index.html              # links to every screen
    mockup.css              # tokens (CSS variables) + shared base styles
    assets/                 # logo, photos, placeholders (no hotlinked images)
    m1-01-landing.html
    m1-02-trips-list.html
    ...
```

Rules for every mockup file:

- **Single HTML file per screen**, opened directly in the browser (no build step).
- **Tailwind utility classes** (Tailwind's CDN script is acceptable for mockups only), so class names carry over to the real project. Match the Tailwind major version used in the project (verify at M0). Production uses the compiled Tailwind, never the CDN.
- **Tokens only:** colors, radius and fonts come from CSS variables in `mockup.css`, named like shadcn/ui's theme variables (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--border`, `--ring`, `--radius`). Then the handoff to shadcn/ui is nearly one-to-one. No hard-coded hex colors inside screen files.
- **Shape components like shadcn/ui** (button, input, card, badge, tabs, dialog, table, dropdown) so each maps to a real component. No custom widgets.
- **No inline styles and no `<style>` blocks inside screen files.** All styling comes from Tailwind classes and `mockup.css`.
- **State through attributes, not class swapping.** Selected, pressed, expanded, invalid and status states use `aria-*` or `data-*` attributes with Tailwind variants (for example `aria-selected:bg-primary`, `data-[status=won]:text-success`). The small script only flips attributes.
- **Dates and money formatted like the app:** `May 12th, 2026`, `PKR 45,000`.
- **No JavaScript frameworks.** A few lines of plain JavaScript are allowed only for toggles (mobile menu, tabs, step 1 to step 2 of the quote form, dialogs).
- **No hotlinked images or fonts.** Use files in `assets/` or CSS gradient placeholders. System fonts or a locally included font.
- **Realistic sample data**, not lorem ipsum: Pakistani destinations (Hunza, Skardu, Swat, Naran, Murree), PKR amounts with thousand separators (for example `PKR 45,000`), plausible names and dates.
- **Show states:** where relevant, include loading, empty and error versions at the bottom of the file or behind a small toggle.
- **Accessibility basics:** labels on inputs, visible focus, readable contrast, 44 px tap targets on mobile.
- **Header comment** in each file: screen name, route it will become, milestone, audience (visitor, customer, staff role).

### 10.3 Screens to mock up (in build order)

Mock up each batch just before its milestone.

| Batch | Milestone | Screens |
|---|---|---|
| 1 | M1 (public site) | Landing page; trips list with category filters; trip detail with day-by-day itinerary; destinations list; destination detail (photos, attractions, hotels, map placeholder, tips); hotels listing and transport listing; request-quote form (two steps) and thank-you state; contact and about |
| 2 | M2 (auth and admin shell) | Login and register; forgot and reset password; verify email; accept invite; header "Sign in" and account menu; admin shell (sidebar, topbar) with dashboard; 403 page; website leads inbox and lead detail; staff management; profile (spec M2-08) |
| 3 | M3 (content panels) | Destination form (images, attractions); trip form with itinerary builder, inclusions and departures; hotel form with room types and rates; vehicle form with rates; vendors list and form |
| 4 | M4 (leads and quotations) | Leads tracker (table and optional board) with add-lead form; quotation builder with line items and live total; quote PDF layout (A4 print style); public quote page (`/q/[token]`); WhatsApp text dialog (English and Urdu tabs); dashboard insights widgets on `/admin` (M4-08) |
| 5 | M5 (customer) | Customer dashboard; my quotes; my itineraries; my payments with receipt download; booking request dialog and status list; staff booking-requests list; write a review dialog and my reviews; reviews section on the trip page; staff review moderation list |
| 6 | M6 (operations and finance) | Trip run overview; expenses tab; **add-expense screen (phone, one-handed)**; payments tab with record-payment dialog; receipt PDF layout (no mockup: the API draws it, M6-08 Q4 A); trip summary and reports |
| 7 | M7 | 404 and error pages (the 403 page moved to batch 2, M2-08 Q9) |

**Tone:** friendly, trustworthy, family-oriented, adventurous. Northern Pakistan landscapes are the likely hero imagery.

**Design rules:** one primary action per screen; PKR amounts right-aligned in tables; admin tables become card lists on small screens; the staff expense screen is designed phone-first and operable with one thumb.

### 10.4 Prompt templates for the agent

**Prompt 1 - design system (once)**

> Read AGENTS.md. Create `docs/design/DESIGN.md` and `docs/design/mockups/mockup.css` for Turaco Ventures, a domestic tourism company in Pakistan. Tone: friendly, trustworthy, family-oriented, adventurous. Brand inputs: [logo, colors, fonts or "use neutral placeholders"]. In `mockup.css`, define shadcn-style CSS variables (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--border`, `--ring`, `--radius`) for light mode, plus base styles for button, input, card, badge, table and tabs. In `DESIGN.md`, describe palette, typography, spacing, radius, tone and the component list. Also create `docs/design/mockups/README.md` (status table) and `index.html`. Do not create any screens yet. Reply with a 5-line summary.

**Prompt 2 - screens (per batch)**

> Read AGENTS.md, `docs/design/DESIGN.md`, `docs/milestones/<milestone file>` and the approved spec `docs/specs/<id>`. Create these mockup screens in `docs/design/mockups/`: [list 2-3 screens from section 10.3]. One responsive HTML file per screen (mobile 375 px and desktop 1280 px), Tailwind classes, tokens from `mockup.css` only, shadcn-like components, realistic PKR sample data, no external images or fonts, minimal plain JavaScript only for toggles. Include loading, empty and error states where relevant. Add each screen to `index.html` and to the `README.md` status table as "needs review". Use skill `html-mockup`. Reply with a 5-line summary and list anything you assumed.

**Prompt 3 - revisions**

> In `docs/design/mockups/<file>.html` make these changes only: [all feedback in one list]. Do not touch other files.

### 10.5 Mockup acceptance checklist

- [ ] Looks right at 375 px, 768 px and 1280 px, with no sideways scrolling
- [ ] Only tokens from `mockup.css` for color, radius and font
- [ ] Every control maps to a shadcn/ui component
- [ ] Sample data is realistic and PKR is formatted correctly
- [ ] Loading, empty and error states exist where they apply
- [ ] Inputs have labels; focus is visible; mobile tap targets are at least 44 px
- [ ] No external images, fonts or scripts (except the Tailwind CDN for mockups)
- [ ] The file is listed in `index.html` and `README.md`, and the owner has approved it

---

## 11. Open items to verify before building

- **Hosting for the Next.js app:** decided November 1st, 2026 (M0-08): Vercel, free plan now and a paid plan once the business earns (the free Hobby plan is meant for non-commercial use). The API is on Render. Setup: `docs/reference/deployment.md`.
- **Facebook login:** requires a Meta developer app and may need app review and a privacy policy URL.
- **Google login:** requires a Google Cloud OAuth client and consent screen.
- **Apple sign-in:** requires a paid Apple Developer account; postponed to the mobile phase.
- **Image/receipt storage:** choose one (Supabase Storage, Cloudflare R2 or similar) and confirm free limits.
- **WhatsApp automation:** the WhatsApp Cloud API could auto-capture leads later; needs Meta business verification. Not in scope for the milestones above.
- **Rich text editor:** decide between Tiptap and plain markdown in M3.
- **Maestro for web:** decided in M0-06 (November 2nd, 2026): Maestro stays. Java 17+, CLI 2.12.0, web selectors and the start-up guard are in `.maestro/README.md`. Still to try: file upload (M3, M6). The PWA (web M6-07, December 11th, 2026): no flow, because an automated Chromium gets no install offer and the install dialog is the browser's; the banner has component tests, the install a check by hand on a phone.
- **Tool versions:** confirm current setup steps for Husky, lint-staged, commitlint, Vitest with Next.js, `@date-fns/tz` and the Tailwind aria variants before copying the snippets in section 13.

---

## 12. AI agent development guide (frontend repo)

This guide explains how to build this project with AI agents (GitHub Copilot agent mode in VS Code, and sometimes Google Antigravity) so that you get correct output in fewer prompts and spend fewer credits. It was checked against current documentation on October 15th, 2026. Agent tools change quickly, so re-check the "Verify" notes before relying on them.

### 12.1 Why credits disappear (and what to do about it)

- Since June 1st, 2026, GitHub Copilot bills by tokens (GitHub AI Credits) instead of a simple count of requests. Agent sessions read many files, run commands and retry, so they use far more tokens than a normal chat question. Antigravity also has usage limits that vary by plan.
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
14. **Write the spec once, then reuse it.** A short approved spec replaces long prompts and long chats; the agent re-reads it cheaply in every fresh chat.
15. **Tests are the agent's self-check.** With strict TDD the agent proves its own work, so you paste fewer errors back and review smaller diffs.

### 12.2 What to add to the repo (works in both Copilot and Antigravity)

| Purpose                                            | File or folder                                                                    | Copilot (VS Code)                                            | Antigravity               |
| -------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------- |
| Always-on project rules (the one file to maintain) | `AGENTS.md` in the repo root                                                      | Yes, in agent mode (verify the AGENTS.md setting is enabled) | Yes                       |
| Copilot-only short rules (optional)                | `.github/copilot-instructions.md`                                                 | Yes                                                          | No                        |
| Rules for certain files only (optional)            | `.github/instructions/*.instructions.md` with an `applyTo` pattern                | Yes                                                          | No (use `.agents/rules/`) |
| **Skills** (recipes loaded on demand)              | `.agents/skills/<skill-name>/SKILL.md`                                            | Yes                                                          | Yes                       |
| Slash-command workflows (optional)                 | `.agents/workflows/*.md` (Antigravity) or `.github/prompts/*.prompt.md` (VS Code) | Prompt files only                                            | Workflows                 |
| Progress memory                                    | `docs/PROGRESS.md`                                                                | Read by the agent when told to                               | Same                      |
| Full engineering standards                         | `docs/STANDARDS.md` (section 13)                                                  | Read when a task needs detail                                | Same                      |
| Task specs                                         | `docs/specs/<id>.spec.md` and `_TEMPLATE.spec.md` (section 14)                    | Attached per task                                            | Same                      |

Recommended minimum: **`AGENTS.md` + `.agents/skills/` + `docs/` folder.** Add the rest only if you need them. Do not duplicate the same rules in several files; the copies drift apart and the agent gets conflicting instructions.

Important: do **not** put `.agents/` in `.gitignore`; Antigravity needs to see it.

**What a skill is.** A skill is a folder with a `SKILL.md` file: a short header (name and a one-line description of when to use it) and step-by-step instructions, optionally with example files or scripts. The agent sees only the name and description until the task matches, then loads the full skill. This keeps everyday prompts small while still giving the agent your exact recipe. Skills follow an open standard (agentskills.io), so the same folder works in both tools.

**Be careful with downloaded skills.** Community skills can include scripts. Read a skill (and any script in it) before installing it, and prefer writing your own short ones from the templates in this document.

### 12.3 Step-by-step workflow (spec first, then strict TDD)

**Phase A - one-time setup (do this before the first feature)**

1. **Create the repo and scaffold with official tools, using npm.** Follow `docs/SETUP-M0.md` (verified commands: `create-next-app`, dependencies, shadcn init, configs, hooks, first commit). The owner does this by hand to save agent credits.
2. **Use the per-milestone files** in `docs/milestones/` (`M0-foundations.md`, `M1-...md` and so on; already split in the docs package). Each file holds: goal, features covered, routes or endpoints, rules, acceptance criteria. Attach only the current milestone to prompts.
3. **Create `docs/STANDARDS.md`** (copy of section 13) and `docs/specs/_TEMPLATE.spec.md` (from `spec-template.md`).
4. **Use the provided `AGENTS.md`** (based on the template in section 12.5) and the ready-made skills in `.agents/skills/`. Starting prompts are in `docs/prompts/README.md`.
5. **Add the core skills** from section 12.6: `write-spec`, `tdd-cycle`, `ui-logic-split`, `html-mockup` first.
6. **Install the quality tooling** (section 13.3): ESLint rules, Prettier, Vitest, React Testing Library, MSW, Husky, lint-staged, commitlint. Prove it works: make a deliberately bad commit (an inline `style`, a ternary in `className`, a 250-line component) and confirm the hook or lint blocks it.
7. **Create `docs/PROGRESS.md`** with three headings: Done, Next, Decisions and known issues. Keep it under one page.
8. **Create the design system and mockups** (section 10). First `docs/design/DESIGN.md` and `mockup.css`, which you approve; then HTML mockups for the M1 screens only.
9. **Run the Maestro spike** (section 13.8): one flow running locally and in CI. If it fails, decide on the fallback before building more.
10. **Set your budget limit and default model** in the tool settings.

**Phase B - the loop for every slice of work (repeat for each feature)**

1. Open a **fresh chat** on a new branch (for example `m3-hotels-list`).
2. **Spec.** Ask the agent to draft `docs/specs/M3-02-hotels-list.spec.md` from the template (Prompt A in 12.4). Answer its questions, review the sections, then change the spec's `Status` to `approved`. No tests or code before this.
3. **Plan** (cheap): the agent lists the test cases it will write (one or more per acceptance criterion) and the files it will create. For small slices it can continue without waiting; for anything bigger, wait for your OK.
4. **Red.** The agent writes the failing tests first and runs them. It must show that each fails for the expected reason (a missing behavior, not a typo or import error).
5. **Green.** The agent writes the minimum code that passes. No extra features.
6. **Refactor.** Clean up with tests green: split anything over 200 lines, separate UI from logic, remove inline styles and ternaries in `className`.
7. **Checks.** The agent runs `npm run lint`, `npm run typecheck` and `npm test` and fixes failures. The pre-commit hook runs again on commit.
8. **You review the diff against the spec** (this is the step that prevents rework later).
9. Commit, update `docs/PROGRESS.md`, make sure the spec's Test evidence section is complete and set the spec's `Status` to `implemented`. Close the chat.
10. Next slice: go back to step 1.

**Exempt from test-first** (the spec still exists, and its Test evidence section says "Tests: n/a (reason)"): HTML mockups, dependency and config changes, generated code, shadcn primitives added by the CLI, documentation. Everything else is test first, with no exceptions.

**Credit note:** strict TDD adds tokens per slice (tests are code too) but removes the expensive rework loops. Keep slices small, let one chat do tests and implementation together, and use a lower-cost model for routine test boilerplate.

**Phase C - working across the two repos (contract first)**

The backend and frontend meet at the OpenAPI spec. Work in this order for every feature:

1. Backend: spec, tests, endpoint, Swagger decorators, confirm in `/api/docs`.
2. Backend: export the spec (`openapi.json`) and commit it.
3. Frontend: copy or fetch the spec, regenerate the typed client (`npm run generate:type`), commit.
4. Frontend: spec, tests (MSW handlers mirror the real responses), screen, using the generated client only.

Never let the frontend agent guess an endpoint. If the spec is missing something, fix the backend first.

**Phase D - end of each milestone**

1. Run the full checks and the acceptance criteria from the milestone file, one by one, including the Maestro flows for that milestone.
2. Tag the release (`m1-done`), deploy, test on a real phone.
3. Update `docs/PROGRESS.md`; archive anything stale.
4. Retrospective (5 minutes): which prompts needed rework? Add that missing rule to AGENTS.md, STANDARDS.md or a skill. This is how the setup gets better over time.

### 12.4 Prompt templates (copy and fill)

**Prompt A - write the spec**

```
Read AGENTS.md, docs/STANDARDS.md, docs/milestones/<file>.md (section "<name>") and docs/specs/_TEMPLATE.spec.md.
Use skill write-spec. Draft docs/specs/<id>-<slug>.spec.md for: <one slice, one sentence>.
Fill every required section of the template (same headings, same order). Add extra sections when useful.
Put unknowns under "Open questions" and ask me about them in your reply instead of guessing.
Do not write tests or code.
```

**Prompt B - implement (after you set the spec to approved)**

```
Read AGENTS.md and docs/specs/<file>. Use skills tdd-cycle and ui-logic-split (plus <others>).
Implement strictly test first: failing tests, then minimum code, then refactor.
Only change <folders>. No new dependencies. Follow the pattern in <example file>.
Before replying run npm run lint, npm run typecheck and npm test.
Reply with: a 5-line summary, the list of tests (red then green) and anything you assumed.
```

**Prompt C - fix or change**

```
Read docs/specs/<file>. Change: <one thing>. Update the spec first, then the tests, then the code.
```

**Examples of good scope**

- Good: "Spec and implement the hotels list page with search and pagination."
- Too big: "Build the admin panel."
- Too vague: "Make it look better."

**When the agent goes wrong**

- Do not argue in a long thread. Revert to the last commit, tighten the spec or prompt (add the missing constraint), and start a fresh chat.
- If the same mistake happens twice, add one line to AGENTS.md, STANDARDS.md or the relevant skill so it never happens again.
- If a hook fails, the agent fixes the cause. It never uses `--no-verify`.

### 12.5 AGENTS.md (template)

Create this file in the repo root and edit the bracketed parts. Keep it under about 120 lines.

```
# AGENTS.md - turaco-web (Next.js web app)

## What this is
Public website, customer account and admin panel for Turaco Ventures
(domestic tourism, Pakistan). It talks to the NestJS API in the separate
`turaco-api` repo. Requirements: docs/milestones/. Standards: docs/STANDARDS.md.
Specs: docs/specs/. Progress: docs/PROGRESS.md.
Design: docs/design/DESIGN.md and approved HTML mockups in
docs/design/mockups/ (reference only).

## Commands (npm only, never pnpm or yarn)
- Install: `npm install` (CI uses `npm ci`)
- Dev server: `npm run dev`
- Lint: `npm run lint`   Format check: `npm run format:check`
- Typecheck: `npm run typecheck`
- Unit and component tests: `npm test` (one file: `npm test -- <path>`)
- Coverage: `npm run test:coverage`
- E2E (Maestro): `npm run test:e2e`
- Build: `npm run build`
- Regenerate API client from openapi.json: `npm run generate:type` (live local API: `npm run generate:local`)
Lint, typecheck and tests must pass before you say a task is done.

## Workflow (mandatory)
1. No spec, no work. Every task needs docs/specs/<id>-<slug>.spec.md with
   "Status: approved". If it is missing, draft it from
   docs/specs/_TEMPLATE.spec.md (all required sections; extras allowed) and
   stop for approval.
2. Strict TDD: write the failing test, run it and confirm it fails for the
   right reason, write the minimum code to pass, then refactor. Skills:
   tdd-cycle, ui-logic-split. A bug fix starts with a test that reproduces it.
3. Test-first exemptions (spec says "Tests: n/a"): HTML mockups, config and
   dependency changes, generated code, shadcn CLI primitives, docs.
4. Never use `--no-verify`. If a git hook fails, fix the cause.
5. Commit messages: Conventional Commits, for example `feat(hotels): add list view`.

## Stack
Next.js (App Router), TypeScript strict, Tailwind, shadcn/ui, TanStack Query,
TanStack Table, react-hook-form + zod, Better Auth client, date-fns,
Vitest + React Testing Library + MSW, Maestro for E2E. English only. PKR only.

## Code rules (ESLint enforces most of these)
Layers
- UI layer (features/*/views, components/shared): props in, JSX out. No
  data fetching, no mutations, no router hooks, no imports from lib/api,
  TanStack Query or features/*/hooks. Only local UI state (open/closed).
- Logic layer (features/*/hooks, logic, schemas): no JSX. Hooks return a
  view-model (data, flags, handlers). Pure functions live in logic/.
- Containers (features/*/containers) call one hook and render one view.
- Components and views: 200 lines maximum (blank lines and comments excluded).
Styling
- No inline styles: never use the `style` prop.
- No ternaries inside className or cn(). Express state with aria-* or data-*
  attributes and Tailwind variants (aria-selected:, aria-pressed:,
  aria-expanded:, aria-invalid:, data-[state=open]:, data-[status=won]:).
  Use cva for variants. Use only ARIA attributes valid for the element role;
  otherwise use data-*.
- Colors, radius, fonts come from design tokens. No hard-coded hex values.
Logic
- At most one ternary per component's JSX, and never nested. Otherwise use
  early returns, a small subcomponent or a lookup object.
- Dates: only through formatDate() in lib/format. Output like "May 12th, 2026".
- Money: only through formatPKR() / <MoneyText>.
- Get API data only through the generated client in src/lib/api. Never
  hand-write API types or fetch URLs. Never calculate totals to be saved.
- Server components by default; add "use client" only when needed.
- Forms: react-hook-form + zod, inline errors, toast on success or failure.
- Every list page has loading, empty and error states.
- Public pages need SEO metadata. /admin, /account and /q are noindex.
- Hiding a button is not security. The API enforces roles.

## Tests
- Co-locate tests: Name.test.tsx next to Name.tsx.
- Query by role, label and text. Mock only the network (MSW) and time.
- No it.skip, no .only, no snapshot tests for logic.
- E2E flows are Maestro YAML in e2e/maestro.

## Boundaries
- Do not add dependencies without asking.
- Do not edit generated files (src/lib/api/generated).
- Do not touch .env files or commit secrets.
- Do not change files outside the folders named in the task. Do not edit
  docs/design/mockups unless the task is a mockup task.
- If an endpoint is missing from the generated client, stop and report it.

## Working style
- Give a short plan first for changes that touch more than one file.
- Reuse components in components/shared before creating new ones.
- Finish with a 5-line summary: what changed, tests added, what you assumed.
```

### 12.6 Skills to add

Start with the first four in the list. Add the others when you reach the milestone that needs them. Each skill is a folder `.agents/skills/<name>/SKILL.md`.

| #   | Skill name             | Use it when                                          | What it contains                                                                                                                                                                                                                           | Needed from  |
| --- | ---------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| 1   | `write-spec`           | Starting any task                                    | Fills `docs/specs/_TEMPLATE.spec.md`: every required section (what each means for the web repo), optional extras, metadata lines, numbered Given / When / Then criteria, test plan under Test evidence; asks questions instead of guessing | M0           |
| 2   | `tdd-cycle`            | Any task that changes behavior                       | Red, green, refactor steps; which test level to use; rules against weakening tests (example below)                                                                                                                                         | M0           |
| 3   | `ui-logic-split`       | Building any component or screen                     | Where view, container, hook, logic and schema files go; allowed imports per layer; 200-line limit; no inline styles; aria/data variants instead of ternaries                                                                               | M0           |
| 4   | `html-mockup`          | Creating or revising a mockup screen                 | Single-file responsive HTML, tokens only, no inline styles, realistic PKR data, `May 12th, 2026` dates, states (example below)                                                                                                             | M0           |
| 5   | `design-handoff`       | Turning an approved HTML mockup into the real screen | Map markup to shadcn/ui, move colors to tokens, split into view and hook, replace sample data with generated client calls, check against DESIGN.md                                                                                         | M1           |
| 6   | `api-client-sync`      | The API changed or a screen needs data               | Regenerate the client from `openapi.json`, hook naming, MSW handlers that mirror responses                                                                                                                                                 | M0           |
| 7   | `new-public-page`      | Building a public page                               | SEO metadata, static/ISR choice, `next/image`, structured data, accessibility checklist                                                                                                                                                    | M1           |
| 8   | `date-money-format`    | Showing dates, prices or totals                      | `formatDate` (`May 12th, 2026`, Asia/Karachi), date-only values, `formatPKR`, required test cases                                                                                                                                          | M1           |
| 9   | `new-admin-crud-page`  | Any admin list/create/edit screen                    | Feature folder shape, DataTable with server pagination, zod form, tests first (example below)                                                                                                                                              | M2-M3        |
| 10  | `auth-and-roles`       | Login, route guards, role-aware menus                | Better Auth client usage, middleware, 403 page, role helper                                                                                                                                                                                | M2           |
| 11  | `image-upload`         | Any image or receipt upload                          | Presigned upload flow, progress, reorder, delete, size and type limits                                                                                                                                                                     | M3           |
| 12  | `quotation-builder-ui` | Building the quotation form                          | Line items, live preview via the `preview` endpoint, no client-side totals                                                                                                                                                                 | M4           |
| 13  | `mobile-first-form`    | Expense entry, quote request                         | Input types, large tap targets, camera upload, retry on weak network                                                                                                                                                                       | M1, M6       |
| 14  | `pwa-setup`            | Making the app installable                           | Manifest, service worker, install prompt                                                                                                                                                                                                   | M6           |
| 15  | `maestro-e2e`          | Writing or fixing an E2E flow                        | Flow file layout, selectors, shared login sub-flow, seeded test data, CI run                                                                                                                                                               | M0 spike, M7 |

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

**Example skill: tdd-cycle**

```
---
name: tdd-cycle
description: Strict red-green-refactor workflow. Use for every task that adds or changes behavior, after the spec is approved.
---

# TDD cycle

## When to use
Every task with an approved spec in docs/specs/. Exempt only when the spec says
"Tests: n/a" (HTML mockups, config, generated code, shadcn CLI primitives, docs).

## Steps
1. Read the spec. List one test name per acceptance criterion (more for edge
   cases) under "Test evidence" in the spec, before writing any test code. Names read as sentences: "shows an empty state when no hotels exist".
2. Choose the level for each test:
   - pure functions and hooks: Vitest (renderHook for hooks, MSW for the API)
   - views: React Testing Library with plain props, no mocks
   - whole user journeys: a Maestro flow in e2e/maestro
3. RED: write the tests only. Run `npm test -- <file>`. Confirm every new test
   fails for the expected reason (missing behavior, not a typo or bad import).
   Paste the failing summary under "Test evidence"; after GREEN paste the passing one.
4. GREEN: write the least code that makes them pass. No extra features.
5. REFACTOR: tidy with tests green. Apply docs/STANDARDS.md (200 lines, UI and
   logic split, no inline styles, no ternaries in className).
6. Repeat per acceptance criterion. Then run `npm run lint`, `npm run typecheck`
   and `npm test`.

## Rules / Do not
- Never write production code that no failing test demands.
- Never edit a test to make it pass unless the spec changed. If the spec is
  wrong, stop and report.
- Test behavior (what the user sees, what a function returns), not
  implementation details.
- Query by role, label and text. Do not use test ids unless nothing else works.
- Mock only the network (MSW) and time. Do not mock your own modules.
- A bug fix starts with a test that reproduces the bug.
- No it.skip, no .only.

## Checklist before finishing
- Each acceptance criterion maps to at least one passing test
- New tests were seen failing first
- Lint, typecheck and the full test run pass
```

**Example skill: new-admin-crud-page**

```
---
name: new-admin-crud-page
description: Create an admin list plus create/edit screen for a resource (destinations, trips, hotels, vehicles, vendors, leads). Use when adding any CRUD screen under /admin.
---

# New admin CRUD page

## When to use
Any new resource screen under src/app/admin/<resource>. Requires an approved spec.

## Steps (tests first at every step, see skill tdd-cycle)
1. Confirm the endpoints exist in the generated client. If not, stop and report.
2. Create src/features/<resource>/ with:
   - schemas/<resource>.schema.ts (zod)
   - logic/ (pure mappers and rules)
   - hooks/use<Resource>List.ts, use<Resource>Form.ts (TanStack Query, form state)
   - views/<Resource>ListView.tsx, <Resource>FormView.tsx (props only)
   - containers/<Resource>ListContainer.tsx, <Resource>FormContainer.tsx
3. List: shared DataTable, server-side pagination, search and filters kept in
   the URL query string (read in the hook, not the view).
4. Create and edit share the form view. Validate with zod and map API field
   errors onto the form fields.
5. On mutation success: toast, invalidate the list query, go back to the list.
6. Archive uses ConfirmDialog. Never hard delete.
7. Show the sidebar item only for allowed roles (src/lib/auth/roles.ts).
8. app/admin/<resource>/page.tsx only renders the container.

## Do not
- Hand-write API types or fetch calls.
- Compute totals in the browser.
- Put hooks, fetching or router calls in a view.
- Use inline styles or ternaries in className (use aria-* or data-* variants).
- Create base components; reuse components/shared and shadcn/ui.
- Format money or dates inline; use formatPKR and formatDate.

## Checklist before finishing
- Loading skeleton, empty state and error state exist and are tested
- Every file is 200 lines or fewer
- Works at 375px width (table becomes cards)
- lint, typecheck and tests pass
```

**Example skill: html-mockup**

```
---
name: html-mockup
description: Create or revise a static HTML mockup screen for the Turaco web app in docs/design/mockups. Use when asked to design or mock up a page, before it is built in Next.js.
---

# HTML mockup

## When to use
Whenever a screen needs a visual draft for review before implementation.
Mockups are exempt from test-first; the spec says "Tests: n/a (mockup)".

## Steps
1. Read docs/design/DESIGN.md and docs/design/mockups/mockup.css. Use only
   these tokens for color, radius and font.
2. Read the milestone file and spec named in the task for the screen's elements.
3. Create docs/design/mockups/<milestone>-<nn>-<name>.html (for example
   m1-02-trips-list.html). One file, responsive, no build step.
4. Start the file with a comment: screen name, future route, milestone, audience.
5. Use Tailwind utility classes. Shape every control like a shadcn/ui component.
6. Express state with aria-* or data-* attributes and Tailwind variants
   (aria-selected:, aria-expanded:, data-[status=won]:). No ternary-like class
   swapping in the small script; the script only flips attributes.
7. Use realistic sample data: Pakistani destinations, PKR amounts such as
   "PKR 45,000", dates written like "May 12th, 2026".
8. Include loading, empty and error states where they apply.
9. Add the screen to index.html and to README.md with status "needs review".

## Do not
- Use the style attribute or <style> blocks inside screen files.
- Add JavaScript frameworks or more than a few lines of plain JavaScript.
- Hotlink images or fonts. Use docs/design/mockups/assets or CSS gradients.
- Hard-code hex colors in screen files.
- Touch files outside docs/design/mockups.
- Invent features that are not in the milestone file or spec.

## Checklist before finishing
- Opens directly in a browser with no errors
- No sideways scrolling at 375px
- Inputs have labels, focus is visible, tap targets are at least 44px
```

### 12.7 Extra tools that reduce iterations

**Mockups (created by the coding agent as HTML files)**

- **Your approach:** the coding agent builds static HTML mockups inside the repo (`docs/design/mockups/`), following section 10. No extra subscription is needed, the design files live in git, and the same agent can read them later when it builds the real screens.
- **Keep it cheap**
  1. Design system first, in one chat (Prompt 1 in section 10.4). Approve it before any screen is made.
  2. Two or three screens per chat, a fresh chat for each batch (Prompt 2).
  3. Send all feedback for a screen in one message, limited to one file (Prompt 3).
  4. Use a lower-cost model for mockup generation (HTML and CSS are routine work). Keep the stronger model for planning and tricky logic. Check model pricing in your tool.
  5. Reuse the shell. Tell the agent to copy the header, footer or sidebar structure from an already approved mockup instead of redesigning it every time.
  6. Mock up just in time (section 10.1), one milestone at a time.
- **Limits to know:** a static mockup shows layout and look, not real behavior or real data. For visual feedback, take a browser screenshot at 375 px or 1280 px and attach it if your model supports images, then say exactly what to change. That is cheaper than describing it in long text.
- **Handoff to the real app (skill `design-handoff`):**
  1. Open the approved mockup and list its components.
  2. Map each one to a shadcn/ui component (add it with the shadcn CLI if missing).
  3. Move colors, radius and fonts to the project's design tokens.
  4. Replace sample data with generated API client calls and real loading, empty and error states.
  5. Add form validation, accessibility checks and the SEO metadata for public pages.
  6. Run lint, typecheck and compare the result with the mockup at 375 px and 1280 px.
- **Optional:** external tools such as Google Stitch, v0 or Figma Make can give inspiration, but this plan does not need them.

**MCP servers (add few; each one adds text to every request)**

- A documentation lookup server (for example Context7) so the agent reads current Next.js, Tailwind and shadcn docs instead of guessing from memory.
- The shadcn registry MCP server, if you want the agent to add components for you (or just use the shadcn CLI yourself, which is free).
- A Maestro MCP server only if you want the agent to help write flows (verify that it exists for your setup and its install steps).
- Verify the current install steps for each one and remove any you do not use.

**Automatic checks (cheaper than prompts)**

- TypeScript strict mode, ESLint (zero warnings) with `jsx-a11y`, `testing-library` and `vitest` plugins plus the custom rules in section 13.5 to 13.7, and Prettier with the Tailwind plugin.
- Husky + lint-staged on commit (Prettier, ESLint, related tests), whole-project typecheck on commit, commitlint on the commit message, full tests on push (section 13.3).
- GitHub Actions: `npm ci`, lint, format check, typecheck, tests with coverage, build on pull requests and `main`; Maestro smoke flows on pull requests, full flows at milestone end (spec M2-16).

### 12.8 Definition of done for every agent-built slice

- [ ] Approved spec existed first; spec set to `implemented`
- [ ] Tests written first, seen failing, now passing; lint and typecheck pass
- [ ] Matches the acceptance criteria in the spec and the milestone file
- [ ] Standards checklist (section 13.9) passed
- [ ] No unrelated files changed (check the diff)
- [ ] No secrets, console logs or leftover TODOs
- [ ] Hooks were not bypassed
- [ ] `docs/PROGRESS.md` updated
- [ ] Committed on a branch with a Conventional Commit message

---

## 13. Engineering standards (mandatory)

This file is the full set of engineering standards. `AGENTS.md` holds the short version. Where a rule can be checked by a tool, it is (ESLint, Prettier, hooks, CI); everything else is checked in code review against section 13.9.

### 13.1 Package manager: npm

- npm is the only package manager. Commit `package-lock.json`. Do not commit `pnpm-lock.yaml` or `yarn.lock`.
- CI installs with `npm ci` (exact, fast, fails if the lockfile and `package.json` disagree).
- Pin the Node version in `.nvmrc` and `package.json` `engines`, so the laptop, CI and host agree.
- Run one-off CLIs with `npx` (for example `npx shadcn@latest add button`).
- Add dependencies only with the owner's approval, and say why in the spec.
- Scripts every repo must have:

| Script | Command (idea) | Used by |
|---|---|---|
| `dev` | `next dev` | developer |
| `build` / `start` | `next build` / `next start` | CI, hosting |
| `lint` | `eslint . --max-warnings=0` | hook, CI |
| `format` / `format:check` | `prettier --write .` / `prettier --check .` | hook, CI |
| `typecheck` | `tsc --noEmit` | hook, CI |
| `test` / `test:watch` | `vitest run` / `vitest` | hook (related), CI |
| `test:coverage` | `vitest run --coverage` | CI |
| `test:e2e` | `maestro test .maestro` (env values from `.maestro/env/env`) | CI, milestone end |
| `generate:type` | generate the client from `openapi.json` (`generate:local`: from the running local API) | after API changes |
| `prepare` | `husky` | installs git hooks on `npm install` |

### 13.2 Strict test-driven development

**The rule:** no production code exists unless a failing test demanded it. Every task follows red, green, refactor (skill `tdd-cycle`), and every task starts from an approved spec (section 14).

| Level | Tool | What it covers | Mocks allowed |
|---|---|---|---|
| Pure logic | Vitest | `logic/`, `lib/format`, schemas | none |
| Hooks | Vitest + `renderHook` + MSW | `src/hooks` (queries, mutations, form state) | network (MSW) and time |
| Components | React Testing Library + user-event | `src/app/_components` and route `_components`; shared ones with plain props, others with MSW | network (MSW) and time |
| Journeys | Maestro | The critical user flows end to end | none (real API in a test environment) |

How to apply it without waste:

1. **Acceptance criteria become tests.** Each `AC-n` in the spec has at least one test, and the spec's Test evidence section lists them.
2. **See it fail first.** The agent shows the failing run, and the failure must be a missing behavior, not a typo.
3. **Minimum code to pass**, then refactor with tests green.
4. **Test behavior, not implementation.** Query by role, label and text (`getByRole('button', { name: 'Save' })`), and assert ARIA state (`aria-selected`, `aria-invalid`). This also checks accessibility and fits the aria-based styling rule.
5. **Never weaken a test to make it pass.** If the spec was wrong, change the spec first.
6. **Bug fix = reproduce first.** Write the failing test, then fix.
7. **No `it.skip` and no `.only`** (lint rule `vitest/no-disabled-tests` and `vitest/no-focused-tests`).
8. **Co-located tests:** `Name.test.tsx` next to `Name.tsx`. Shared setup in `src/test/` (MSW handlers, factories, render helpers).
9. **Coverage as a floor, not a goal:** suggested 90% on `logic/` and `lib/format`, 80% overall. Coverage never replaces review of test quality.
10. **Exempt from test-first** (listed in the spec as "Tests: n/a"): HTML mockups, config and dependency changes, generated code, shadcn CLI primitives, documentation.

Trade-off to know: strict TDD costs more tokens per slice. It pays back by removing rework loops and by giving the agent a self-check, so keep slices small.

### 13.3 Git hooks (Husky + lint-staged + Prettier)

Your suggestion (Husky + lint-staged + Prettier) is the right base. I recommend adding four things: ESLint with zero warnings, a whole-project typecheck, related tests, and commit-message linting. Setup:

| Hook | What runs | Why |
|---|---|---|
| `pre-commit` | `lint-staged` (Prettier, ESLint, related tests on staged files), then `npm run typecheck` | Fast feedback; typecheck must see the whole project, so it is not inside lint-staged |
| `commit-msg` | `commitlint` with the conventional config | Readable history (`feat(hotels): add list view`), easier changelogs and reviews |
| `pre-push` | `npm test` (full run) | Catches what related-tests missed before it reaches CI |

Files (ideas; verify current Husky and lint-staged docs when setting up):

```
# .husky/pre-commit
npx lint-staged
npm run typecheck

# .husky/commit-msg
npx --no -- commitlint --edit "$1"

# .husky/pre-push
npm test
```

```
// .lintstagedrc.json
{
  "*.{ts,tsx}": [
    "prettier --write",
    "eslint --fix --max-warnings=0 --no-warn-ignored",
    "vitest related --run --passWithNoTests"
  ],
  "*.{js,mjs,cjs,json,css,md,yml,yaml}": ["prettier --write"]
}
```

Rules:

- **Never bypass with `--no-verify`.** Agents are told this in `AGENTS.md`. A failing hook is fixed, not skipped.
- Keep `pre-commit` under about 30 to 60 seconds. If it grows slower, move the slow part to `pre-push`, not out of the pipeline.
- **CI repeats every check** (lint, format check, typecheck, tests, build). Hooks can be bypassed on a laptop; CI is the source of truth. Set `HUSKY=0` in CI so hooks do not run twice.
- Prettier settings live in `.prettierrc.json`: no semicolons, single quotes, trailing commas, line width 120 (spec M0-14).
- `prettier-plugin-tailwindcss` sorts class names so diffs stay small. It reads `src/app/globals.css` (`tailwindStylesheet`, required for Tailwind 4 tokens) and also sorts classes inside `cn()` and `cva()`.
- `.vscode/settings.json` formats with Prettier and applies ESLint fixes on save, with a ruler at column 120.
- Never put secrets or `.env` files in a commit; add `.env*` (except `.env.example`) to `.gitignore`.

### 13.4 Date and money formatting

**Date format: `May 12th, 2026`** (full month name, ordinal day, comma, four-digit year).

- One helper only: `formatDate(isoInstant)` in `src/lib/format/`. Nobody formats dates inline, and nobody calls `toLocaleDateString` in components.
- Implementation idea (date-fns v4 with `@date-fns/tz`; verify against current docs):
  `format(date, 'MMMM do, yyyy', { in: tz('Asia/Karachi') })`.
- **Why the timezone is explicit:** the server (UTC) and the browser (Pakistan, UTC+5) would otherwise print different days near midnight, which causes hydration warnings and wrong dates.
- **Date-only values** (a departure date such as `2026-05-12`) must never shift with the timezone. Use a second helper, `formatCalendarDate('2026-05-12')`, that formats the calendar date as written.
- Companion formats (assumptions; tell me if you want them different):
  - Time: `3:30 PM` (12-hour).
  - Date and time: `May 12th, 2026, 3:30 PM`.
  - Date range: `May 12th, 2026 - May 17th, 2026`.
- **Native `<input type="date">` shows the browser's own format** and cannot follow this rule. Use the shadcn Calendar in a Popover and show the chosen date through `formatDate`.
- Required tests: ordinal suffixes for 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 22nd, 23rd and 31st; a timestamp near midnight UTC that falls on the next day in Pakistan; a date-only value that does not shift; an invalid value (returns a safe fallback, never "Invalid Date").
- **Money:** `formatPKR(12500)` returns `PKR 12,500`; whole rupees only; tests include 0 and large values.

### 13.5 Styling rules

**No inline styles.** Never use the `style` prop (or the `style` attribute in mockups).

- Enforced by ESLint (`react/forbid-dom-props` and `react/forbid-component-props` with `style`).
- For values that change at runtime, use a native element or a class lookup: `<progress>` and `<meter>` for percentages, `cva` variants for fixed sets, Tailwind arbitrary variants on `data-*` attributes.
- Exemption: generated shadcn primitives in `src/app/_components/ui/` (some set inline transforms internally). Only that folder is exempt; no hand-written file is.

**No ternaries inside `className`. Use `aria-*` (or `data-*`) attributes with Tailwind variants.**

```tsx
// Not allowed
<button className={isActive ? 'bg-primary text-primary-foreground' : 'bg-muted'} />

// Allowed
<button
  aria-pressed={isActive}
  className="bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
/>
```

| UI state | Attribute | Tailwind variant |
|---|---|---|
| Selected tab or option | `aria-selected` | `aria-selected:` |
| Current page in navigation | `aria-current="page"` | `aria-[current=page]:` |
| Toggle button on | `aria-pressed` | `aria-pressed:` |
| Expanded menu or accordion | `aria-expanded` | `aria-expanded:` |
| Checked | `aria-checked` | `aria-checked:` |
| Invalid field | `aria-invalid` | `aria-invalid:` |
| Busy or loading | `aria-busy` | `aria-busy:` |
| Disabled | `disabled` or `aria-disabled` | `disabled:` / `aria-disabled:` |
| Open or closed (shadcn and Radix) | `data-state` | `data-[state=open]:` |
| Business status (lead, quotation, booking) | `data-status` | `data-[status=won]:` |

Important limit of the aria approach: ARIA attributes are only valid on certain roles (for example `aria-selected` belongs on tabs, options and grid cells). Using them on the wrong element harms accessibility. When no ARIA attribute truly fits (business statuses like "won" or "draft"), use a `data-*` attribute or `cva` variants. Both keep the rule: no ternary in `className`.

**Avoid multiple inline ternaries.**

- Never nest ternaries (`no-nested-ternary`).
- At most one ternary in a component's JSX, only to choose between two short values or elements.
- For anything else: early return, a small subcomponent, or a lookup object (`const label = LABELS[status]`).

ESLint excerpt (ideas; test that each rule triggers on a deliberately bad file):

```js
// eslint.config.mjs (excerpt)
{
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/app/_components/ui/**', 'src/lib/api/generated/**'],
  rules: {
    'no-nested-ternary': 'error',
    'react/forbid-dom-props': ['error', { forbid: ['style'] }],
    'react/forbid-component-props': ['error', { forbid: ['style'] }],
    'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
    'no-restricted-syntax': [
      'error',
      {
        selector: "JSXAttribute[name.name='className'] ConditionalExpression",
        message: 'No ternaries in className. Use aria-* or data-* attributes with Tailwind variants.',
      },
    ],
  },
}
```

Also apply the same `className` rule to `cn(...)` calls and template strings used for classes (extend the selector once the base rule works).

### 13.6 Component size: 200 lines maximum

- Limit: **200 lines per component file** (blank lines and comments not counted), enforced by `max-lines`. Applies to everything in `src/app` (including `_components`) and `src/hooks`.
- Suggested limit for hooks and logic files: 150 lines (warning).
- Exempt: `src/app/_components/ui/` (shadcn primitives), `src/lib/api/generated/`, test files and Maestro flows.
- When a file grows past about 150 lines, split by responsibility, not by arbitrary pieces: extract a subcomponent or a hook (`src/hooks`); constants go in `src/lib/constants.ts`. Do not create `Part2.tsx`, and do not create files for 2 or 3 lines of code.

### 13.7 Folder structure and layers

The web app follows the structure of the sibling project CaseInvestigation (owner, November 1st, 2026), so code is easy to find and there are few tiny files.

| Kind | Folder | Contains | Must not contain |
|---|---|---|---|
| Route | `src/app/**/page.tsx`, `layout.tsx` | Metadata, server data loading, one or a few components | Styling details, rules |
| Route components | `src/app/<route>/_components/` | Components only that route uses; may call hooks | Code shared by other routes |
| Layout | `src/app/_components/layout/` | Header, footer, sidebar; may call hooks (`usePathname`, theme) | Data for one page |
| Shared | `src/app/_components/shared/` | Presentational components: props in, JSX out (PageHeader, DataTable, MoneyText, form fields) | Fetching, TanStack Query, router, `lib/api`, tRPC, server code |
| Primitives | `src/app/_components/ui/` | shadcn components, restyled to the design tokens | App logic |
| Hooks | `src/hooks/` (`use-*.ts`) | Queries, mutations, form state, browser state | JSX |
| Constants and helpers | `src/lib/constants.ts`, `src/lib/utils.ts`, `src/lib/format/` | App name, contact details, page links, nav lists; small helpers; date and money | Components |

```tsx
// src/hooks/use-hotels.ts
export function useHotels(filters: HotelFilters) {
  const query = useQuery({ queryKey: ['hotels', filters], queryFn: () => apiRequest(() => apiClient.GET('/api/v1/hotels')) })
  return { hotels: query.data?.data ?? [], isLoading: query.isPending, errorMessage: query.error?.message ?? null, retry: query.refetch }
}

// src/app/admin/hotels/_components/HotelsList.tsx
const HotelsList = () => {
  const { hotels, isLoading, errorMessage, retry } = useHotels(useHotelFilters())
  if (isLoading) return <HotelsListSkeleton />
  if (errorMessage) return <ErrorState message={errorMessage} onRetry={retry} />
  if (hotels.length === 0) return <EmptyState title="No hotels yet" description="Add the first hotel." />
  return <DataTable caption="Hotels" columns={HOTEL_COLUMNS} rows={hotels} getRowId={(hotel) => hotel.id} empty={...} />
}

export default HotelsList
```

Components are arrow functions (`const Name = () => ...`) with `export default Name` at the end of the file, and are imported by the `@/` alias (`import EmptyState from '@/app/_components/shared/EmptyState'`). Types, constants and helpers stay named exports. ESLint `react/function-component-definition` enforces the arrow functions; shadcn primitives in `_components/ui` keep the CLI's output.

Enforcement: ESLint `no-restricted-imports` for `src/app/_components/shared/**` forbids `@tanstack/react-query`, `next/navigation`, `@/lib/api`, tRPC, server code and hooks folders.

Rules of thumb: do not create a file for 2 or 3 lines of code; keep small helpers, types and constants in the component that uses them, or in `constants.ts` and `utils.ts`. One test file per component or hook, not per helper. Split a component only when it nears 200 lines.

### 13.8 End-to-end tests with Maestro

- **Why Maestro:** flows are readable YAML, and Maestro's own description says it covers Android, iOS and web, so the same style of flow can serve the web app now and the Expo apps later. Maestro CLI is installed with its own script or Homebrew, not through npm; `npm run test:e2e` only wraps the CLI. Document the install in the README and CI.
- **Verify first (M0 spike):** web support is newer than mobile support. In M0, get one flow (the quote request) running locally and in CI against a built app and a test API. Check what Maestro needs (for example a Java runtime), how it selects elements on web (text, accessibility labels or ids), and how it handles file upload and the PWA. If the spike fails, decide on a fallback before building more.
- **Folder:** `.maestro/` with one numbered folder per feature (`01_home/hm01_home_smoke.yaml`), shared pieces in `.maestro/utils/` (for example `login.yaml`), values in `.maestro/env/env` (gitignored, from `env.example`), config in `.maestro/config.yaml` (lists the folders, excludes `pending`).
- **Selectors:** prefer visible text and accessible labels, which also keeps the UI accessible. Agree on an id convention during the spike if text is not enough.
- **Test data:** the API's test environment is seeded with known users (one per role) and known content. Flows never depend on production data.
- **Critical flows:** quote request, login (each role), create quotation, add expense, record payment. Write each flow file before the screens it covers are finished; run the flows at the end of a slice and at milestone end, because they are slower than unit tests.
- **Tag flows** as `smoke` (fast, run on every pull request) or `full` (run at milestone end and nightly).

### 13.9 Review checklist for every slice

- [ ] An approved spec existed before work started
- [ ] Tests were written first and seen failing; each acceptance criterion has a test
- [ ] npm only; `package-lock.json` changed only if dependencies changed (and the spec said why)
- [ ] No `style` prop or attribute
- [ ] No ternary inside `className` or `cn()`; state comes from `aria-*` or `data-*`
- [ ] No nested ternaries; at most one ternary per component JSX
- [ ] Dates only through `formatDate` / `formatCalendarDate` (`May 12th, 2026`); money only through `formatPKR`
- [ ] Every component file is 200 lines or fewer
- [ ] Shared components contain no fetching or router calls; no files for 2 or 3 lines of code
- [ ] Loading, empty and error states exist and are tested
- [ ] Lint, typecheck and tests pass; hooks were not bypassed
- [ ] `docs/PROGRESS.md` updated and spec set to `implemented`

---

## 14. Spec-first workflow

**Rule:** every new task starts with a spec file, written from the owner's template, approved by the owner, before any test or code exists.

- **Required sections (the owner's template):** `spec-template.md`, copied to `docs/specs/_TEMPLATE.spec.md` in each repo. Every spec file must contain these ten sections, with these exact headings and in this order. They are the **minimum, not the maximum**:

```
# {{ title }}
## Goal
## Non-goals
## Acceptance criteria
## Affected modules
## API contract
## Data and transaction behavior
## Authorization behavior
## Error behavior
## Observability behavior
## Test evidence
```

- **Never drop or rename a required section.** If one does not apply, keep the heading and write `Not applicable: <reason>` (for example "API contract" in a mockup spec).
- **Extra sections are welcome** wherever they make the spec clearer (suggestions are listed below the table). Put each extra where it reads best, keep the required sections in their order, and keep `Test evidence` last. Keep the whole spec short.
- **Metadata lines under the title** (they are not sections): `Status: draft | approved | implemented`, `Repo: web`, `Related spec: <id or none>`, and `Approved: <date>` once the owner approves (date written like `May 12th, 2026`). The agent drafts the spec as `draft`; the owner approves by changing the status; only then does the TDD loop start.
- **Location and naming:** `docs/specs/<milestone>-<nn>-<slug>.spec.md`, for example `docs/specs/M3-02-hotels-list.spec.md`. The title line is the ID plus a short title (for example `# M3-02 Hotels list`). The ID appears in the branch name and commit messages.
- **Open questions:** unknowns go in an `## Open questions` section (an extra). The agent asks about them in its reply instead of guessing. The section must be empty (or removed) before the owner approves.
- **Size:** one slice per spec, about ten acceptance criteria at most, one to two pages. Short specs save credits because the agent re-reads them often.
- **Traceability:** number the acceptance criteria (`AC-1`, `AC-2`), each in Given / When / Then form. Every criterion has at least one test, and the **Test evidence** section lists them. Commits mention the spec ID.
- **Test evidence is filled in two steps.** Before coding: a table of `AC`, test level, test file and test name (the plan). After the red step: the command and the failing summary. After the green step: the passing summary, plus the results of lint, typecheck and the full test run. For exempt tasks it says `Tests: n/a (reason)`.
- **Changes:** if behavior must change, update the spec first, then the tests, then the code.
- **Cross-repo work:** the API spec is approved and implemented first; the web spec names it under "API contract" and `Related spec`.

**What each required section means in this repo**

| Required section | What goes in (web repo) |
|---|---|
| Goal | One or two sentences: what the slice delivers and for whom |
| Non-goals | What this slice deliberately does not build (stops scope creep) |
| Acceptance criteria | Numbered `AC-n`, Given / When / Then, each testable |
| Affected modules | Routes and their `_components`, `src/app/_components` (layout, shared, ui), `src/hooks`, `src/lib/constants.ts` and other `lib` files, the approved mockup file |
| API contract | The generated client methods used (operation names, request and response types), query and path parameters, and the API spec this depends on. No hand-written types |
| Data and transaction behavior | Query keys and cache invalidation, pagination and filters kept in the URL, form submit behavior, double-submit protection, optimistic updates (only where safe), what is shown versus recomputed (totals always come from the API) |
| Authorization behavior | Which roles see the route, menu item and buttons; redirect and 403 behavior; a reminder that the API is the real gatekeeper |
| Error behavior | Loading, empty and error states; mapping API field errors to form fields; toast messages; handling of 401, 403, 404, 409 and 429; network failure and retry |
| Observability behavior | Error-tracking events, privacy-friendly analytics events, no personal data in logs, no console errors |
| Test evidence | Planned tests mapped to acceptance criteria, then the red and green results (see above) |

Suggested extra sections for web specs: `Open questions`, `Assumptions`, `Mockup reference` (the approved HTML file), `UI states`, `Dependencies` (the API spec this one needs).

**Writing rules (owner, November 18th, 2026; tightened November 20th, 2026)**

A spec is read by the owner, not only by the agent. It must be short, precise and easy to follow. The template stays as it is: the ten required headings, in order, with `Test evidence` last. These rules limit what goes under each heading.

1. **Length.** 60 to 120 lines of text for the whole spec (blank lines not counted). If it needs more, split the slice. Goal: at most 2 sentences. Each acceptance criterion: at most 3 lines. A section that does not apply: one line, `Not applicable: <reason>`.
2. **Plain words.** Short sentences (about 20 words at most), one idea per bullet, no paragraph longer than 3 lines. Explain a technical term in a few words the first time it appears, or avoid it.
3. **Say it once.** Each fact, rule, message or UI text appears in one place. Other sections point to it ("as AC-3") instead of repeating it.
4. **What, not how.** Write what the person (or the frontend) sees and what the test checks. Leave out function signatures, internal helper names, library internals and lists of every file. Affected modules is one short list of modules, routes and changed files.
5. **Small tables over prose** for endpoints, states, roles and error messages: at most 4 columns, a few words per cell. API contract is one table (API: method and path | request | responses; web: operation | request | answers used).
6. **No research trail.** Library internals, version checks, how something was found and long doc-update lists go in one `Assumptions` line or the notes file (`<id>-notes.md`), not in the spec.
7. **Open questions** in plain words with a real example from the site (a page, a person), the options as A / B / C on one line each, and a recommendation. At most 4 lines per question.
8. **Decisions** are one line each in the spec ("Q1 B: the email is remembered in this browser, never in the URL"). The full question, the owner's words and the reasoning go in the notes file.
9. **Test evidence**: one plan row per criterion with short test names. After the build, give the red and green results as summaries (files, counts, the failing reason), not full logs.
10. **Implementation notes** added after the build: at most 5 bullets. Longer stories go in the pull request.
11. **Final read.** Before stopping, read the spec as the owner would: Goal, acceptance criteria and Open questions must make sense in about 5 minutes without opening the code. Count the lines; trim if over 120.
