# Mockups

Static HTML review material for the Turaco web app. Never deployed, never imported by the app. Rules: `docs/reference/mockup-brief.md` (section 10) and skill `html-mockup`. Design system: `docs/design/DESIGN.md`.

## How to open

Double-click `index.html`, or serve this folder (for example `python -m http.server 4173` from here) and open <http://127.0.0.1:4173/>. Screens need an internet connection only for the Tailwind browser script (`@tailwindcss/browser@4.3.3`, mockups only).

Review every screen at 375 px and 1280 px, in light and dark (the moon or sun button in the header).

## Status

| Screen | File | Route | Milestone | Status |
| --- | --- | --- | --- | --- |
| Design system (tokens, components) | `mockup.css`, `index.html`, `../DESIGN.md` | none | M0-07 | approved (October 24th, 2026). M0-17 (approved November 14th, 2026): the Date Picker sample in `index.html` |
| Landing page | `m1-01-landing.html` | `/` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 24th, 2026). M0-17 (approved November 14th, 2026): footer and contact strip numbers, office address |
| Destinations list | `m1-02-destinations-list.html` | `/destinations` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026; layout only, content comes from the API); filter design: A card with chips (owner, November 2nd, 2026). M0-17 (approved November 14th, 2026): footer numbers and office address |
| Destination detail (sample: Naran & Kaghan) | `m1-03-destination-detail.html` | `/destinations/[slug]` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026; layout only, content comes from the API); gallery "+N" and slides viewer added the same day at the owner's request. M0-11 revision 2 (approved October 26th, 2026): "Hotels in Naran" uses the shared hotel card (photo carousel, "View photos", "Get a quote").. M0-17 (approved November 14th, 2026): no "Group trip / Private trip" label, "Trips from", no map district line; footer |
| Trips list | `m1-04-trips-list.html` | `/trips` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026); filter design: A card with chips (owner, November 2nd, 2026). M0-17 (approved November 14th, 2026): footer numbers and office address |
| Trip detail (sample: Naran, Kaghan & Babusar Top) | `m1-05-trip-detail.html` | `/trips/[slug]` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026); photo viewer: slides (chosen); itinerary: timeline (owner, November 2nd, 2026). M0-17 (approved November 14th, 2026): no "Group trip" fact, no departure notes; footer |
| Hotels | `m1-06-hotels.html` | `/hotels` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026); quick-quote dialog per item; filter design: A card with chips (owner, November 2nd, 2026). M0-11 revision 2 (approved October 26th, 2026): photo carousel and "View photos" gallery on every card.. M0-17 (approved November 14th, 2026): "Let us choose" room type, "Other countries" code input, "Too many" dialog state, Date Pickers with the open calendar sample; footer |
| Transport | `m1-07-transport.html` | `/transport` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026); quick-quote dialog per item; filter design: A card with chips (owner, November 2nd, 2026). M0-11 revision 2 (approved October 26th, 2026): photo carousel and "View photos" gallery on every card.. M0-17 (approved November 14th, 2026): "Up to <n> passengers", "Other countries" code input, "Too many" dialog state, Date Picker; footer |
| Request a quote (two steps, thank-you message on the same page) | `m1-08-request-quote.html` | `/request-quote` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026). M0-17 (approved November 14th, 2026): Date Pickers, "Other countries" code input, "Too many" state, the add-on note in "Sent"; footer |
| Contact | `m1-10-contact.html` | `/contact` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026). M0-17 (approved November 14th, 2026): WhatsApp-only first number, full office address, "Other countries" code input, "Too many" state; footer |
| About (story and figures are placeholders) | `m1-11-about.html` | `/about` | M1 | approved (November 28th, 2026, M2-12 round 2: searchable dropdowns, joined phone box, motion). Before: approved (October 25th, 2026; story, "why travel with us" and figures are placeholders). M0-17 (approved November 14th, 2026): footer numbers and office address |

