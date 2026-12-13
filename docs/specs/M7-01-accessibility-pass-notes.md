# M7-01 Accessibility pass: notes

Spec: `M7-01-accessibility-pass.spec.md`. The audit findings (AC-1) and Lighthouse scores (AC-2) go here during the build.

## What the code showed before the pass (December 12th, 2026)

- Only the public layout has a "Skip to content" link; the sign-in frame, account layout and admin shell do not.
- ESLint uses only the few `jsx-a11y` rules in Next's `core-web-vitals` config; the plugin is installed through
  `eslint-config-next`, not listed in `package.json`.
- No test checks the contrast pairs in DESIGN.md; no component test runs an accessibility checker.
- The lead board uses `@dnd-kit/core`; the destination map picker (`MapPicker`, Leaflet) already moves with arrow keys.

## Decisions (owner, December 12th, 2026, in chat: "1 c, 2 b, 3 b, 4 a")

- Q1 Which pages must score 90+? Options: A public only; B plus `/login` and `/account`; C B plus five admin pages.
  Answer C. Reason: every page is audited anyway, the score is the proof; staff use admin all day.
- Q2 Which check keeps it fixed? Options: A full `jsx-a11y` lint rules; B A plus `axe-core` in component tests
  (new dev package); C manual only. Answer B. Reason: lint catches markup, axe catches names and roles after render.
- Q3 Tap target size? Options: A 44 px everywhere; B 44 px except admin tables on a desktop (24 px minimum, the
  WCAG 2.2 AA floor); C 24 px everywhere. Answer B. Reason: 44 px rows would double the length of admin tables.
- Q4 A finding that changes the look? Options: A fix here and update the mockup and DESIGN.md; B update the mockup
  later; C its own slice. Answer A. Reason: the mockups stay the reference.

## Findings (AC-1, December 12th, 2026)

How: axe-core 4.14 in Chromium (Playwright MCP) on 16 public, sign-in and error pages at 375 and 1280 px, light and
dark, with the local API's data; a keyboard walk; tap sizes with touch on (`pointer: coarse`); reflow at 320 px.
Admin and account pages through axe in their screen tests (no staff login in the browser, see Open).

| Page group | Problem | WCAG | Status |
|---|---|---|---|
| Public legal pages, Markdown text, account and admin links | Amber link text on sand or card, 1.8:1 | 1.4.3 | Fixed: text colour, underlined |
| Admin dashboard cards | "View quotations", "View trip runs", "View all leads" amber on card | 1.4.3 | Fixed: as the mockup (plain text) |
| Editor `rich-text` links (app and mockup) | Amber | 1.4.3 | Fixed in `globals.css`, `mockup.js`, DESIGN.md |
| Public header, sign-in frame | Logo link named "Turaco Ventures, home" but shows the tagline too | 2.5.3 | Fixed: name from its words, tagline hidden |
| Home contact strip | Facebook card: name and words did not match (no space) | 2.5.3 | Fixed |
| Public pages | Floating WhatsApp button outside landmarks | 1.3.1 | Fixed: `aside` "WhatsApp chat" |
| Sign-in pages | Photo panel and help line outside landmarks; no header | 1.3.1 | Fixed: `aside` "Welcome", `header`, `footer` |
| Sign-in, admin | No skip link | 2.4.1 | Fixed: `SkipLink` in both; `main` takes focus |
| Account and admin loaders (17) | Named `div` without a role, so the name is never read | 4.1.2 | Fixed: `role="status"` |
| Lead page, trip run figures | `<dl>` holding more than `dt` and `dd` | 1.3.1 | Fixed |
| Small buttons (`sm`, `icon-sm`, 36 px) | Under 44 px on phones | 2.5.5 (Q3 B) | Fixed: 44 px with touch, mockup too |
| Legal pages "Questions?" | Contact links 26 px tall | 2.5.5 (Q3 B) | Fixed: 44 px rows |
| Trip page at 320 px | WhatsApp button pushed the page 17 px sideways | 1.4.10 | Fixed: wraps under 360 px |
| Admin tab bars, photo viewer | Arrow keys on a non-focusable wrapper (lint) | 2.1.1 | Fixed: keys on the tabs, viewer listens while open |
| Markdown headings and links | Content passed through props (lint) | 4.1.2 | Fixed |
| Hero pages, light | Cream logo over the navy hero reported as 1.03:1 | 1.4.3 | False positive: axe reads the page colour, not the hero |

Already fine: one `h1` per page, named navigations, focus ring on every stop, Escape and focus return in dialogs,
fields' labels, errors and focus on the first invalid field, lead moves by keyboard, map by arrow keys, reduced motion.

## Lighthouse accessibility, mobile (AC-2)

Not run yet: it needs the Vercel preview of this branch, and the five admin pages need a signed-in staff browser.
The owner runs it (Chrome DevTools, mobile) on `/`, `/trips`, a trip, a destination, `/request-quote`, `/contact`,
`/login`, `/account`, `/admin`, `/admin/leads`, a lead, a quotation and a trip run, and records the scores here.
