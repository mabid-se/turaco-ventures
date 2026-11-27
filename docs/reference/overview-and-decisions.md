<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 1. Overview

Turaco Ventures sells domestic tourism: school, college and university trips, plus family, honeymoon and corporate trips. It also sells transport bookings and hotel bookings, buying from outside vendors (hotels and transporters) who do NOT use the system.

The web app has three audiences:

1. **Public visitors** browse destinations, trips, transport and hotels, and submit a quote request (guests allowed, login optional).
2. **Customers** (logged in) see their quotes, itineraries and payment history, and submit booking requests.
3. **Staff** (admin side, role-based) manage destinations, trips, transport, hotels, vendors, leads, quotations, trip expenses and customer payments.

All customer payments happen offline for now. The app only RECORDS them.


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
| 34 | Premium, modern experience (owner, November 26th, 2026; web only): guests, customers and staff should enjoy the app; not a conventional admin look; searchable dropdowns for every select and smooth transitions that respect reduced motion. Written into DESIGN.md by web `M2-12-premium-ux-direction`, which also refreshes the earlier mockups. | Decided; web M2-12 implemented November 28th, 2026 (DESIGN.md and mockups); the app motion is web M8-02 (decision 37) |
| 35 | Profile and avatars (owner, November 26th, 2026; from the web's M2-08 round 4 review; API decision 37; API spec M2-14): the profile holds name, phone, an optional second phone, city, preferred contact (WhatsApp or call), an emergency contact (name and phone) and date of birth, and shows read-only the verified email, member since, last sign-in and the sign-in methods; a new password is typed twice. Wherever a person appears (menus, lists, assignees, notes), the avatar shows their photo when there is one (the Google or Facebook picture), otherwise the first letters of their first and last names. Personal stats stay on the dashboard (M4-08), not on the profile. | Decided; API M2-14, then web M2-07 |
| 36 | Interactive experience (owner, November 28th, 2026; web only): pages should feel alive while people scroll, with parallax and moving content, "not too much and not shaky". M2-12 keeps the calm base for now; the richer motion is its own milestone after launch, M8 (`docs/milestones/M8-interactive-experience.md`). | Decided; web M8, after M7 |
| 37 | App motion with M8 (owner, November 28th, 2026; web only): M2-12 is design docs and mockups only. The motion on the screens built so far moves from `M2-14-motion-on-built-screens` to M8 as `M8-02-motion-on-built-screens`, so each component is changed once, together with the richer motion. Screens built from M2-05 on add their motion in their own slice (DESIGN.md "Motion"). Until M8 the live site has the shadcn open and close motion only. | Decided; web M8-02 |
