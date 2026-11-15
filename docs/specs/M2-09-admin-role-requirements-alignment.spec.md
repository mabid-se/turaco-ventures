# M2-09 Admin role and lead visibility: requirements alignment (web)

Status: implemented
Repo: web
Related spec: API `M2-09-admin-role-requirements-alignment` (same decision, API side); web `M2-08-m2-mockups` (Decisions Q10 and Q11, where the owner made it); precedent `M0-16-requirements-alignment-with-api`
Drafted: November 16th, 2026
Approved: November 16th, 2026 (owner)
Implemented: November 16th, 2026
Revision 1 (owner, November 16th, 2026): also align vendor bank accounts (decision 33 in the API, web decision 30; built in API M3-01b) and the settled auth production setup (Render `BETTER_AUTH_URL` on the web origin since November 16th, 2026) in the requirements of both repos. See "Revision 1 evidence" under Test evidence.
Tests: n/a (documentation only; no code, configuration, mockup or generated-client change in this slice)

## Goal

Write the owner's decision of November 16th, 2026 into the web requirements, so every later slice (M2-03 menus and guards, M2-05 leads inbox, M3 to M6) is specified with it: a new **Admin** role (a manager without the owner's powers), sales who see and manage only the leads assigned to them, assigning limited to the super admin and admins, and no lead access for operations and accounts.

## Non-goals

- No code. The role-aware menu and guards are M2-03; the leads inbox is M2-05; the client gains the role when the API slice ships and the web runs `npm run generate:type`.
- No mockup edit. M2-08 already carries the Admin column and the role switch.
- No API change. The API side is its own alignment spec and a later code slice (API `M2-10-admin-role-and-lead-visibility`, suggested id).
- No change to the other roles' rights outside leads.

## Acceptance criteria

AC-1 Decision recorded
Given `docs/requirements-full.md` section 2 and its extract `docs/reference/overview-and-decisions.md`
When the owner reads the decision table
Then both carry decision 29 (owner, November 16th, 2026) with the Admin role, the lead visibility rule and the API decision number (32), and decision 26's lead part is marked as changed by 29 (operations keeps read access to quotations, booking requests and reviews, but no longer reads leads).

AC-2 Roles table
Given `docs/requirements-full.md` section 4 and `docs/reference/roles-and-routes.md`
When the owner reads the roles table
Then it has an Admin row ("Leads and quotations for everyone, assigns leads; read-only on content, vendors, trip runs, payments, expenses and reports; reviews like sales; reads the audit log; no staff management, cost prices or vendor bank accounts"; typical user: office manager), Sales reads "Leads assigned to them, quotations; ...", Operations and Accounts no longer list leads, and the note "The UI hides what a role cannot use, but the API is the real gatekeeper" stays.

AC-3 Who grants the role
Given the same files and the M2 milestone
When the owner looks for who can make someone an admin
Then they read that only the super admin invites or promotes an admin, and that staff accounts still come only from invites.

AC-4 M2 milestone
Given `docs/milestones/M2-authentication-and-admin-shell.md` and the matching part of section 7 of `docs/requirements-full.md`
When the owner reads the features
Then the leads inbox line says sales see only their own leads and the super admin and admins see all and assign; the role-aware sidebar line names the six roles; the acceptance list adds "a sales user cannot open a lead assigned to someone else" and "only the super admin and admins can assign a lead".

AC-5 Later milestones
Given section 7 of `docs/requirements-full.md` and the M3 to M6 milestone files
When a later slice is planned
Then each role-dependent feature names what Admin gets (read-only content, vendors and trip runs in M3 and M6; quotations full in M4; booking requests like sales in M5; payments, expenses and reports read-only in M6), and M4's "add lead" line says the staff form requires the phone (M2-08 Q3).

AC-6 Progress
Given `docs/PROGRESS.md`
When the owner reads "Next"
Then the API dependency line names the API code slice and this spec, and "Decisions and known issues" lists decision 29.

## Affected modules

- `docs/requirements-full.md`: section 2 (decision 29; note on 26), section 4 (roles table), section 7 (M2 and the role lines of M3 to M6), section 9 only if a route changes (none expected).
- `docs/reference/overview-and-decisions.md`, `docs/reference/roles-and-routes.md` (extracts, kept identical to the full document).
- `docs/milestones/M2-authentication-and-admin-shell.md`; the role lines of `M3` to `M6` milestone files.
- `docs/PROGRESS.md`.
- Not touched: code, tests, `docs/design/mockups`, `docs/specs` other than this file, the API repo (its own spec).

## API contract

Not applicable: no endpoint changes here. The API code slice will add `admin` to the role enum (`MeResponseDto.role`, staff and invite DTOs) and scope `GET /admin/leads`, `GET /admin/leads/{id}`, `PATCH /admin/leads/{id}` and `GET /admin/dashboard`; the web picks those up through the generated client.

## Data and transaction behavior

Not applicable: documentation only.

## Authorization behavior

The decision this spec writes down (owner, November 16th, 2026), as the role matrix will read in both repos (C create, R read, U update, D archive or delete, - no access):

