# M2-03 Route protection and role menu

Status: draft
Repo: web
Related spec: M2-00 (proxy cookie check, `GET /me`), M2-01 (auth frame, sign out), M2-08 round 2 (mockups `m2-07`, `m2-08`). API: M2-02 (roles guard), M2-10 (admin role, implemented November 18th, 2026).
Drafted: November 24th, 2026

## Goal

Only staff can open `/admin`, only signed-in people can open `/account`, and anyone else sees a friendly 403 page. Staff work inside the approved admin shell (icon rail sidebar and topbar) whose menu shows only the items their role may use.

## Non-goals

- The dashboard content (M2-04), the leads pages (M2-05), staff pages (M2-06) and the profile page (M2-07). `/admin` gets a page title only.
- Menu items for later milestones: the menu shows built pages only, never greyed-out items (M2-08 Q7).
- The `/q/[token]` page (M4); `robots.txt` already keeps `/q/` out of search.
- Any API change. Hiding a menu item is not security: the API answers 403 to a role that may not act.

## Acceptance criteria

AC-1 Signed out
Given a visitor with no session (or an expired one)
When they open any `/admin` or `/account` page
Then they land on `/login?next=<that page>`, and after signing in they come back to it (M2-01 AC-2).

AC-2 Customer on `/admin`
Given a signed-in customer
When they open any `/admin` page
Then the 403 page shows in the auth frame (UI states), with status 403 and nothing from the admin shell.

AC-3 Staff in the shell
Given a signed-in staff member of any of the five staff roles
When they open `/admin`
Then the admin shell from `m2-07` shows: sidebar with logo and "Admin", the menu (AC-4), and the topbar (AC-5).

AC-4 Role menu
Given the menu table under Authorization behavior
When a staff member's shell renders
Then the menu lists only the built items their role may open, the current one marked `aria-current="page"` (nested pages too).

AC-5 Topbar
Given the admin shell
When it renders
Then the topbar shows the page title, the theme toggle, "View website" (to `/`) and a user menu with name, email, role badge, "Profile" and "Sign out"; Sign out opens `/login`.

AC-6 Sidebar sizes
Given the shell from 1024 px
When "Expand menu" or "Collapse menu" is pressed
Then the rail shows or hides the labels and keeps that choice on the next page; below 1024 px an "Open menu" button opens the menu as a sheet (Escape closes it, focus returns).

AC-7 Staff without the role
Given a page limited to some roles (the first are Leads in M2-05 and Staff in M2-06)
When a staff member outside those roles opens it by URL
Then the 403 page shows inside the admin shell (UI states) with status 403.

AC-8 `/account`
Given any signed-in person, customer or staff
When they open an `/account` page
Then it renders in the public site frame (header and footer); no role is checked.

AC-9 `/403` and noindex
Given the `/403` route, or any `/admin` or `/account` page
When it renders
Then it carries `noindex`; `/403` shows the frame for the person's role (AC-2 or AC-7), and a signed-out visitor goes to `/login`.

AC-10 Admin role label
Given the regenerated API client with the `admin` role
When an admin's role badge shows (admin user menu, public account menu)
Then it reads "Admin".

## UI states

| Who | 403 frame | Text and actions |
| --- | --- | --- |
| Staff | Admin shell | "Error 403", "You do not have access to this page", "Your role, Sales, cannot open it. If you need it for your work, ask the Turaco admin." "Back to the dashboard" |
| Customer | Auth frame | Same heading, "You are signed in as amna@example.com, a customer account. This page is for the Turaco team." "Go to the home page", "Sign in with another account" (signs out, then `/login`) |

## Affected modules

- Routes: `src/app/admin` (layout, placeholder page, `_components` for sidebar, topbar, user menu and 403), `src/app/(public)/account` (layout guard), `/403`.
- `src/app/_components/ui`: shadcn Sidebar and Tooltip from the CLI (Tests: n/a, primitives).
- `src/lib/constants.ts` (admin menu with roles per item), `src/lib/auth` (`ROLE_LABELS` gains Admin).
- Generated client from `npm run generate:type` (Tests: n/a, generated); `next.config.ts` if Q1 A.
- Mockups `m2-07` (shell, layout A) and `m2-08` (403), reference only. One Maestro flow in `.maestro/10_auth`.

