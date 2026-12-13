# M7-01 Accessibility pass

Status: approved (built December 12th, 2026; implemented once the owner's Lighthouse run passes)
Approved: December 12th, 2026 (owner, in chat: "approved - run prompt b").
Repo: web
Related spec: none (no API change); web `M0-04` (skip link), `M7-02` (Lighthouse runs), `M7-04` (error pages)
Drafted: December 12th, 2026; answered the same day: Q1 C, Q2 B, Q3 B, Q4 A. Reasons: `M7-01-accessibility-pass-notes.md`.

## Goal

Every screen (public, sign-in, account, admin) meets WCAG 2.1 AA for keyboard, screen reader, contrast and touch,
so a visitor or staff member can use the site without a mouse or with a screen reader.

## Non-goals

- New screens, features or visual redesigns; motion changes beyond the reduced-motion check (M8).
- WCAG AAA, Urdu text or right-to-left layouts (the site is English only).
- PDFs (quotations, receipts) and emails: the API's output, not this repo's pages.

## Acceptance criteria

- AC-1 Given the pass starts, then a findings list (page, problem, WCAG criterion, fixed or logged) for every page
  group (public, sign-in, account, admin, error pages) is recorded in `M7-01-accessibility-pass-notes.md`.
- AC-2 Given the pass ends, when Lighthouse mobile runs on the Vercel preview, then accessibility scores 90+ on the
  public pages (`/`, `/trips`, a trip, a destination, `/request-quote`, `/contact`), `/login`, `/account` and five
  admin pages (dashboard, leads, a lead, a quotation, a trip run) (Q1 C); scores go in the notes.
- AC-3 Given any layout (public, sign-in, account, admin), when a person presses Tab first, then "Skip to content"
  appears and moves focus to the page's main content.
- AC-4 Given any page, then it has one `h1`, headings that skip no level, and `header`, `nav`, `main` and `footer`
  where shown; two navigations on one page have different names ("Main", "Footer", "Admin").
- AC-5 Given keyboard only, then Tab reaches every control in visual order with the focus ring visible; Escape closes
  every dialog, sheet, menu and popover, and focus returns to the control that opened it.
- AC-6 Given the lead board and the destination map picker, then each works by keyboard: a lead moves to another
  column without a mouse; the map has a name, arrow keys move it, and the chosen point is read out.
- AC-7 Given any input, icon-only button or photo, then it has an accessible name: a label, an `aria-label`, or
  useful `alt` text (empty `alt` for decoration). Links that read the same ("View") name their target.
- AC-8 Given a form submitted with errors, then focus moves to the first invalid field, each error is linked to its
  field (`aria-invalid`, `aria-describedby`), and success or failure toasts are announced.
- AC-9 Given any text, then contrast is at least 4.5:1 (3:1 for large text, icons and field borders) in light and dark,
  including captions on photos; no status (lead, payment, booking) is shown by color alone.
- AC-10 Given public, sign-in and account pages, and admin pages on a phone, then tap targets are at least 44 px;
  admin tables on a desktop at least 24 px (Q3 B). At 320 px or 200 % zoom, only tables scroll sideways.
- AC-11 Given a change that removes a label, `alt` text or a valid role, then CI fails: the full `jsx-a11y` lint
  rules on the code, and `axe-core` checks in the layout and shared form tests on the rendered page (Q2 B).

## Affected modules

- Layouts: `(public)/layout.tsx`, `(auth)/_components/AuthFrame.tsx`, `(public)/account/layout.tsx`,
  `_components/layout/AdminShell` (AC-3, AC-4); `SiteHeader`, `SiteFooter`, the admin rail (nav names).
- Shared form fields and toasts in `src/app/_components/shared` (AC-7, AC-8); `admin/leads/_components/LeadBoard`
  and `admin/_components/MapPicker` (AC-6).
- Any route component the AC-1 audit flags; `eslint.config.mjs`, an axe test helper in `src/test` (AC-11).
- `package.json`: dev packages `eslint-plugin-jsx-a11y` (already installed by Next, now listed) and `axe-core` (new).
- `docs/design/DESIGN.md` (contrast table, tap target rule) and the mockups whose look a fix changes (Q4 A).

## API contract

Not applicable: no endpoint is added or changed.

## Data and transaction behavior

Not applicable: no data, query or form submit behavior changes; only markup, names, focus and styles.

## Authorization behavior

Not applicable: no route, menu or button changes who can see it. The admin pages are audited signed in per role.

## Error behavior

- Loading, empty and error states are audited like the rest: a loading area is `aria-busy`, an error is announced.
- Error pages from M7-04 (404, "Something went wrong", maintenance) are in the AC-1 audit.

## Observability behavior

Not applicable: no new events. No console errors on the AC-2 pages.

## Decisions (owner, December 12th, 2026)

- Q1 C: Lighthouse accessibility 90+ on the public pages, `/login`, `/account` and five admin pages (AC-2).
- Q2 B: full `jsx-a11y` lint rules plus `axe-core` in component tests; `axe-core` is an approved new dev package.
- Q3 B: 44 px tap targets, except 24 px minimum in admin tables on a desktop (AC-10).
- Q4 A: a fix that changes the look updates the mockup and DESIGN.md in this slice.

## Assumptions

- The audit uses the Playwright MCP (keyboard, 375 and 1280 px) and Lighthouse in Chrome DevTools; no paid tool.
- Admin pages are audited on the local API with the M7-05 test staff accounts.

## Test evidence

Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1, AC-2 | Manual | notes file, Vercel preview | audit list; Lighthouse mobile scores |
| AC-3 | Component | the four layout tests | skip link first, targets `main` |
| AC-4 | Component | the four layout tests, `SiteFooter.test.tsx` | landmarks; nav names; one `h1` per route test |
| AC-5 | Component, manual | dialog, sheet and combobox tests; Playwright | Escape closes, focus returns; Tab order |
| AC-6 | Component | `LeadBoard` and `MapPicker` tests | moves a lead by keyboard; map named, point announced |
| AC-7 | Component, lint | flagged components' tests; ESLint | names by role and label |
| AC-8 | Component | shared form field and form tests | focus first invalid; error linked; toast role |
| AC-9 | Unit, manual | new contrast test in `globals.test.ts`; Playwright | DESIGN.md pairs pass; photo captions |
| AC-10 | Manual | Playwright 320 and 375 px, 200 % zoom | tap sizes; no sideways scroll |
| AC-11 | Lint, component | `eslint.config.mjs`; the four layout and shared form tests | bad markup fails lint; no axe violations |

Red (December 12th, 2026): the lint guard found none of the 4 rules under Next's own config; the layout tests found no
skip link in the sign-in and admin layouts and no focusable `main`; the amber-link check listed 7 class strings; the
logo, contact strip, WhatsApp and sign-in landmark tests failed; axe failed `/account`, the lead page and the trip run
(nameless loaders, `<dl>` children). The contrast test and the field, board and map tests passed at once (guards);
the contrast test failed when `--muted-foreground` was lightened, so it can catch a weak token.

Green: 379 files, 2,690 tests; lint, typecheck and format check clean. Browser (axe, Playwright, local API):
0 violations on 12 public and sign-in pages at 375 and 1280 px, light and dark; no sideways scroll at 320 px;
skip link then visible focus on every stop. Lighthouse on a preview (AC-2) is the owner's.

## Implementation notes

- Full audit in `M7-01-accessibility-pass-notes.md`: 16 problems fixed, 1 false positive.
- Links on light surfaces are text colour and underlined, as the mockups draw them; amber stays for navy only.
- `sm` and `icon-sm` buttons are 44 px on touch screens (`pointer-coarse:`), 36 px with a mouse (Q3 B).
- Loaders are `role="status"`, so "Loading your bookings" is read out; tests find them by that role.
- One `eslint-disable` (`no-autofocus` on the category rename field, which replaces the button just pressed).

## Open after the build

- AC-2: Lighthouse mobile on the preview for the 13 pages of Q1 C, admin signed in; scores go in the notes file.
