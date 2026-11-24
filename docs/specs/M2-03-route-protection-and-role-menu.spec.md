# M2-03 Route protection and role menu

Status: implemented
Repo: web
Related spec: M2-00 (proxy cookie check, `GET /me`), M2-01 (auth frame, sign out), M2-08 round 2 (mockups `m2-07`, `m2-08`). API: M2-02 (roles guard), M2-10 (admin role, implemented November 18th, 2026).
Drafted: November 24th, 2026. Q1 to Q5 answered by the owner the same day (Decisions).
Approved: November 24th, 2026
Built: November 24th, 2026 (branch `M2-03-RouteProtection-RoleMenu`); merged in pull request #49 after CI passed.
Implemented: November 24th, 2026 (owner browser check on the live site and accessibility audit, below).
Notes: `docs/specs/M2-03-route-protection-and-role-menu-notes.md` (the questions and the owner's answers)

## Goal

Only staff can open `/admin`, only signed-in people can open `/account`, and anyone else is sent to a friendly 403 page. Staff work inside the approved admin shell (icon rail sidebar, topbar, command palette) whose menu shows only the items their role may use.

## Non-goals

- The dashboard content (M2-04), the leads pages (M2-05), staff pages (M2-06) and the profile page (M2-07). `/admin` gets a placeholder (AC-3, Q2).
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
Then they are redirected to `/403`, which shows in the auth frame (UI states); no admin page content ever renders.

AC-3 Staff in the shell
Given a signed-in staff member of any of the five staff roles
When they open `/admin`
Then the admin shell from `m2-07` shows the sidebar (logo, "Admin", menu as AC-4) and topbar (AC-5), and the page shows the title "Dashboard" with the `m2-07` greeting ("Good morning, Ayesha"; afternoon or evening by Pakistan time) (Q2 A).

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
Then they are redirected to `/403`, which shows inside the admin shell (UI states); the page's content never renders (Q1).

AC-8 `/account`
Given any signed-in person, customer or staff
When they open an `/account` page
Then it renders in the public site frame (header and footer); no role is checked.

AC-9 `/403` and noindex
Given the `/403` route, or any `/admin` or `/account` page
When it renders
Then it carries `noindex`; `/403` picks the frame by role (AC-2 or AC-7), and a signed-out visitor goes to `/login`.

AC-10 Admin role label
Given the regenerated API client with the `admin` role
When an admin's role badge shows (admin user menu, public account menu)
Then it reads "Admin".

AC-11 Command palette
Given the admin shell
When Ctrl K (Cmd K on a Mac) or the topbar's "Search or jump to" button is used
Then a "Search pages" dialog lists the role's menu items (AC-4) under "Go to" and Profile, View website and Sign out under "Account"; typing filters, arrows move, Enter opens, Escape closes and focus returns; no match shows "No pages match your search" (Q3).

## UI states

| Who | 403 frame | Text and actions |
| --- | --- | --- |
| Staff | Admin shell | "Error 403", "You do not have access to this page", "Your role, Sales, cannot open it. If you need it for your work, ask the Turaco admin." "Back to the dashboard" |
| Customer | Auth frame | Same heading, "You are signed in as amna@example.com, a customer account. This page is for the Turaco team." "Go to the home page", "Sign in with another account" (signs out, then `/login`) |

## Affected modules

- Routes: `src/app/admin` (layout, placeholder page, `_components` for sidebar, topbar, user menu, command palette), `src/app/(public)/account` (layout guard), `/403` (both frames).
- `src/app/_components/ui`: shadcn Command from the CLI, restyled to the Tailwind rules (Tests: n/a, primitive). It adds the package `cmdk` (Q5 A).
- `src/lib/constants.ts` (admin menu with roles per item), `src/lib/auth` (`ROLE_LABELS` gains Admin).
- Generated client from `npm run generate:type` (Tests: n/a, generated).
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
| Role may not open the page | Redirect to `/403` (AC-2, AC-7) |
| Sign out fails | M2-01 toast "We could not sign you out. Please try again." and the person stays |

## Observability behavior

`GET /me` failures keep the M2-00 log line (status only). No names, emails or roles in logs; no console errors.

## Assumptions

- The web's `openapi.json` predates API M2-10 (no `admin` role yet); `npm run generate:type` is the first step.
- The shell is built from the `m2-07` markup with the existing Sheet, not the shadcn Sidebar (Implementation notes).

## Decisions (owner, November 24th, 2026)

- Q1 B: a person without access is redirected to `/403`; the page they asked for never renders.
- Q2 A: `/admin` shows the shell, the "Dashboard" title and the greeting until M2-04.
- Q3 B: the Ctrl K command palette is built now, so later milestones only add menu items (package as Q5 A).
- Q4 A: one Maestro flow now (signed-out `/admin` to `/login`); role flows wait for the M2 thorough test.
- Q5 A: the package `cmdk` is approved for the shadcn Command.

## Open questions

None.

## Test evidence

| AC | Level | Main tests |
| --- | --- | --- |
| AC-1 | Layout, E2E | no session or 401 redirects with `next`; Maestro `/admin` to `/login` (Q4) |
| AC-2 | Layout, page | customer is redirected to `/403`; auth-frame 403, no sidebar |
| AC-3 | Layout, page | each staff role gets the shell; title and greeting by Pakistan time |
| AC-4 | Component | menu per role from the table; `aria-current` on nested pages |
| AC-5 | Component | topbar items; Sign out calls the client and opens `/login`; failure toast |
| AC-6 | Component | expand and collapse labels; sheet opens, Escape closes, focus returns |
| AC-7 | Unit, page | a role outside a page's list is redirected; in-shell 403 names the role |
| AC-8 | Layout | customer and staff both render the site frame; signed out redirects |
| AC-9 | Page, unit | `/403` per role and signed out; `noindex` on admin, account and `/403` metadata |
| AC-10 | Unit, component | `ROLE_LABELS.admin` is "Admin"; both menus show it |
| AC-11 | Component | Ctrl K and the button open it; role items only; filter, Enter, Escape, no match |

Red (November 24th, 2026): 7 tests in 3 files failed on missing behaviour (`canSee`, `adminNavFor`, `isAdminLinkActive`, `greetingAt`, `initialsOf` not functions; `ROLE_LABELS.admin` undefined; no path header from the proxy). Then 14 files: 13 failed on their missing modules (layouts, pages, shell, palette, hook, error page) and the sign-out test on `replace` not being called.

Green: 167 files, 901 tests; lint, typecheck, format check and `npm run build` clean. Browser (production build): a signed-out `/admin` and a cookie the API refuses both land on `/login?next=%2Fadmin` (AC-1). Maestro `au02_admin_signed_out.yaml` (smoke) written; not run here (no Maestro run in this session).

## Implementation notes

- The shadcn Sidebar (700 lines, about 20 arbitrary classes) was not used: the rail is built from the `m2-07` markup with default utilities, and phones use the existing Sheet.
- The proxy passes the page path in `x-turaco-path`, so a stale cookie still reaches `/login?next=<page>` (AC-1).
- Pages limited to fewer roles call `requireUser('leads')` or `requireUser('staff')` (M2-05, M2-06) and add their item to `ADMIN_NAV_ITEMS`.
- A new app-wide `error.tsx` shows "We could not reach the server" for any page without its own error page.
- The palette's "No pages match your search" sits in a status region that stays mounted, so screen readers hear it (audit fix, WCAG 4.1.3).

Owner browser check (November 24th, 2026, `turacoventures.vercel.app`, 375 and 1280 px): all passed. As super admin: shell, greeting, rail kept after reload, phone sheet and Escape, Ctrl K and Enter, `/403` naming the role, Sign out to `/login`. As a Google customer: `/admin` to `/403` in the sign-in frame, "Sign in with another account". Signed out: `/admin` to `/login`. Screens match `m2-07` and `m2-08`. The error page (API down) and the `operations` role were not checked live.

Accessibility audit (November 24th, 2026, code and tokens): one `h1` per page, landmarks (`banner`, `complementary` with `nav`, `main`), names on every icon button, Radix focus trap and Escape, focus returns after the palette, the global `:focus-visible` outline, 44 px targets and reduced motion. Contrast passes AA in light and dark (lowest: the 12 px "Admin" label, 4.98:1). One fix with a test: the palette's no-match status (WCAG 4.1.3). Not failures, noted: no skip link (the mockup has none; landmarks cover WCAG 2.4.1), and the collapsed rail shows its labels on hover only (title), not on keyboard focus.
