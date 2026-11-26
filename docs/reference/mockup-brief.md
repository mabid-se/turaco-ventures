<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 10. Mockup brief (HTML mockups built by the coding agent)

No designs exist yet. The AI coding agent will create the mockups **inside this repo as plain HTML files**. They are review material and a visual reference for building the real Next.js screens. They are never deployed and never imported by the app.

### 10.1 How the mockup phase works

1. **Brand inputs** (the owner provides what exists; the agent uses neutral placeholders for the rest so nothing is blocked): logo file, brand colors, preferred fonts, 10-20 real trip photos, company phone and WhatsApp number, office address, social links (Facebook and Instagram: turacoventures.pk).
2. **Design system first (one chat).** The agent writes `docs/design/DESIGN.md` (palette, typography, spacing, radius, shadows, tone, list of reusable components) and `docs/design/mockups/mockup.css` (the design tokens as CSS variables). The owner reviews and approves these before any screen is made.
3. **Screens in small batches (two or three per chat).** One HTML file per screen. Each screen is responsive (mobile and desktop in the same file, using breakpoints), so there is no separate mobile file.
4. **Review in the browser** at 375 px (phone) and 1280 px (desktop). Send ALL feedback for a screen in one message.
5. **Approve and record.** Mark the screen approved in `docs/design/mockups/README.md`.
   Each mockup batch also gets a short spec in `docs/specs/` (section 14) with "Tests: n/a (mockup)", so the screen list and acceptance checks are written down before the agent starts.
6. **Build from the mockup.** When implementing the real screen, the `design-handoff` skill converts the approved HTML into Next.js + shadcn/ui components.

**Mock up just in time.** Create mockups for a milestone's screens right before building that milestone, not all 25+ screens up front. Early screens teach you what you want, and later milestones will change some decisions. This also saves credits.

### 10.2 Files and conventions

```
docs/design/
  DESIGN.md                 # approved design system
  mockups/
    README.md               # status table: screen, milestone, approved yes/no
    index.html              # links to every screen
    mockup.css              # tokens (CSS variables) + shared base styles
    assets/                 # logo, photos, placeholders (no hotlinked images)
    m1-01-landing.html
    m1-02-trips-list.html
    ...
```

Rules for every mockup file:

