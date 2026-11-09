# M0-16 Requirements alignment with the API (November 2026)

Status: implemented
Approved: November 9th, 2026
Repo: web
Related spec: API `M0-09-requirements-alignment-with-web` (same decisions, API side); API follow-up `M1-08-public-listing-and-quote-parity`
Tests: n/a (documentation only; no code, configuration or mockup changes in this slice)

## Goal

Bring the web requirements, milestones, reference files and progress in line with the API repo and with the owner's decisions of November 9th, 2026, so the remaining M1 slices and M2 to M7 are specified from one source that matches what the API builds.

## Non-goals

- No code, test, configuration, dependency or generated-client change. `npm run generate:type` happens in M1-01 as planned.
- No mockup edit (`docs/design/mockups` changes only in a mockup task). Mockup follow-ups are listed under "Follow-up slices".
- No change to the engineering standards (sections 12 to 14) beyond correcting stale paths.

## Owner decisions recorded (November 9th, 2026)

| #  | Decision                                                                                                                                                                                                                                                                                                                                                                                                   |
| -- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1 | **The API owns auth.** Better Auth runs in NestJS on Neon (Prisma): users with roles, sessions, accounts and staff invites. The web uses the Better Auth client only. Next.js rewrites `/api/auth/*` and logged-in `/api/v1/*` calls to the API, so the session cookie stays first-party on the web domain (Vercel and Render are different sites). Web shape follows CaseInvestigation: `middleware.ts` checks the cookie, layouts read the session through `GET /me`, menus come from the role (the API still enforces it). Drizzle and SQLite leave the web in M2. |
| D2 | **Hotel room types are public and optional.** Hotel cards (hotels list and destination page) carry their room types (id, name, capacity). The room type select keeps "Let us choose"; a hotel request needs a hotel, rooms and dates, and the room type is optional.                                                                                                                                       |
| D3 | **Hotel and vehicle cards carry `images[]`**, and the destination page's hotels use the same card data as `/hotels` (API decision of November 8th, 2026, now scheduled).                                                                                                                                                                                                                                 |
| D4 | **Mockup details get API fields:** an optional caption on every image (viewer label and alt text), timed stops per itinerary day, best-season months (best, possible, closed) for the 12-month strip with the "May–Sep" text built from them, travel tips as a list, and a sort order on attractions. Staff enter them in M3.                                                                              |
| D5 | **Operations** reads leads, quotations, booking requests and reviews, and has no access to payments.                                                                                                                                                                                                                                                                                                      |
| D6 | **Vendor cost:** rates keep one customer sell price (the public "From" price) and get an optional cost price that only the super admin (owner) reads or writes.                                                                                                                                                                                                                                            |
| D7 | **In-app notifications move to after launch.** M5 drops the notifications area; customers see statuses on their quotes and bookings pages.                                                                                                                                                                                                                                                                |

Agent defaults (no owner question needed; the owner can overrule when approving): `type=scheduled` or `flexible` also returns trips of type `both`; the trips list can sort by next departure (fixed departures first); the site uses the API's enum values with no mapping for the mockups' short values; filter chip counts are counted on the web from the list (at most 50 rows) in M1; the destination card's "Every Thursday" badge comes from its trips; the "Group trip / Private trip" label, the map district and departure notes are dropped; the quote form's "Other countries" option opens a country code input; date-only fields (`2026-05-12`) are shown with `formatCalendarDate`.

## Acceptance criteria

AC-1 (Auth)
Given `docs/requirements-full.md` (decisions, section 3 tech stack, M2), the M2 milestone and `docs/reference/tech-stack.md`,
When a reader looks up how login works,
Then they find D1: the API's Better Auth, the web as client only with rewrites for `/api/auth/*` and logged-in `/api/v1/*`, the session from `GET /me`, and Drizzle/SQLite removed in M2; AGENTS.md's stack line says the same.

