# M2-08 Batch 2 mockups (M2 auth and admin screens)

Status: implemented
Repo: web
Related spec: M0-11-m1-mockups and M0-17-m1-mockup-follow-up (how batch 1 was mocked up), M2-00-auth-client-and-rewrites (auth decisions: login redirect `/login?next=<path>`, Better Auth in the API, the five roles). API: M2-01 (Better Auth), M2-03 (staff invites and deactivation), M2-04 (leads inbox), M2-05 (profile), M2-07 (dashboard counts), M2-08 (lead assignee required), all built.
Drafted: November 16th, 2026
Approved: November 16th, 2026 (owner)
Implemented: November 26th, 2026; all four rounds approved by the owner (round 1 November 17th, round 2 November 18th, rounds 3 and 4 November 26th, 2026; owner in chat: "staff and profile mockups are approved").
Tests: n/a (mockup). The repo's mockup checks still run: `src/app/tailwind-conventions.test.ts` and `src/app/tailwind-canonical.test.ts` scan `docs/design/mockups`.

## Goal

Give the owner a reviewable HTML mockup for every M2 screen (sign-in pages, admin shell with dashboard, 403, leads inbox and lead detail, staff management, profile) in the approved "Basecamp" design system, so the M2-01 to M2-07 web slices are built from approved screens. The screens come in four rounds, auth screens first, and the owner approves each round before the next starts.

## Non-goals

- No change to the design system. If a token or `ui-*` base style is missing, it is raised with the owner and changed through skill `design-system` (and the M0-13 naming rules), not inside a screen file. The `--sidebar-*` tokens already exist in `mockup.css`.
- No change to `src/`. Design handoff happens in the M2-01 to M2-07 slices.
- No customer account area beyond the profile page: the customer dashboard, my quotes, my bookings and the account shell are batch 5 (M5).
- No screens for later admin features: quotations, the add-lead form (`/admin/leads/new`), content forms, trip runs, reports and the audit log. The sidebar may name them (Open question Q7), but they get no page.
- No real sign-in, no real Google or Facebook buttons: round 1 shows the two social buttons as placeholders marked "M2-02", with nothing behind them.
- No resend for staff invites (the API has none: an expired invite is cancelled and sent again), no change of email, no account deletion, no session list, no linking of social accounts on the profile page.
- No fields or features beyond the M2 milestone and the API's M2 contract (`openapi/openapi.json`). For example, the lead detail does not edit the visitor's own fields (the API only changes `status` and `assignedToId`), and there is no "Create quotation" button (M4).
- No 404 or general error page (batch 7, M7).

## Acceptance criteria