| Header "Sign in" and account menu on the ten M1 screens above (header only) | `m1-01` to `m1-08`, `m1-10`, `m1-11` | all public pages | M2 (M2-08 Q2) | approved (November 17th, 2026; drafted November 16th, 2026). "Mockup only" switch at the bottom left: signed out, customer, staff |
| Sign in | `m2-01-login.html` | `/login` | M2 (M2-08 round 1) | approved (November 17th, 2026) |
| Create an account | `m2-02-register.html` | `/register` | M2 (M2-08 round 1) | approved (November 17th, 2026) |
| Forgot password | `m2-03-forgot-password.html` | `/forgot-password` | M2 (M2-08 round 1) | approved (November 17th, 2026) |
| Reset password | `m2-04-reset-password.html` | `/reset-password?token=...` | M2 (M2-08 round 1) | approved (November 17th, 2026) |
| Verify email (design B, countdown, Q5) | `m2-05-verify-email.html` | `/verify-email` | M2 (M2-08 round 1) | approved (November 17th, 2026; design B) |
| Accept staff invite | `m2-06-accept-invite.html` | `/accept-invite?token=...` | M2 (M2-08 round 1) | approved (November 17th, 2026) |
| Admin shell and dashboard (layout A, icon rail, Q16) | `m2-07-admin-dashboard.html` | `/admin` | M2 (M2-08 round 2) | approved (November 18th, 2026; layout A) |
| No access, 403 (staff and customer, Q9) | `m2-08-forbidden.html` | `/403` | M2 (M2-08 round 2) | approved (November 18th, 2026) |
| Leads inbox | `m2-09-leads-inbox.html` | `/admin/leads` | M2 (M2-08 round 3) | approved (November 26th, 2026; filter design A) |
| Lead detail | `m2-10-lead-detail.html` | `/admin/leads/[id]` | M2 (M2-08 round 3) | approved (November 26th, 2026) |
| Staff and invites (super admin) | `m2-11-staff.html` | `/admin/staff` | M2 (M2-08 round 4) | approved (November 26th, 2026) |
| Profile (customer and staff, Q14) | `m2-12-profile.html` | `/account/profile` | M2 (M2-08 round 4) | approved (November 26th, 2026) |

Spec M2-12 round 2 (drafted November 27th, 2026, approved by the owner on November 28th, 2026): the ten M1 screens get the searchable dropdown in place of every native select (search from 8 options, group headings, "No matches"), the phone country code and number in one box, the one city list with "Other city" and "Which city?" (quote page and transport dialog), and the motion of DESIGN.md: menus and date pickers grow in, dialogs fade and the quote sheet slides up, preview states fade in, cards lift on hover, buttons shrink slightly when pressed, sections fade up as they come into view and hero photos move slower than the page (from 1024 px with a mouse). Reduced motion turns all of it off. Content and layout are unchanged.

Auth page frame (Q1), chosen by the owner on November 17th, 2026, for every round 1 screen: the split screen (A) on desktop, from 1024 px, and the glass card over the photo (B) on phones and tablets. The files open in this frame (`data-state="split-glass"` on `#frame`). Options A, B and C are kept in the code, not removed: their "Frame" switch is commented out in each file's mockup bar; uncomment it to preview them again.

Verify page design (Q5), chosen by the owner on November 17th, 2026: B, the countdown. When the link worked, the page goes on to sign in by itself after 5 seconds, with "Sign in now" and "Stay on this page" (the "Countdown stopped" state). Options A and C stay in the code; their "Design" switch is commented out in the mockup bar of `m2-05`.

Round 1 approved by the owner on November 17th, 2026: the six screens and the header menu. Later changes come as a follow-up.

