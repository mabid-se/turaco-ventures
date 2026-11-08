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
| 11 | No mockups exist yet. The AI coding agent creates them as static HTML files inside this repo (`docs/design/mockups/`), following section 10. They are reference material and are never deployed. | Decided |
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
