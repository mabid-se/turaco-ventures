# M2 - Authentication and admin shell

| Field | Value |
|---|---|
| Repo | `turaco-web` |
| Previous milestone | M1 |
| Counterpart | `turaco-api` milestone M2 (contract first: the endpoint and `openapi.json` must exist before the web slice) |
| Standards | `docs/STANDARDS.md` |
| Also read | `docs/reference/roles-and-routes.md`, `docs/reference/cross-cutting.md`, `docs/reference/mockup-brief.md` (batch 2), spec `docs/specs/M2-08-m2-mockups.spec.md` and the approved `docs/design/mockups/m2-*` screens |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M2-00-auth-client-and-rewrites`: Better Auth client against the API, Next.js rewrites for `/api/auth/*` and logged-in `/api/v1/*`, session from `GET /me`, remove Drizzle/SQLite (decision 23). Done, implemented November 16th, 2026
- `M2-01-auth-pages`: login, register, forgot and reset password, verify email (`/verify-email`), accept invite, and the public header "Sign in" link and account menu with Sign out (owner, November 17th, 2026). Carried from M2-00: one sign-in on the live site with the visitor's address check, and "We could not reach the server" when the API is down. Mockups approved (November 17th, 2026, M2-08 round 1). Done, implemented November 21st, 2026
- `M2-01b-next-and-better-auth-upgrade`: upgrade `next` (a security notice in the M2-01 build) and `better-auth` to the API's version (Tests: n/a, dependency; owner, November 21st, 2026). `next` 16.4.6, `better-auth` 1.7.18. Done, implemented November 22nd, 2026 (pull request #44)
- `M2-01c-signed-in-redirects`: a signed-in visitor on `/login`, `/register`, `/forgot-password`, `/verify-email` or `/accept-invite` is redirected (owner, November 21st, 2026); `/accept-invite` asks to sign out first, `/reset-password` stays open. Done, implemented November 22nd, 2026 (pull request #45). The owner's browser test of the invite card and Back after sign-in (AC-5 to AC-7) is still to do
- `M2-02-social-login`: Google and Facebook. Carried from M2-00: the redirect URIs `https://turacoventures.vercel.app/api/auth/callback/google` and `.../facebook`. Done, implemented November 24th, 2026 (pull request #47; Google and Facebook sign-in checked on the live site)
- `M2-03-route-protection-and-role-menu`: /admin and /account guards, 403 page, role-aware sidebar. Waits for API `M2-10-admin-role-and-lead-visibility`
- `M2-04-admin-dashboard-v1`
- `M2-05-website-leads-inbox`: list, detail, status, assignee, notes; lead number, sorting, include and exclude filters (decision 32). Waits for API `M2-10-admin-role-and-lead-visibility` (built) and API `M2-13-leads-inbox-support` (owner, November 26th, 2026); the DESIGN.md part of `M2-12` comes first; reuses the shared searchable dropdown from web `M2-13-searchable-selects`
- `M2-06-staff-management`: invite, cancel invite, role, deactivate and reactivate (super admin); role and status filters with include and exclude. Waits for the multi-value staff filters in API `M2-14-profile-fields-and-avatars` (built November 28th, 2026). Spec approved November 29th, 2026 (search "Name or email", header counts the whole team, WhatsApp text with the role and expiry, invite offers four roles). Done, implemented November 29th, 2026 (the Maestro run and visual check still need the test API)
- `M2-15-staff-search-by-phone`: the staff search box says "Name, email or phone" and finds a person by phone (owner, November 29th, 2026, M2-06 Q1: phone search is a must). Waits for API `M2-15-staff-search-by-phone`. Spec approved November 30th, 2026 (only the main phone matches, not the second phone). Done, implemented December 1st, 2026 (the Maestro run still needs the test API)
- `M2-07-profile-page`: the profile fields and read-only account facts of decision 35, "Confirm new password". Waits for API `M2-14-profile-fields-and-avatars` (built November 28th, 2026). Spec approved November 30th, 2026 ("Details saved" and "Password changed" inside their card, no toast; no warning on leaving with unsaved changes). Done, implemented November 30th, 2026 (the Maestro run and visual check still need the test API)
- `M2-08-m2-mockups`: the batch 2 HTML mockups in four rounds (Tests: n/a, mockup): round 1 the sign-in pages and the header menu, round 2 the admin shell, dashboard and 403, round 3 the leads inbox and lead detail (waits for API `M2-10`), round 4 staff and profile. Approved November 16th, 2026; round 1 approved by the owner on November 17th, 2026 (frame: split on desktop, glass on phones; verify page: countdown); round 2 on November 18th, 2026 (layout A); rounds 3 and 4 on November 26th, 2026. Implemented November 26th, 2026
- `M2-09-admin-role-requirements-alignment`: the new admin role and lead visibility written into the requirements of both repos (Tests: n/a, docs). Done, implemented November 16th, 2026
- `M2-10-account-email-privacy-note`: after API `M2-11-gmail-api-auth-email`, the privacy page names Gmail (Google) for account emails (verification and password reset), and `docs/reference/deployment.md` links the API guide `gmail-api-email-setup.md` (decision 31). Built with `M2-11` in one spec, `docs/specs/M2-10-11-privacy-notes.spec.md` (also the rest of drafts section 1, Q1 B). Done, implemented November 28th, 2026
- `M2-11-social-sign-in-privacy-note`: the privacy page says that Google and Facebook sign-in gives us the name, email address and profile picture (owner, November 23rd, 2026, M2-02 Q2 B). Built with `M2-10` in one spec, `docs/specs/M2-10-11-privacy-notes.spec.md`. Done, implemented November 28th, 2026
- `M2-12-premium-ux-direction`: DESIGN.md gets the premium, modern direction, motion rules and the searchable Combobox for every select (decision 34), and the earlier mockups (`m1-01` to `m1-11`, `m2-01` to `m2-08`) are refreshed to it (Tests: n/a, design docs and mockups; owner, November 26th, 2026). Blocks nothing; its DESIGN.md part comes before `M2-05`. Spec approved November 27th, 2026 (three review rounds: DESIGN.md, public mockups, auth and admin mockups). Done, implemented November 28th, 2026 (dashboard design B split, 403 design B guide; design docs and mockups only, the app motion is `M8-02-motion-on-built-screens`)
- `M2-13-searchable-selects`: the built `SelectField` and `NativeSelectField` become one shared searchable dropdown (shadcn Combobox), and the phone country code joins the number in one field (strict TDD). Built from the approved `m2-10` and `m2-12` mockups before `M2-12` and before `M2-05` (owner, November 26th, 2026). Spec approved November 26th, 2026
- `M2-14-motion-on-built-screens`: moved to M8 as `M8-02-motion-on-built-screens` (owner, November 28th, 2026; decision 37). Split out of `M2-13` on November 26th, 2026; M2 no longer builds it
- `M2-16-ci-minutes`: fewer GitHub Actions minutes per pull request and merge: one run per push instead of two, the smoke flows in the same job on the same build, build and Maestro caches, a 20 minute limit (Tests: n/a, CI configuration; owner, November 30th, 2026). No run for branch pushes without a pull request or for docs-only changes, and no smoke flows after the merge to `main` (owner, Q1 to Q4 all A). Spec approved and built November 30th, 2026 (not committed); the Actions checks wait for its pull request; the API repo gets the same changes in API `M3-08-ci-minutes`

---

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

**Notes**
- Motion (owner, November 28th, 2026; decision 37): M2-12 is design docs and mockups only. M2-05, M2-06 and M2-07 add their own motion as DESIGN.md "Motion" says, in the same slice; the screens built before get it in M8 (`M8-02-motion-on-built-screens`).
- API dependency (owner, November 26th, 2026; decision 35): `M2-07` waits for API `M2-14-profile-fields-and-avatars` (second phone, city, preferred contact, emergency contact, date of birth, last sign-in, sign-in methods, and the photo on person references); the photo-or-initials avatar applies to every screen.
- API dependency (owner, November 26th, 2026; decision 32): `M2-05` also waits for API `M2-13-leads-inbox-support` (lead number, sorting, multi-value include and exclude filters, search by lead number, `travelEndDate` on list rows, `GET /admin/staff/options`); it starts after the API's current slice `M3-05`.
- API dependency: the admin role, leads scoped to the assignee for sales and dashboard counts per person come from API `M2-10-admin-role-and-lead-visibility` (decision 29). Built; mockup round 3 and `M2-03` used it, and the web ran `npm run generate:type`.
- API dependency: in production, verification and reset emails reach only the Resend account owner until API `M2-11-gmail-api-auth-email` ships (decision 31). Until then a live sign-up on `/register` gets no email unless it uses that address.
- Decisions on the screens (Q1 to Q16) live in spec `M2-08-m2-mockups`; the build slices follow them.

**Acceptance criteria**
- Each role sees only its allowed menu items
- A sales user cannot open a lead assigned to someone else, and only the super admin and admins can assign a lead
- A customer cannot open `/admin` by typing the URL
- Google and Facebook login work in production (apps configured by the owner)
- Super admin can create a staff user and that user logs in with the assigned role