Round 2 (drafted November 17th, 2026, approved by the owner on November 18th, 2026): `m2-07` shows the admin shell and dashboard in the three Q16 layouts ("Layout" switch: A icon rail with a Ctrl K command palette, B floating sidebar with bento tiles, C top bar), with "Role" (the spec's Authorization table), "Menu" (Q7: the full design or only what M2 builds) and "Dashboard" (ready, loading, error, no leads yet, later preview) switches. `m2-08` shows the 403 page for staff in the admin shell and for customers in the chosen sign-in frame ("Who" switch). Layout (Q16), chosen by the owner on November 17th, 2026: A, the icon rail with the command palette. The files open in it (`data-state="a"` on `#shell`); options B and C are kept in the code, not removed: their "Layout" switch is commented out in the mockup bar of `m2-07` and `m2-08`; uncomment it to preview them again. The 403 page and rounds 3 and 4 follow A.

Round 3 (drafted November 26th, 2026, waiting for the owner's review): `m2-09` leads inbox and `m2-10` lead detail in the approved shell (layout A), drafted to the Tendly quality reference (DESIGN.md). Switches: Role, Menu (Q7), and List (`m2-09`) or Page, Update and Note (`m2-10`). In `m2-09` the search, the Open / New / Finished / All views and the three selects filter the sample rows, and `?status=new` opens it on New (the `m2-07` count card links there). The Leads links in `m2-07` and `m2-08` now open `m2-09`, and the dashboard rows open `m2-10`.

Round 3 revision (owner's review of November 26th, 2026; waiting for review): a "Filters" switch in `m2-09` with three options (A smart chips, recommended; B a side drawer; C a search bar), the columns "Received on", "Name/Contact" and "Planned Date and Persons", lead numbers ("TV 2611.58"), rows per page, sortable columns, searchable dropdowns (shadcn Combobox) in `m2-09` and `m2-10`, and enter transitions that switch off with reduced motion. The other screens get these through the slices logged in `docs/PROGRESS.md`.

Filter design chosen by the owner on November 26th, 2026: A, the smart chips. Options B (drawer) and C (search bar) stay in `m2-09`; their "Filters" switch is commented out in the mockup bar. Second review the same day: each chip (Status, Assigned to, Source, Request) is a searchable multi-select with Include and Exclude, "Received on" shows the source icon, the date and "Website (9:42 AM)", "Name/Contact" puts the lead number and phone under the name, "Request and Persons", "Expected Dates" with the end date when known, and the status centred. Dropdowns open as bottom sheets below 1280 px.

Third review (owner, November 26th, 2026): calmer table cells (no avatars or chips in the lead cell; the lead number in the info colour beside the phone; the place first in the request cell, then the type and persons; "5 days" under the expected dates), "More filters" in a dialog, and on `m2-10` one "Expected dates" tile, "5 days (Fri-Tue)", icons on the fact tiles, the category as a badge, and one notes search that matches the note text and who added it.

Round 3 approved by the owner on November 26th, 2026 (`m2-09` with filter design A, and `m2-10`).

Round 4 (drafted November 26th, 2026, approved by the owner the same day; M2-08 is complete):

- `m2-11` staff, in the layout A shell: Staff and Invites tabs, Role and Status filters as searchable multi-selects with Include and Exclude (section 8), a table from 1280 px and cards below, and a "⋯" menu on each row. Dialogs for invite (the link shown once, with "Copy link" and "Share on WhatsApp", Q15), change role, deactivate, reactivate and cancel invite, each with its own "Mockup" state switch. Switches: Role (other roles see the 403 view), List (ready, loading, no invites, no match, error) and Toast.
- `m2-12` profile, in the public site frame with "Back to admin" for staff (Q14): Details (contact with a second phone and preferred contact, about you with city and date of birth, emergency contact), a read-only Account card (verified email, member since, last sign-in, sign-in methods) and Change password with "Confirm new password". Switches: Who (customer or staff), Details and Password states. Avatars show the photo when there is one, otherwise the first letters of the first and last names (decision 35); the sample people have no photo.

Planned later: privacy and terms (`/privacy`, `/terms`, M1-07). Their links go to `index.html#planned`.

## Files

| Path | What |
| --- | --- |
| `mockup.css` | Design tokens (light and dark), fonts and the `ui-*` base components |
| `mockup.js` | Theme bridge for Tailwind, disclosures, tabs, preview state switches (with focus moves), list filters (search, toggle buttons, selects), the photo viewer and quick-quote dialog, URL prefill for links and form fields, mockup forms that never submit, and (M2-08) password show or hide, `aria-invalid` per preview state (`data-invalid-in`) and menus that close on an outside click (`data-menu`), and (M2-08 round 2) focus into an opened panel (`data-autofocus`), focus back to the opener when a sheet closes (`data-return-focus`) and Ctrl K for the command palette (`data-command-open`), and (M2-08 round 3 review) the searchable Combobox (`data-combobox`, with search, Arrow keys and shared `data-key`), sortable columns (`data-sort-button`, `aria-sort`), filter counts (`data-filter-count`) and shared search boxes; only flips `aria-*` and `data-*` attributes and form values |
| `assets/logo/` | Owner logo files (unchanged) and `logo-on-dark.png`, the dark variant generated from `Logo.png` (rules in `../DESIGN.md`) |
| `assets/fonts/` | Fraunces and Barlow `.woff2` with their OFL licence files |
| `assets/images/` | Owner photo library (originals, unchanged) |
| `assets/images/web/` | Web-size placeholder copies used by the screens; replace file for file with final photos. Internet photos and their licences: `CREDITS.md` |
| `assets/patterns/topo.svg` | Contour lines for navy bands |
| `assets/trip ad creatives/` | Reference only, not used on pages |