| Feature | Super admin | Admin (new) | Sales | Operations | Accounts | Customer |
| --- | --- | --- | --- | --- | --- | --- |
| Staff and roles | CRUD | - | - | - | - | - |
| Destinations, trips, hotels, vehicles | CRUD | R | R | CRUD | R | - |
| Vendors and rates (cost price: super admin only) | CRUD | R | R | CRUD | R | - |
| Vendor bank accounts | RU | - | - | R | RU | - |
| Leads | CRUD, assigns | CRUD, assigns | CRUD on leads assigned to them; cannot assign | - | - | - |
| Quotations | CRUD | CRUD | CRUD on quotations of leads assigned to them (Q3) | R | R | R (own only) |
| Booking requests | CRUD | CRU | CRU | CRU | R | CR (own only) |
| Reviews | CRUD (moderate) | RU (moderate) | RU (moderate) | R | - | CR (own); U and D own while pending |
| Trip runs | CRUD | R | R | CRUD | R | - |
| Expenses | CRUD | R | - | CRU (own entries; no delete) | CRUD | - |
| Payments | CRUD | R | R | - | CRUD | R (own only) |
| Reports | R | R | - | R (trip level) | R | - |
| Audit log | R | R | - | - | - | - |

Only the super admin invites or promotes an admin. The UI reflects these rights; the API enforces them.

## Error behavior

Not applicable: documentation only.

## Observability behavior

Not applicable: documentation only.

## Assumptions

- "Admin" is a new sixth role, not a flag on sales: it needs its own menu and permissions.
- Assignees stay the staff who work leads: sales, admins and the super admin (API M2-08's eligible list gains `admin`).
- Operations keeps reading quotations, booking requests and reviews (decision 26 changes only for leads).

## Decisions (owner, November 16th, 2026)

- Q1 Reviews: admins moderate reviews like sales (RU, moderate).
- Q2 Audit log: admins read it too (R), with the super admin; nobody else.
- Q3 Quotations follow the lead: sales create, read, update and archive only the quotations of leads assigned to them; the super admin and admins see and manage all. Operations and accounts keep read access to quotations (unchanged).
- Q4 Who a new lead is assigned to: a lead added by sales is assigned to that sales person automatically (admins and the super admin can reassign it later); a lead added by an admin or the super admin starts unassigned, or they pick the assignee while adding it; a website lead (quote or contact form) starts unassigned until an admin or the super admin assigns it.

## Open questions

None. All answered on November 16th, 2026 (see Decisions).

## Test evidence

Tests: n/a (documentation only). Evidence when done: the list of changed files, a `grep` for the role tables showing the Admin row in `requirements-full.md` section 4 and `roles-and-routes.md` (identical), decision 29 in both decision tables, and `npm run format:check` (docs are excluded from Prettier, so this only confirms nothing else changed).

| AC | Check |
| --- | --- |
| AC-1 | Decision 29 in section 2 and `overview-and-decisions.md`; note on 26 |
| AC-2 | Admin row and changed Sales, Operations, Accounts rows in section 4 and `roles-and-routes.md` |
| AC-3 | "Only the super admin invites or promotes an admin" in section 4 and the M2 milestone |
| AC-4 | M2 milestone and section 7 M2 lines changed as listed |
| AC-5 | Admin named in the role lines of M3 to M6; M4 add-lead phone required |
| AC-6 | `PROGRESS.md` Next and Decisions lines |

Done (November 16th, 2026):

| AC | Result |
| --- | --- |
| AC-1 | Decision 29 added after 28 in `requirements-full.md` section 2 and `reference/overview-and-decisions.md` (identical rows); decision 26 ends "Leads changed by decision 29: operations no longer reads leads." in both |
| AC-2 | Section 4 and `reference/roles-and-routes.md`: new Admin row (office manager), Sales "only the leads assigned to them and those leads' quotations", Operations and Accounts "no leads (decision 29)"; the two tables are identical (`diff`) |
| AC-3 | "Only the super admin invites staff or changes a role, including making someone an admin" under the roles table (both files); M2 staff line "assign role (including admin)" |
| AC-4 | M2 (`requirements-full.md` section 7 and the milestone file): sidebar line names the five staff roles, leads inbox line carries the visibility rule, dashboard "for sales, only their own leads", new acceptance line on sales and assigning |
| AC-5 | M3 "Sales and admin roles see these panels read-only"; M4 add-lead line (phone required, Q4 assignment) and the "Quotations follow their lead" line; M5 review moderation by the super admin, admins and sales; M6 expenses "(admins read only)" and the report line; each in `requirements-full.md` and its milestone file |
| AC-6 | `PROGRESS.md`: the API dependency line names this spec and API `M2-10-admin-role-and-lead-visibility`; decision 29 under "Decisions and known issues" |

Changed files: `docs/requirements-full.md`, `docs/reference/overview-and-decisions.md`, `docs/reference/roles-and-routes.md`, `docs/milestones/M2` to `M6`, `docs/PROGRESS.md`. Docs are excluded from Prettier here (`.prettierignore`).

Revision 1 evidence (November 16th, 2026):

| Change | Files |
| --- | --- |
| Decision 30 (vendor bank accounts, API decision 33) after 29, identical in both decision tables | `requirements-full.md` section 2, `reference/overview-and-decisions.md` |
| Roles table: Operations reads vendor bank accounts, Accounts edits them, Sales and Admin never see them; identical in both files | `requirements-full.md` section 4, `reference/roles-and-routes.md` |
| M3 vendor page line: bank accounts and mobile wallets, who edits and who reads, the API routes | `requirements-full.md` section 7, `milestones/M3-content-panels.md` |
| Decisions and known issues line | `PROGRESS.md` |

The auth production part needed no web requirement change: `docs/reference/deployment.md` (M2-00) already names the web origin, the Render values and the redirect URIs.
