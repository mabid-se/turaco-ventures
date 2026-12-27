# Milestones (turaco-web)

One file per milestone. Attach only the milestone you are working on (plus the reference files it lists). Every task inside a milestone starts with a spec in `docs/specs/` (see `docs/specs/README.md`).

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
| M8        | Interactive experience                | Scroll motion, parallax and delight details (web only, after launch)            |
| M9 | Owner requests (December 2026) | Trip costing, readable ids, Google Contacts, gallery, web fixes; recorded, not started |

| Milestone | File                                          |
| --------- | --------------------------------------------- |
| M0        | `M0-foundations.md`                           |
| M1        | `M1-public-website-and-lead-capture.md`       |
| M2        | `M2-authentication-and-admin-shell.md`        |
| M3        | `M3-content-panels.md`                        |
| M4        | `M4-leads-and-quotations.md`                  |
| M5        | `M5-customer-account-and-booking-requests.md` |
| M6        | `M6-trip-operations-and-finance.md`           |
| M7        | `M7-hardening-and-launch-polish.md`           |
| M8        | `M8-interactive-experience.md`                |
| M9 | `M9-owner-requests.md` |

**Section numbers in the milestone files** (for example "section 10" or "section 13.8") refer to `docs/requirements-full.md`. The same content lives in:

| Full-document section                      | File                                       |
| ------------------------------------------ | ------------------------------------------ |
| 1, 2 (overview, decisions and assumptions) | `docs/reference/overview-and-decisions.md` |
| 3 (tech stack)                             | `docs/reference/tech-stack.md`             |
| 4, 9 (users and roles, route map)          | `docs/reference/roles-and-routes.md`       |
| 5 (project structure and conventions)      | `docs/reference/project-structure.md`      |
| 8 (cross-cutting requirements)             | `docs/reference/cross-cutting.md`          |
| 10 (mockup brief)                          | `docs/reference/mockup-brief.md`           |
| 11 (open items to verify)                  | `docs/reference/open-items.md`             |
| 13 (engineering standards)                 | `docs/STANDARDS.md`                        |
| 14 (spec-first workflow)                   | `docs/specs/README.md`                     |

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
| M8        | Web only                                                       |                                                  | Scroll motion and delight details after launch (owner, November 28th, 2026); the API needs no change                                                         |

**Exceptions where the web may go first:** HTML mockups and the design system (they are reference files, not code), pure UI components that need no data (shared components, layouts), and static content pages.

**Hand-over between the repos (3 commands):**

1. API repo: `npm run openapi:export`, commit `openapi.json`.
2. Web repo: `npm run generate:type` (copies `../turaco-ventures-api/openapi.json` to `openapi/openapi.json`, then writes `src/lib/api/generated/schema.d.ts`). To try API changes before they are exported and committed, `npm run generate:local` reads the running local API (`http://localhost:4000/api/docs-json`); run `generate:type` again before committing.
3. Web repo: commit both files with the feature.

The web repo keeps its own committed copy of `openapi.json`, so it builds without the API repo and agents never need access to the other repo. Specs record the link: the web spec lists the API spec under "Related spec" and "API contract".
