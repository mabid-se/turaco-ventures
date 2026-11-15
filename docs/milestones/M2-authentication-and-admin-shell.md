# M2 - Authentication and admin shell

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M1 |
| Counterpart | `turaco-api` milestone M2 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/roles-and-routes.md`, `docs/reference/cross-cutting.md`, `docs/reference/mockup-brief.md` (batch 2) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M2-00-auth-client-and-rewrites`: Better Auth client against the API, Next.js rewrites for `/api/auth/*` and logged-in `/api/v1/*`, session from `GET /me`, remove Drizzle/SQLite (decision 23)
- `M2-01-auth-pages`: login, register, forgot and reset password, email verification, accept invite
- `M2-02-social-login`: Google and Facebook
- `M2-03-route-protection-and-role-menu`: /admin and /account guards, 403 page, role-aware sidebar
- `M2-04-admin-dashboard-v1`
- `M2-05-website-leads-inbox`: list, detail, status, notes
- `M2-06-staff-management`: invite, role, deactivate (super admin)
- `M2-07-profile-page`

---

**Goal:** Staff can sign in and see incoming leads; customers can create accounts.

**Features covered**
- Login and register pages: Email + password, Google, Facebook (Better Auth)
- Forgot/reset password, email verification flow
- Session handling, logout, "remember me"
- Route protection: `/admin/*` requires a staff role; `/account/*` requires login; unauthorized users see a friendly 403 page
- Role-aware admin sidebar (menu items shown per role: super admin, admin, sales, operations, accounts; decision 29)
- Auth runs in the API (owner, November 9th, 2026; decision 23): the web uses the Better Auth client only. Next.js rewrites `/api/auth/*` and logged-in `/api/v1/*` calls to the API so the session cookie stays on the web's own domain; `middleware.ts` checks that the cookie exists, layouts read the user and role from `GET /me` (the CaseInvestigation pattern), and Drizzle/SQLite leave the web
- Admin dashboard (v1): counts from `GET /admin/dashboard` (for sales, only their own leads) of new leads, open quotations, upcoming trip runs (numbers can be placeholders until later milestones)
- **Website leads inbox:** list of leads submitted through the public form, with status and search (read, change status, add note). Sales see only the leads assigned to them; the super admin and admins see every lead and assign it; operations and accounts have no lead access (decision 29)
- Staff management (super admin only): invite staff by email (the invited person sets a password on `/accept-invite`), assign role (including admin), deactivate
- Profile page for any logged-in user (name, phone, change password)
- Optional: when a logged-in customer submits the quote form, the lead is linked to their account

**Routes**
`/login`, `/register`, `/forgot-password`, `/reset-password`, `/accept-invite`, `/admin`, `/admin/leads`, `/admin/leads/[id]`, `/admin/staff`, `/account/profile`, `/403`

**Acceptance criteria**
- Each role sees only its allowed menu items
- A sales user cannot open a lead assigned to someone else, and only the super admin and admins can assign a lead
- A customer cannot open `/admin` by typing the URL
- Google and Facebook login work in production (apps configured by the owner)
- Super admin can create a staff user and that user logs in with the assigned role