AC-1 (Round 1: login)
Given `m2-01-login.html` (route `/login`),
When it is opened,
Then it shows the sign-in form (email, password with a show or hide button, "Keep me signed in" (Q4), "Forgot password?" linking to `m2-03`, one primary "Sign in" button), the Google and Facebook buttons as M2-02 placeholders with an "or" divider, and a "New here? Create an account" link to `m2-02`; and its "Preview state" switch shows: field errors (`aria-invalid` and a message under each field), signing in (button busy), wrong email or password ("Invalid email or password", the API's message), email not verified (a notice with "Send the link again" and its sent version), account deactivated, too many attempts (429), and "We could not reach the server. Please try again in a minute." (the API is down or asleep; M2-01 note in `docs/PROGRESS.md`) with "Try again".

AC-2 (Round 1: register)
Given `m2-02-register.html` (route `/register`),
When it is opened,
Then it shows the customer sign-up form (name, email, phone with the M1 country code picker if Q3 keeps it, password with show or hide and the hint "At least 8 characters"), the same social placeholders as the login page, a terms and privacy line linking to `/terms` and `/privacy`, and "Already have an account? Sign in"; and its preview switch shows field errors, creating (busy), email already registered (the API's 422, with links to sign in and to reset the password), too many attempts, server unreachable, and "Check your email" in place of the form (the address it was sent to, "Send the link again" with sending and sent versions, the one-hour expiry, and "Sign in"), with focus on its heading.

AC-3 (Round 1: forgot and reset password)
Given `m2-03-forgot-password.html` (route `/forgot-password`) and `m2-04-reset-password.html` (route `/reset-password?token=...`),
When they are opened,
Then the forgot page asks for the email and, after "Send reset link", shows "If an account exists for this email, we sent a link" in place of the form (the same text for any address, so it does not reveal who has an account), with errors, sending, too many and server unreachable versions; and the reset page asks for the new password (show or hide, "At least 8 characters") and shows saving, "Password changed" (with "Sign in" and a line that other devices were signed out, because the API revokes sessions on reset), and "This link has expired or was already used" (no token, or Better Auth's `error=INVALID_TOKEN`) with a link to `m2-03`.

AC-4 (Round 1: verify email and accept invite)
Given `m2-05-verify-email.html` (route `/verify-email`, if Q5 approves the route) and `m2-06-accept-invite.html` (route `/accept-invite?token=...`),
When they are opened,
Then the verify page shows "Your email is verified" with "Sign in", and "This link has expired" (Better Auth's link lasts one hour) with an email field and "Send a new link" (sending and sent versions); and the accept-invite page shows "Checking your invite" (loading), then the form with the invited email (read-only), the role as a badge (for example "Sales"), "This invite expires on November 23rd, 2026", name and password (8 to 128 characters) and "Create my account", with field errors, saving, "Your account is ready" with "Sign in" (the API does not sign the person in), expired (`expired: true`: "Ask the Turaco admin for a new invite"), invalid link (404) and too many attempts (429) versions.

AC-5 (Round 2: admin shell)
Given `m2-07-admin-dashboard.html` (route `/admin`, the shell every admin screen reuses),
When it is opened at 1280 px and at 375 px,
Then on desktop a sidebar (`--sidebar-*` tokens, logo, the menu items for the chosen role with icons, the current page marked with `aria-current="page"`) sits beside a topbar (page title, theme toggle, "View website", and a user menu with name, email, role badge, "Profile" and "Sign out"); on phones the sidebar opens as a sheet from a menu button in the topbar (`aria-expanded`, Escape closes, focus returns); and a "Mockup only" role switch (Super admin, Admin, Sales, Operations, Accounts) changes the menu to that role's items as in the Authorization behavior table (Q7 decides whether future items are shown).

AC-6 (Round 2: dashboard and 403)
Given the dashboard content of `m2-07` and `m2-08-forbidden.html` (route `/403`),
When they are opened,
Then the dashboard shows three count cards from `GET /admin/dashboard`: "New leads" (linking to the leads inbox filtered to New), "Open quotations" and "Upcoming trip runs" (both 0 until M4 and M6, shown as Q8 decides), plus anything else Q8 approves, with loading (skeletons) and error ("We could not load the dashboard" and "Try again") versions; and the 403 page says "You do not have access to this page" in plain words with the actions Q9 approves ("Back to the dashboard" for staff, "Go to the home page" and "Sign in with another account" for a customer), in the context or contexts Q9 approves, and is noted as `noindex`.

AC-7 (Round 3: leads inbox)
Given `m2-09-leads-inbox.html` (route `/admin/leads`),
When it is opened,
Then it shows the page title with the total ("134 leads"), a search box ("Name, email or phone"), the filters Q10 approves from the API's list (status, one or more of the nine; assigned: anyone, me, unassigned, or a staff member, shown to the super admin and admins only; sales see only their own leads and no assigned filter; source; request type; and under "More filters" the customer's city, destination, received dates and travel dates, using the M1 Date Picker), "Clear filters", and the leads as a table on desktop (received date and time, name and phone, request type with trip or destination, travel start date, people, source, status badge, assigned to or "Unassigned") and as a card list on phones, each row or card opening `m2-10`; numbered pagination ("Showing 1 to 20 of 134"); and loading, empty ("No leads yet. Quote requests from the website appear here."), no match (with "Clear filters") and error versions.

AC-8 (Round 3: lead detail)
Given `m2-10-lead-detail.html` (route `/admin/leads/[id]`, sample: a website trip lead with a hotel and a vehicle item),
When it is opened,
Then it shows a back link to the inbox, the lead's name, status badge, source, request type and "Received November 15th, 2026, 9:42 PM"; a contact card (phone with WhatsApp and Call buttons, the preferred contact marked, email, city, linked customer account if any); a request card with only the fields the lead has (trip, departure, destination or typed destination, start city, travel dates, days, adults, children, category, hotel and vehicle items with room type, rooms and counts, and the visitor's message); an "Update lead" card (status select with the nine statuses grouped Open and Finished, assigned-to control for the super admin and admins (active sales, admin and super admin staff; "Me" preselected when a status after New is picked on an unassigned lead), "Assigned to you" as plain text for sales, changes saved only with Save (Q13), Save with saving, saved toast, the API's field error "Assign this lead before moving it to In discussion" and failed versions); and a notes timeline, oldest first (staff notes with author and time; history and system notes such as "Status changed from New to In discussion" styled apart), with an add-note box (1 to 2000 characters, a counter, adding and failed versions). With the role switch on Sales, the lead is one of their own and the assignee is plain text; Operations and Accounts get the 403 page (no Leads menu item). Loading, error and "Lead not found" (404) versions exist.

AC-9 (Round 4: staff management)
Given `m2-11-staff.html` (route `/admin/staff`, super admin only),
When it is opened,
Then it shows "Staff" with one primary "Invite staff" button and two tabs: Staff (search by name or email, role and active filters; a table on desktop and cards on phones with name, email, phone, role badge, Active or Deactivated, joined date; per row "Change role" in a dialog and "Deactivate" or "Reactivate" behind a confirm dialog that says the person is signed out at once; the signed-in super admin's own row marked "You" with no actions; the API's 409 texts "You cannot change your own role or deactivate yourself" and "There must be at least one active super admin" as dialog alerts) and Invites (email, role, Pending or Expired, expiry date, invited by, "Cancel invite" behind a confirm dialog); the invite dialog asks for email and one of the four staff roles (each with a one-line description) and shows field errors, sending, "An account with this email already exists" (409) and the sent version (the invite link shown once, as Q15 decides, with "This link is shown only once"); and both lists have loading, empty, no match and error versions with pagination.

AC-10 (Round 4: profile)
Given `m2-12-profile.html` (route `/account/profile`, any signed-in user, in the frame Q14 decides),
When it is opened,
Then it shows a "Your details" card (name, email read-only with a "Verified" badge, phone with the M1 country code picker and a way to remove it, Save with field errors, saving, saved toast and failed versions; `PATCH /me` sends `countryCode` and `phoneNumber`) and a "Password" card (current password, new password with "At least 8 characters", "Sign out of my other devices", Change password with field errors, wrong current password, saving, changed toast and failed versions).

AC-11 (Shared: theme, responsive, accessibility, states)
Given any new screen at 375 px, 768 px and 1280 px (and 2560 px for one screen per round),
When it is viewed in light and dark,
Then the theme switches through token changes only; there is no sideways scrolling; admin tables become card lists on phones; amber is used for one primary action per screen; every input has a visible label, required fields are marked and errors use `aria-invalid` with the message tied to the field; focus is visible and moves to the heading of a state that replaces a form; tap targets are at least 44 px; password show or hide buttons use `aria-pressed` and a label; dates read like "November 16th, 2026" (with time "November 15th, 2026, 9:42 PM"); and sample people, emails and phone numbers are made up (no real customer or staff data).

AC-12 (Repo mockup rules, index and links)
Given the new screen files,
When they are reviewed,
Then each starts with the header comment (screen, route, milestone M2, audience and role, API operations, states, spec M2-08), has no `style` attribute, no `<style>` block and no hex colours, and its script only flips `aria-*` and `data-*` attributes (and an input's `type` for show or hide password); each screen is listed in `index.html` and `README.md` as "needs review" in a new batch 2 group; the auth screens link to each other and the admin screens link through the sidebar, the inbox rows and the user menu to the files that exist; and links to screens that do not exist yet go to `index.html#planned`, which lists them.

## Affected modules

- `docs/design/mockups/`: new `m2-01-login.html`, `m2-02-register.html`, `m2-03-forgot-password.html`, `m2-04-reset-password.html`, `m2-05-verify-email.html`, `m2-06-accept-invite.html`, `m2-07-admin-dashboard.html`, `m2-08-forbidden.html`, `m2-09-leads-inbox.html`, `m2-10-lead-detail.html`, `m2-11-staff.html`, `m2-12-profile.html`; edits to `index.html` (batch 2 rows, the planned list) and `README.md` (status rows); `mockup.js` only if a new attribute toggle is needed (role switch, password show or hide, dropdown menu, copy-link "Copied" state).
- If Q2 is approved: the header of the ten approved M1 screens (`m1-01` to `m1-08`, `m1-10`, `m1-11`) gets the "Sign in" link and the signed-in menu, header only, marked "needs review (M2-08)" in `README.md`.
- `docs/design/DESIGN.md`: component rows only (sidebar, topbar user menu, password input, stat card, notes timeline), added once the owner approves the screens that use them. No token change.
- `docs/PROGRESS.md`: the batch 2 line under Next.
- No file in `src/` (the convention tests are run, not changed).

## API contract

Not applicable: static mockups, no data. The screens show only fields the API has (checked in `openapi/openapi.json` on November 16th, 2026):

| Screen | Endpoint (operationId) | Fields and rules shown |
| --- | --- | --- |
| Login, register, forgot, reset, verify | Better Auth through the `/api/auth/*` rewrite (`turaco-ventures-api/docs/reference/auth-endpoints.md`): `POST /sign-in/email` (`email`, `password`, `rememberMe`), `POST /sign-up/email` (`name`, `email`, `password`, optional `phone`), `POST /send-verification-email`, `GET /verify-email`, `POST /request-password-reset`, `POST /reset-password` (`newPassword`, `token`) | Unverified email and deactivated account are 403; duplicate sign-up is 422; rate limit 429; verification required before sign-in; verification link lasts one hour; reset revokes other sessions |
| Accept invite | `getPublicStaffInvite` (`GET /public/staff-invites/{token}`), `acceptStaffInvite` (`POST .../accept`) | `email`, `role`, `expiresAt`, `expired`; body `name` (1 to 100), `password` (8 to 128); 404 invalid link, 429 more than five attempts an hour |
| Admin shell | `getMe` | `name`, `email`, `role`, `image` (or initials) |
| Dashboard | `getAdminDashboard` | `newLeads`, `openQuotations` (0 until M4), `upcomingTripRuns` (0 until M6) |
| Leads inbox | `listLeads` | Filters `status` (several), `source`, `requestType`, `assignee` (`me`, `none`, a user id), `q`, `city`, `destination`, `createdFrom`/`createdTo`, `travelFrom`/`travelTo`, `page`, `pageSize` (max 50). Rows: `name`, `phone`, `preferredContact`, `requestType`, `source`, `status`, `city`, `trip`, `destination`, `destinationText`, `travelStartDate`, `adults`, `children`, `assignedTo`, `createdAt`; `meta.total` |
| Lead detail | `getLead`, `updateLead` (`status`, `assignedToId`), `createLeadNote` (`text`, 1 to 2000) | Every `LeadDetailResponseDto` field, `items` (hotel, room type, rooms, vehicle, vehicles), `account`, `notes` oldest first (`author: null` is a system note). 400 field errors on `assignedToId` (M2-04 AC-7, M2-08) |
| Staff | `listStaff`, `updateStaff` (`role`, `isActive`), `listStaffInvites`, `createStaffInvite` (`email`, `role`), `cancelStaffInvite` | Staff: `name`, `email`, `phone`, `role`, `isActive`, `createdAt`. Invites: `email`, `role`, `status` (pending, expired), `expiresAt`, `invitedBy`; `inviteUrl` only in the create response. 409 texts as in AC-9 |
| Profile | `getMe`, `updateMe` (`name`, `countryCode`, `phoneNumber` or `null`), Better Auth `POST /change-password` (`currentPassword`, `newPassword`, `revokeOtherSessions`) | As AC-10 |

Labels the screens use (from the API specs): statuses New, In discussion, Quoted, Postponed (open) and Confirmed, No response, Not interested, Cancelled, Invalid (finished); sources Website, WhatsApp, Call, Walk-in, Facebook, Instagram; request types Trip, Hotel, Transport, General; roles Super admin, Sales, Operations, Accounts, Customer; categories as on the M1 quote form.

## Data and transaction behavior

Not applicable: sample data is hard-coded. Mockup forms never submit (`data-mock-form`); the submit button shows the next state instead. URL samples show what the app will read: `m2-01-login.html?next=%2Fadmin%2Fleads`, `m2-04-reset-password.html?token=sample` and `?error=INVALID_TOKEN`, `m2-06-accept-invite.html?token=sample`, and the inbox filters in the query string (`m2-09-leads-inbox.html?status=new`), which the app keeps in the URL so a filtered list can be shared. Totals and counts on the screens are sample values the API will supply.

## Authorization behavior

Not applicable at runtime: mockups have no sign-in. The screens show what each role will see, through the "Mockup only" role switch. The API decides access in the end (hiding a button is not security).

| Item | Super admin | Admin (new) | Sales | Operations | Accounts | Customer |
| --- | --- | --- | --- | --- | --- | --- |
| Dashboard | yes | yes | yes (own leads only) | yes (no lead cards) | yes (no lead cards) | 403 page |
| Leads (read) | all | all | only assigned to them | 403 page, no menu item | 403 page, no menu item | 403 page |
| Lead status and notes (edit) | yes | yes | own leads | - | - | - |
| Lead assignee (assign) | yes | yes | no (shows "Assigned to you") | - | - | - |
| Staff | yes | 403 | 403 | 403 | 403 | 403 |
| Profile | yes | yes | yes | yes | yes | yes |
| Future: Quotations, Bookings | yes | yes | yes | yes | yes | - |
| Future: Destinations, Trips, Hotels, Transport, Vendors, Trip runs | yes | read only | yes | yes | yes | - |
| Future: Payments, Expenses, Reports | yes | read only | no | yes | yes | - |
| Future: Reviews | yes | yes | yes | yes | no | - |
| Future: Audit log, cost prices, vendor bank accounts | yes | no | no | no | no | - |

The Admin column and the lead rows follow the owner's decision of November 16th, 2026 (Q10 and Q11); the other rows still follow the current matrix and change only through the API slice and the requirements update named in Dependencies.

Sources: `docs/reference/roles-and-routes.md`, the API's permission matrix (`turaco-ventures-api/docs/reference/roles-and-permissions.md`), API M2-03 AC-10, M2-04 AC-9 and M2-07 AC-5. `/admin`, `/account`, `/403` and the auth pages are `noindex` (header comment notes).

## Error behavior

Not applicable at runtime. The mockups show every state the slices must build, mapped to the API answers:

| Screen | States |
| --- | --- |
| All forms | Field errors (400, one message per field), busy button, failed toast, server unreachable (no answer or a bare 500 through the rewrite) |
| Login | Wrong credentials (401), not verified (403, resend), deactivated (403), too many (429) |
| Register, forgot, verify | Duplicate email (422), too many (429), sent versions |
| Reset password, accept invite | Invalid or expired link (`INVALID_TOKEN`, 404, `expired: true`), too many (429) |
| Dashboard | Loading, error |
| Leads inbox, staff, invites | Loading, empty, no match, error |
| Lead detail | Loading, error, not found (404), the two M2-08 assignee field errors and "Choose an active sales or super admin user" (400) |
| Staff dialogs | The two 409 texts, invite 409 |
| Any admin page | The 403 page (AC-6) |

## Observability behavior

Not applicable: mockups send nothing and log nothing. Every screen must open with no console errors.

## Rounds

Order follows the web build order in `docs/PROGRESS.md`, so each round is approved just before its slices start. Each round ends with screenshots and an owner review; feedback for a screen comes in one message (mockup brief 10.1). Round 2 starts only after round 1 is approved, and so on.

Round 1 approved by the owner on November 17th, 2026 (`m2-01` to `m2-06` and the header menu on the M1 mockups; frame Q1 split and glass, verify design Q5 B). The owner may still send changes for round 1 later; they come as a follow-up.

Round 2 approved by the owner on November 18th, 2026 (`m2-07` admin shell and dashboard in layout A with the role and Q7 menu switches, `m2-08` 403 for staff and customers). This unblocks M2-04 and, once API `M2-10` is built, M2-03. Round 3 waits for API `M2-10`; round 4 can start any time.

Round 3 drafted on November 26th, 2026 (API `M2-10` is built), waiting for the owner's review: `m2-09` leads inbox and `m2-10` lead detail in the layout A shell, to the Tendly quality reference (DESIGN.md). Convention tests green; scripted browser check at 375, 768, 1280 and 2560 px in light and dark clean (every preview state, no sideways scroll, no console errors); screenshots in `.playwright-mcp/m2-08/` (`r3-*`). The revision of `m2-07` and `m2-08` to the same level is not part of this draft; only their Leads links changed.

Round 3 approved by the owner on November 26th, 2026 (`m2-09` leads inbox with filter design A, `m2-10` lead detail; after four review rounds the same day). This unblocks M2-05 on the mockup side; M2-05 also waits for API `M2-13-leads-inbox-support`. Round 4 (`m2-11` staff, `m2-12` profile) starts the same day.

Round 4 drafted on November 26th, 2026, waiting for the owner's review: `m2-11` staff in the layout A shell and `m2-12` profile in the public site frame. AC-10 grows with the owner's profile review of the same day (decision 35): a second phone, preferred contact, city, date of birth, an emergency contact, a read-only Account card (member since, last sign-in, sign-in methods), "Confirm new password", and avatars with the photo or else the first and last initials; stats stay on the dashboard (M4-08). The `m2-11` role and status filters take several values with Include and Exclude (decision 32). Profile, Staff and Admin links in the other mockups now open these screens. Convention tests green; scripted browser check at 375, 768, 1280 and 2560 px in light and dark.

Round 4 approved by the owner on November 26th, 2026 (`m2-11` staff, `m2-12` profile). M2-08 is complete: every batch 2 screen is approved. This unblocks M2-06 and M2-07 on the mockup side; M2-06 also waits for the multi-value staff filters and M2-07 for the profile fields, both in API `M2-14-profile-fields-and-avatars`.

Owner review of round 3 (November 26th, 2026): filters too heavy (three options now, A recommended), renamed columns, a lead number ("TV 2611.58"), rows per page, sortable columns, searchable dropdowns and enter transitions. Revised the same day, waiting for the owner's review. The app-wide findings (premium direction, motion, Combobox everywhere) and the API needs are logged in `docs/PROGRESS.md` as separate slices; until the design-system slice lands, round 3 goes beyond the DESIGN.md Motion rule at the owner's request.

| Round | Screens | Files | Unblocks | Questions it needs |
| --- | --- | --- | --- | --- |
| 1 | Login, register, forgot password, reset password, verify email, accept invite | `m2-01` to `m2-06` | M2-01 (and leaves room for the M2-02 Google and Facebook buttons) | none (Q1 and Q5 as three options each, chosen on the drafts) |
| 2 | Admin shell (sidebar, topbar), dashboard, 403 | `m2-07`, `m2-08` | M2-03, M2-04 | none (shell and dashboard as three options, chosen on the drafts) |
| 3 | Leads inbox, lead detail | `m2-09`, `m2-10` | M2-05 | none; starts after the API admin-role and lead-visibility slice |
| 4 | Staff management, profile | `m2-11`, `m2-12` | M2-06, M2-07 | none |

Questions for later rounds can be answered when that round comes up.

## Mockup reference

- Conventions from batch 1: header comment, the "Preview state" switch at the top of a section, `data-mock-form`, the M1 phone field (`PHONE_COUNTRY_CODES`, "Other countries" with a code input), the Date Picker, the dialog and bottom sheet from `m1-06`, toasts from `m1-10`, `ui-*` classes from `mockup.css`, Lucide icons as inline SVG.
- Sidebar: the `--sidebar-*` tokens (sand sidebar with a navy active item in light, navy sidebar with an amber active item in dark, DESIGN.md palette).
- Admin pages use Fraunces only for the page title (DESIGN.md typography).

## Dependencies

- None added. Same Tailwind browser script (`@tailwindcss/browser@4.3.3`, mockups only), same fonts and photos from `assets/`.
- API: rounds 1, 2 and 4 need nothing new (API M2-01 to M2-08 are built). Round 3 waits for an API slice from the Q10 and Q11 decision: the new `admin` role (database enum, permission matrix row as in the Authorization table, staff invite and role-change lists; only the super admin may invite or promote an admin), leads scoped to the assignee for sales, assigning limited to the super admin and admins, operations and accounts without lead access, and dashboard counts per person. The web then runs `npm run generate:type`.
- Requirements: the roles table (`docs/reference/roles-and-routes.md`, requirements section 4) and the permission matrix gain the Admin row in both repos, through their own alignment spec.

## Assumptions

- One spec covers all four rounds; it is approved once and each screen gets its own owner sign-off in `README.md`. The spec becomes `implemented` when all twelve screens are approved.
- One file per route, as in batch 1 (login and register are two files). The admin shell is copied into each admin file (no build step, so no shared include), as the public header was in batch 1.
- After verifying their email, people sign in themselves: the API does not sign them in automatically (Better Auth's default), so the verified page offers "Sign in".
- A person who signs in with an unverified email gets the verification email again only when they press "Send the link again".
- Password rules shown are the API's: 8 to 128 characters, no strength meter.
- The login page is the same for staff and customers; staff accounts come only from invites, so the register page is for customers.
- The lead detail's contact buttons use the lead's phone (`https://wa.me/<digits>` and `tel:`); the inbox rows only open the detail.
- Notes stay oldest first, as the API sends them, with the add-note box under the last note.
- Received times use the date-and-time format ("November 15th, 2026, 9:42 PM"); travel dates are calendar dates.
- The sidebar's form follows the round 2 choice (Q16): the icon rail (A, chosen November 17th, 2026).
- Sample staff: Ayesha Khan (super admin), Bilal Ahmed and Sara Malik (sales), Usman Tariq (operations), Hina Raza (accounts); leads use made-up names and `+92 3xx` numbers, and the M1 destinations and trips.

## Decisions (owner, November 16th, 2026)

- Design direction for every M2 screen: modern and advanced, never an old-fashioned or traditional admin dashboard. The mockups use the approved tokens (DESIGN.md, "Basecamp") but modern patterns where they help: for example a command palette (Ctrl+K) and keyboard hints, a collapsible icon rail sidebar, bento-style dashboard cards, a slide-over panel for quick lead previews, soft depth and blur on overlays, skeleton loading, subtle motion (respecting reduced motion). No dense grey grids, no boxed "panel" look. Q16 decides whether round 2 shows options.
- Q1 Auth page frame (the owner chooses after seeing the drafts): round 1 shows three options for the owner to choose from, each with a calm frame (no footer, no floating WhatsApp button) and a "Need help? WhatsApp us" line. A: split screen, a landscape photo panel with a short tagline beside the form on desktop, a short photo band above the form on phones. B: a centred glass card over a full-bleed, dimmed landscape photo. C: no photo, a centred form on the sand background with the logo, a small trust strip and a soft brand pattern. The other round 1 screens follow the chosen frame.
  Chosen (owner, November 17th, 2026), for every auth page: A, the split screen, on desktop (from 1024 px, Tailwind `lg`), and B, the glass card over the dimmed full-bleed photo, on phones and tablets (below 1024 px). In the mockups this is the frame state `split-glass` (the default). The A, B and C option code stays in the files (the `group-data-[state=a|b|c]/frame` classes, the C pattern and trust strip), and the "Frame" switch is commented out in the mockup bar, so the options can be previewed again by uncommenting it. M2-01 builds only the chosen frame.
- Q2 Accepted: a "Sign in" link in the public header (desktop and mobile menu), an account menu once signed in (Profile, "Admin" for staff, Sign out), shown in round 1 by updating the header of the ten M1 mockups (header only, "needs review").
- Q3 Revised by the owner the same day: the phone is not required at sign-up; it is required on every lead. The register form asks for name, email and password only: the API ignores a phone sent at sign-up (Better Auth `phone` has `input: false`; only `PATCH /me` sets it), so an optional field there would be lost. Customers add the phone on `/account/profile` (round 4), and the quote and contact forms already require it (`countryCode`, `phoneNumber` in `CreateQuoteRequestDto` and `CreateContactRequestDto`). The staff "Add lead" form (M4) must require it too.
- Q4 Accepted: "Keep me signed in", ticked by default.
- Q5 Accepted (the owner chooses the option after seeing the drafts): a new `/verify-email` page (verified, or expired with "Send a new link"), added to the M2 routes in the M2-01 spec; the register page shows "Check your email". Round 1 shows three options for the page. A: a status card (icon, heading, one button) in the chosen auth frame. B: the same card that, when verified, continues to sign in by itself after a short countdown, with the button to go at once. C: a three-step progress (Create account, Verify email, Sign in) with the current step marked, and the expired state on the second step.
  Chosen (owner, November 17th, 2026): B, the countdown. When the link worked, the card says "Your email is verified" and "Taking you to sign in in 5 seconds", then opens the login page by itself; "Sign in now" goes at once and "Stay on this page" stops the countdown for good ("Countdown stopped. Sign in when you are ready."), so the timed move passes WCAG 2.2.1. The countdown runs only on the verified state; the expired, sending, sent and unreachable states never move on by themselves. The line is announced once to screen readers (polite live region, not every tick), and with reduced motion the bar and the number stay still. For M2-01: the countdown and "Sign in now" open `/login` with the verified email filled in and the `next` page kept (Q6), and the countdown stops if the person presses a key or moves focus on the page. In the mockup the state "Countdown stopped" shows the stopped card; options A and C stay in the file (the `group-data-[state=a|c]/opt` classes, the C step list) and the "Design" switch is commented out in the mockup bar, as for Q1. M2-01 builds only B.
- Q6 Accepted: the `next` page when there is one; otherwise staff go to `/admin` and customers to the home page.
- Q7 Accepted: the mockup designs the full menu per role; the app shows only built items, no greyed-out items.
- Q8 Accepted, with the owner's choice on the two later counts: the dashboard shows the "New leads" count and a "Newest leads" list of five (from the existing leads endpoint, no new API) with "View all leads"; "Open quotations" and "Upcoming trip runs" stay hidden until M4 and M6 make them real (no cards showing 0). The mockup shows all three cards in a later-milestone preview state.
- Q9 Accepted: one 403 design in two frames (admin shell for staff, the calm auth frame for customers).
- Q10 and Q11 (owner, November 16th, 2026): every staff member sees and manages only the leads assigned to them, except admins and the super admin; admins and the super admin assign leads. A new `admin` role is created (a manager without the owner's powers): leads all, assigns and edits; quotations and booking requests full, like sales; destinations, trips, hotels, transport, vendors and trip runs read only; payments, expenses and reports read only; no staff management; no cost prices or vendor bank accounts. Only the super admin may invite or promote an admin. Operations and accounts get no lead access and no Leads menu item. The inbox still opens on the open statuses (New, In discussion, Quoted, Postponed), easy to change.
- Q12 Accepted: the recommended badge tones (Confirmed success green, Cancelled destructive red and the rest as recommended).
- Q13 Status and assignee change only on "Save" (no request on pick), one request with only the changed fields, a toast on success (owner: avoid unnecessary API calls).
- Q14 Accepted: one `/account/profile` page in the public frame, "Back to admin" for staff.
- Q15 Accepted: the invite link in the sent state of the invite dialog, with "Copy link", "Share on WhatsApp" and "This link is shown only once".
- Q16 Accepted: round 2 shows three options for the admin shell and dashboard (A: icon rail sidebar with a command palette, B: a floating sidebar with bento dashboard cards, C: a top navigation bar without a sidebar); the owner chooses, and the 403 page and rounds 3 and 4 follow the chosen shell.
  Chosen (owner, November 17th, 2026): A, the icon rail sidebar (icons only; "Expand menu" pins the labels open) with the command palette (Ctrl K or the search button in the topbar); below 1024 px the menu opens as a sheet from the topbar's menu button. In the mockups this is shell state `a` (the default) in `m2-07` and `m2-08`. The B and C option code stays in the files (the `group-data-[state=b|c]/shell` classes and the C top navigation, marked with comments), and the "Layout" switch is commented out in the mockup bar, so the options can be previewed again by uncommenting it. M2-03 builds only A (shadcn Sidebar with `collapsible="icon"`, and Command in a Dialog); rounds 3 and 4 use this shell.

## Decisions (owner, November 26th, 2026, round 3 review)

- Filter design: A, the smart chips. Options B (drawer) and C (search bar) stay in `m2-09` with their switch commented out, as for Q1 and Q16.
- Filters: status, assignee, source and request type take several values, and each filter includes or excludes them (not in the docs before; requirements section 5 and the M2 milestone updated the same day). This extends AC-7.
- Inbox columns: "Received on" (source icon, date, then "Website (9:42 AM)"), "Name/Contact" (name, then lead number and phone), "Request and Persons", "Expected Dates" (start and, when known, end) and Status centred.
- Lead number "TV YYMM.serial" on every lead; rows per page 10, 20 or 50; sortable columns; searchable dropdowns (shadcn Combobox).
- Third review: calmer table cells (no avatars or chips in the lead cell, the lead number in the info colour, the place first in the request cell), "More" filters in a dialog, and on the lead detail one "Expected dates" tile (no separate departure), "5 days (Fri-Tue)", icons on the fact tiles, and one notes search that matches the note text and who added it (new; requirements section 5 and the M2 milestone updated the same day).

- Round 3 (owner, November 26th, 2026): every review point is applied; approved by the owner the same day. Follow-ups: the searchable Combobox and the motion become DESIGN.md rules in web `M2-12-premium-ux-direction`, which also refreshes the earlier mockups; the API needs are API `M2-13-leads-inbox-support` (`docs/PROGRESS.md`, both repos).

## Open questions

None. All answered on November 16th, 2026 (see Decisions).

## Test evidence

Tests: n/a (mockup). Evidence per round: screenshots at 375 px and 1280 px in light and dark (plus 2560 px for one screen per round), saved under `.playwright-mcp/m2-08/` (gitignored), a scripted browser check, and the mockup acceptance checklist in `docs/reference/mockup-brief.md` section 10.5.

| AC | Check | Evidence |
| --- | --- | --- |
| AC-1 | Login form, social placeholders, links; every preview state; show or hide flips `aria-pressed` and the input type; busy state | Scripted browser check and screenshots (round 1) |
| AC-2 | Register fields, terms line, every preview state; "Check your email" replaces the form and takes focus | Scripted browser check and screenshots (round 1) |
| AC-3 | Forgot: same sent text, states. Reset: success, expired link with link to forgot | Scripted browser check and screenshots (round 1) |
| AC-4 | Verify: verified, expired with resend. Accept invite: loading, form with read-only email and role, success, expired, invalid, too many | Scripted browser check and screenshots (round 1) |
| AC-5 | Sidebar with `aria-current`; topbar and user menu (`aria-expanded`, Escape); sheet on phones with focus return; role switch changes the items as the table says | Scripted browser check and screenshots (round 2) |
| AC-6 | Three count cards, the New leads link, loading and error; 403 page in the approved frames | Screenshots (round 2) |
| AC-7 | Filters, "Clear filters", table on desktop and cards on phones, pagination text, loading, empty, no match, error | Scripted browser check and screenshots (round 3) |
| AC-8 | Contact and request cards, update card states and the "Me" preselect for admins, "Assigned to you" for sales, notes timeline and add-note states, 403 for Operations and Accounts, loading, error, not found | Scripted browser check and screenshots (round 3) |
| AC-9 | Tabs, staff and invite lists, change role and deactivate dialogs, the 409 alerts, invite dialog with the sent version, own row without actions, list states | Scripted browser check and screenshots (round 4) |
| AC-10 | Details and password cards with all their states | Scripted browser check and screenshots (round 4) |
| AC-11 | `scrollWidth == innerWidth` at 375, 768, 1280 and 2560 px in light and dark; tap targets 44 px or more; labels and `aria-invalid`; focus moves; no console errors | Scripted browser check (every round) |
| AC-12 | 0 `style` attributes, 0 `<style>` blocks, 0 hex colours, no control characters; header comments; `index.html` and `README.md` entries; no `index.html#planned` link left for a screen that exists | grep checks (every round) |

Repo checks after each round: `npm test -- src/app/tailwind-conventions.test.ts src/app/tailwind-canonical.test.ts`, `npm run format:check`, `npm run lint`, `npm run typecheck`.