## API contract

| Operation | Request | Answers used |
| --- | --- | --- |
| `GET /api/v1/me` (server, cookie forwarded) | none | 200 `MeResponseDto` (`name`, `email`, `role` with `admin`); 401 = signed out; other = error page |
| Better Auth `signOut` (`/api/auth`) | none | success or failure toast (M2-01) |

## Data and transaction behavior

- The proxy checks only that the session cookie exists (M2-00). The layouts ask `GET /me` once per request, never cached.
- A role change by the super admin applies on the staff member's next page load (the API reads the role each request).
- The rail's open or closed choice is kept in a browser cookie (shadcn default); nothing else is stored.

## Authorization behavior

| Menu item (route) | Super admin | Admin | Sales | Operations | Accounts |
| --- | --- | --- | --- | --- | --- |
| Dashboard (`/admin`) | yes | yes | yes | yes | yes |
| Leads (`/admin/leads`, shown from M2-05) | yes | yes | yes | no | no |
| Staff (`/admin/staff`, shown from M2-06) | yes | no | no | no | no |

Customers have no admin menu (AC-2). The API stays the real gatekeeper.

## Error behavior

| Case | What the person sees |
| --- | --- |
| API down or 5xx on `GET /me` | Error page "We could not reach the server. Please try again in a minute." (the M2-01 text) with "Try again"; never a false sign-out or a login loop |
| 401 on `GET /me` (stale or revoked cookie, deactivated account) | As signed out (AC-1) |
| Role may not open the page | 403 page (AC-2, AC-7) |
| Sign out fails | M2-01 toast "We could not sign you out. Please try again." and the person stays |

## Observability behavior

`GET /me` failures keep the M2-00 log line (status only). No names, emails or roles in logs; no console errors.

## Assumptions

- The web's `openapi.json` predates API M2-10 (no `admin` role yet); `npm run generate:type` is the first step.
- The shadcn Sidebar needs no new npm package (`radix-ui` is installed); if the CLI asks for one, the build stops and asks.

## Open questions

- **Q1. Address on a 403.** Bilal (Operations) types `/admin/leads`. A: the address stays `/admin/leads` and the 403 shows there (status 403; needs Next.js's experimental `authInterrupts` switch). B: he is sent to `/403` (address changes, status 200). Recommendation: A, Back and refresh behave as expected and crawlers get a real 403.
- **Q2. Placeholder `/admin`.** Merging deploys, so staff will see `/admin` before M2-04. A: the shell with the title "Dashboard" and "Good morning, <name>". B: build M2-03 and M2-04 on one branch and merge together. Recommendation: A, it keeps the slices small.
- **Q3. Command palette (Ctrl K).** It is in layout A, but needs a new package (`cmdk`, shadcn Command) and has one to three items in M2. A: add it in M3 when the menu grows. B: build it now with `cmdk`. C: build now without a package. Recommendation: A.
- **Q4. Maestro flow.** A: one flow "signed out `/admin` opens `/login`" now; the role flows wait for the M2 thorough test (M2-01 Q7). B: no Maestro flow in this slice. Recommendation: A.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Layout, E2E | no session or 401 redirects with `next`; Maestro `/admin` to `/login` (Q4) |
| AC-2 | Layout | customer gets the auth-frame 403 and no sidebar |
| AC-3 | Layout | each staff role gets the shell with name and role |
| AC-4 | Component | menu per role from the table; `aria-current` on nested pages |
| AC-5 | Component | topbar items; Sign out calls the client and opens `/login`; failure toast |
| AC-6 | Component | expand and collapse labels; sheet opens, Escape closes, focus returns |
| AC-7 | Unit, component | a role outside a page's list gets the in-shell 403 with its role name |
| AC-8 | Layout | customer and staff both render the site frame; signed out redirects |
| AC-9 | Page, unit | `/403` per role and signed out; `noindex` on admin, account and `/403` metadata |
| AC-10 | Unit, component | `ROLE_LABELS.admin` is "Admin"; both menus show it |