AC-2 (M1 public pages)
Given the M1 section of `requirements-full.md` and the M1 milestone,
When a reader compares them with the approved mockups,
Then they list D2 to D4, the agent defaults above, the departure prefill rule (the URL's trip slug and date resolve to `tripId` and `departureId`; without a match the form sends `travelStartDate` with a hint), the add-on note and the 429 ("too many requests") message on the thank-you and error states, and the duplicate acceptance criterion; both files say the same.

AC-3 (Content panels)
Given the M3 section and milestone,
When a reader looks up the forms,
Then the trip form has best season and card note; images have captions; itinerary days have timed stops; destinations have season months, a travel tips list and ordered attractions; hotels show room types; rates have an owner-only cost price (D6).

AC-4 (Roles and routes)
Given section 4 (`docs/reference/roles-and-routes.md`) and section 9,
When a reader compares them with API section 7,
Then operations matches D5, accounts matches the API matrix (no reviews), and the route map lists every milestone route: `/privacy`, `/terms`, `/403`, `/accept-invite`, `/admin/leads/new`, `/admin/leads/[id]`, `/admin/quotations/new`, `/admin/quotations/[id]`, `/account/quotes/[id]`, `/account/bookings/[id]`, `/account/itineraries`, `/admin/audit-log`.

AC-5 (Later milestones)
Given the M2, M4, M5, M6 and M7 sections and milestones,
When a reader looks for each web feature's endpoint,
Then each one names an API endpoint planned in the API docs (dashboard counts, invite accept, staff options for assignment, quotation duplicate, booking request detail, itineraries, expense categories, payment WhatsApp text, audit log), the M5 notifications area is gone (D7), and "advance and installments" means the payments list with a running balance.

AC-6 (Stale text)
Given `requirements-full.md` decisions and sections 3 and 5,
When a reader checks them against the repo,
Then decision 11 no longer says "No mockups exist yet", section 3's data fetching row matches "components may call hooks", and section 5 points to `docs/reference/project-structure.md` (the CaseInvestigation structure) instead of `features/`, `components/`, `.agents/skills` and `e2e/maestro`.

AC-7 (Progress)
Given `docs/PROGRESS.md`,
When a reader opens Next,
Then it says the API has finished M1-01 to M1-07, that API M1-08 must land before the hotels, transport, destination and quote pages (they need D2 to D4), lists the mockup follow-up, and records D1 to D7 under Decisions.

AC-8 (One source of truth)
Given `requirements-full.md` and its extracts (`docs/reference/*.md`, `docs/milestones/*.md`),
When their shared sections are compared line by line (ignoring table padding),
Then they say the same thing.

## Affected modules

Documentation only: `AGENTS.md` (stack line), `docs/requirements-full.md`, `docs/milestones/M1` to `M7`, `docs/reference/roles-and-routes.md`, `docs/reference/tech-stack.md`, `docs/reference/overview-and-decisions.md`, `docs/PROGRESS.md` and this spec.

## API contract

Not applicable in this slice: no endpoint is called. The contract the docs now expect is in API spec `M0-09` and is built in API `M1-08` (public cards, room types, captions, stops, months, tips, attraction order, `both` filter, next-departure sort) and in the API M2 to M7 slices.

## Data and transaction behavior

Not applicable: documentation only.

## Authorization behavior

Not applicable in this slice. Documented for later: D1 (the API enforces roles; the web reads the role from `GET /me` only to show menus) and D5.

## Error behavior

Not applicable in this slice. Documented for later: the quote and contact forms show a message for 429; the duplicate (409) copy stays as approved.

## Observability behavior

Not applicable in this slice.

## Follow-up slices

- API `M1-08-public-listing-and-quote-parity` (before web M1-03 to M1-06).
- Web mockup task: thank-you add-on note, 429 state, "Other countries" code input, "Let us choose" room type; remove the group/private label, map district and departure notes.
- Web M1-01 to M1-07 as planned; web M2 auth per D1.

## Test evidence

Tests: n/a (documentation only). Prettier is not run on `docs` or `AGENTS.md` (excluded in `.prettierignore`).

| AC          | Check                                                                                                                                                                                            | Result                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| AC-1        | Decision 23, section 3 auth row, M2 milestone (feature line, slice `M2-00`), AGENTS.md stack and tRPC lines, `docs/reference/deployment.md` known limits                                         | Pass (November 9th, 2026) |
| AC-2        | M1 milestone and section 7 M1: D2 to D4, agent defaults, departure prefill, add-on note, 429 message, duplicate criterion, API `M1-08` dependency on slices `M1-03` to `M1-06`                  | Pass (November 9th, 2026) |
| AC-3        | M3: best season and card note, captions, timed stops, season months, tips list, attraction order, room types, owner-only cost price                                                            | Pass (November 9th, 2026) |
| AC-4        | Section 4 operations and accounts rows; section 9 lists every route named in AC-4                                                                                                               | Pass (November 9th, 2026) |
| AC-5        | M2 dashboard and `/accept-invite`, M4 staff options and duplicate, M5 itineraries route, lead match and notifications removed, M6 categories note and payment list, M7 audit log and request id | Pass (November 9th, 2026) |
| AC-6        | Decision 11, section 3 data fetching row, section 5 now equals `docs/reference/project-structure.md`                                                                                             | Pass (November 9th, 2026) |
| AC-7        | `docs/PROGRESS.md` Next (API M1-01 to M1-07 done, M1-08 dependency, mockup follow-up) and Decisions                                                                                              | Pass (November 9th, 2026) |
| AC-8        | Script comparing every extract (`docs/reference/*.md`, `docs/STANDARDS.md`, `docs/specs/README.md`) and every milestone body with `requirements-full.md`, ignoring table padding: no differences | Pass (November 9th, 2026) |

Also brought back in line by AC-8: sections 2, 5, 10, 11, 13 and 14 of `requirements-full.md` had kept older text (the `features/` structure, `.agents/skills`, `e2e/maestro`, decision 20) that the extracts had already replaced.