- **Single HTML file per screen**, opened directly in the browser (no build step).
- **Tailwind utility classes** (Tailwind's CDN script is acceptable for mockups only), so class names carry over to the real project. Match the Tailwind major version used in the project (verify at M0). Production uses the compiled Tailwind, never the CDN.
- **Tokens only:** colors, radius and fonts come from CSS variables in `mockup.css`, named like shadcn/ui's theme variables (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--border`, `--ring`, `--radius`). Then the handoff to shadcn/ui is nearly one-to-one. No hard-coded hex colors inside screen files.
- **Shape components like shadcn/ui** (button, input, card, badge, tabs, dialog, table, dropdown) so each maps to a real component. No custom widgets.
- **No inline styles and no `<style>` blocks inside screen files.** All styling comes from Tailwind classes and `mockup.css`.
- **State through attributes, not class swapping.** Selected, pressed, expanded, invalid and status states use `aria-*` or `data-*` attributes with Tailwind variants (for example `aria-selected:bg-primary`, `data-[status=won]:text-success`). The small script only flips attributes.
- **Dates and money formatted like the app:** `May 12th, 2026`, `PKR 45,000`.
- **No JavaScript frameworks.** A few lines of plain JavaScript are allowed only for toggles (mobile menu, tabs, step 1 to step 2 of the quote form, dialogs).
- **No hotlinked images or fonts.** Use files in `assets/` or CSS gradient placeholders. System fonts or a locally included font.
- **Realistic sample data**, not lorem ipsum: Pakistani destinations (Hunza, Skardu, Swat, Naran, Murree), PKR amounts with thousand separators (for example `PKR 45,000`), plausible names and dates.
- **Show states:** where relevant, include loading, empty and error versions at the bottom of the file or behind a small toggle.
- **Accessibility basics:** labels on inputs, visible focus, readable contrast, 44 px tap targets on mobile.
- **Header comment** in each file: screen name, route it will become, milestone, audience (visitor, customer, staff role).

### 10.3 Screens to mock up (in build order)

Mock up each batch just before its milestone.

| Batch | Milestone | Screens |
|---|---|---|
| 1 | M1 (public site) | Landing page; trips list with category filters; trip detail with day-by-day itinerary; destinations list; destination detail (photos, attractions, hotels, map placeholder, tips); hotels listing and transport listing; request-quote form (two steps) and thank-you state; contact and about |
| 2 | M2 (auth and admin shell) | Login and register; forgot and reset password; verify email; accept invite; header "Sign in" and account menu; admin shell (sidebar, topbar) with dashboard; 403 page; website leads inbox and lead detail; staff management; profile (spec M2-08) |
| 3 | M3 (content panels) | Destination form (images, attractions); trip form with itinerary builder, inclusions and departures; hotel form with room types and rates; vehicle form with rates; vendors list and form |
| 4 | M4 (leads and quotations) | Leads tracker (table and optional board) with add-lead form; quotation builder with line items and live total; quote PDF layout (A4 print style); public quote page (`/q/[token]`); WhatsApp text dialog (English and Urdu tabs); dashboard insights widgets on `/admin` (M4-08) |
| 5 | M5 (customer) | Customer dashboard; my quotes; my itineraries; my payments with receipt download; booking request dialog and status list; staff booking-requests list; write a review dialog and my reviews; reviews section on the trip page; staff review moderation list |
| 6 | M6 (operations and finance) | Trip run overview; expenses tab; **add-expense screen (phone, one-handed)**; payments tab with record-payment dialog; receipt PDF layout; trip summary and reports |
| 7 | M7 | 404 and error pages (the 403 page moved to batch 2, M2-08 Q9) |

**Tone:** friendly, trustworthy, family-oriented, adventurous. Northern Pakistan landscapes are the likely hero imagery.

**Dashboard quality reference (owner, November 25th, 2026):** admin and customer dashboard screens aim for the clean, interactive, modern level of https://demo.codeandchill.store/tendly/home (polish and interaction only; the Basecamp design system still applies). See `docs/design/DESIGN.md`, "Dashboard and admin pages: quality reference". The next admin mockups apply it, and the earlier drafted admin mockups are revised to match at the same time.

**Design rules:** one primary action per screen; PKR amounts right-aligned in tables; admin tables become card lists on small screens; the staff expense screen is designed phone-first and operable with one thumb.

### 10.4 Prompt templates for the agent

**Prompt 1 - design system (once)**

> Read AGENTS.md. Create `docs/design/DESIGN.md` and `docs/design/mockups/mockup.css` for Turaco Ventures, a domestic tourism company in Pakistan. Tone: friendly, trustworthy, family-oriented, adventurous. Brand inputs: [logo, colors, fonts or "use neutral placeholders"]. In `mockup.css`, define shadcn-style CSS variables (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--border`, `--ring`, `--radius`) for light mode, plus base styles for button, input, card, badge, table and tabs. In `DESIGN.md`, describe palette, typography, spacing, radius, tone and the component list. Also create `docs/design/mockups/README.md` (status table) and `index.html`. Do not create any screens yet. Reply with a 5-line summary.

**Prompt 2 - screens (per batch)**

> Read AGENTS.md, `docs/design/DESIGN.md`, `docs/milestones/<milestone file>` and the approved spec `docs/specs/<id>`. Create these mockup screens in `docs/design/mockups/`: [list 2-3 screens from section 10.3]. One responsive HTML file per screen (mobile 375 px and desktop 1280 px), Tailwind classes, tokens from `mockup.css` only, shadcn-like components, realistic PKR sample data, no external images or fonts, minimal plain JavaScript only for toggles. Include loading, empty and error states where relevant. Add each screen to `index.html` and to the `README.md` status table as "needs review". Use skill `html-mockup`. Reply with a 5-line summary and list anything you assumed.

**Prompt 3 - revisions**

> In `docs/design/mockups/<file>.html` make these changes only: [all feedback in one list]. Do not touch other files.

### 10.5 Mockup acceptance checklist

- [ ] Looks right at 375 px, 768 px and 1280 px, with no sideways scrolling
- [ ] Only tokens from `mockup.css` for color, radius and font
- [ ] Every control maps to a shadcn/ui component
- [ ] Sample data is realistic and PKR is formatted correctly
- [ ] Loading, empty and error states exist where they apply
- [ ] Inputs have labels; focus is visible; mobile tap targets are at least 44 px
- [ ] No external images, fonts or scripts (except the Tailwind CDN for mockups)
- [ ] The file is listed in `index.html` and `README.md`, and the owner has approved it
