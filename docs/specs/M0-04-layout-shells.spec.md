# M0-04 Layout shells

Status: implemented
Repo: web
Related spec: none (no API endpoint). Builds on M0-07, M0-12 and M0-13.
Approved: November 1st, 2026 (owner in chat, with the decisions below)

## Goal

Every public page gets the approved site frame from the landing mockup: skip link, header with the main navigation, a mobile menu, the footer and the floating WhatsApp button. M1 pages then only build their own content inside `<main>`.

Revision 1 (owner, November 1st, 2026): the code follows the sibling project CaseInvestigation (`src/app/_components`, `src/hooks`, one `src/lib/constants.ts`, no files for 2 or 3 lines of code). Behaviour and acceptance criteria are unchanged; the files below were merged and moved.

## Non-goals

- No page content. The home page keeps its placeholder heading until M1-01.
- No admin layout (sidebar, topbar) and no account layout in this slice. Their mockups come in batch 2 (admin shell, M2) and batch 5 (customer dashboard, M5), so building them now would be redone. They move to M2-03 (route protection and role menu) and the first M5 slice (decision 2).
- No route guards, sessions or role menus (M2).
- No SEO metadata beyond what exists (M1-07), no `/privacy` and `/terms` pages (M1-07; the footer links to them and they 404 until then).
- No analytics events (no analytics tool chosen yet).
- No changes to `docs/design/mockups`. Where the app must differ from the mockup (full office address, see Assumptions), the mockup stays as it is.

## Acceptance criteria

AC-1 (Frame and skip link)
Given any route in the `(public)` route group,
When it renders,
Then the page has, in order: a "Skip to content" link (the first focusable element, visible on focus, pointing to `#main`), a `<header>` with the logo link "Turaco Ventures, home" to `/`, a `<main id="main">` with the page, a `<footer>` and the floating WhatsApp link. `/status` stays outside the group and keeps no site frame.

AC-2 (Main navigation)
Given the header at 1024 px and wider,
When it renders,
Then a `nav` named "Main" lists Destinations, Trips, Hotels, Transport, About and Contact, linking to `/destinations`, `/trips`, `/hotels`, `/transport`, `/about` and `/contact`. The link for the current section has `aria-current="page"`, also on nested routes (`/trips/naran-kaghan` marks Trips); no link is current on `/`.

AC-3 (Header actions)
Given the header,
When it renders,
Then it shows a primary "Request a quote" link to `/request-quote` from 640 px, and the theme toggle (AC-5). Below 1024 px the "Main" nav is hidden and a "Menu" button is shown instead.

AC-4 (Mobile menu)
Given a width below 1024 px,
When the visitor presses "Menu",
Then the button gets `aria-expanded="true"` and a Sheet opens with a `nav` named "Mobile" (the six links of AC-2, with the same `aria-current`), a large "Request a quote" link and an outline "WhatsApp +92 305 3554532" link. Escape, the close button or choosing a link closes it, and focus returns to "Menu".
Revision 2 (AC-9 visual check, November 2nd, 2026): as in the mockup, the menu is a disclosure, not a modal. The Menu button's icon turns into an X and it is the close button; the Sheet is not modal (`modal={false}`), so there is no backdrop and no second close button.

AC-5 (Theme toggle)
Given the header,
When the visitor presses the "Dark mode" button,
Then the `dark` class is set on `<html>`, the button has `aria-pressed="true"`, and the choice is kept for the next visit. Before any choice the theme follows the system setting, and the page shows no flash of the wrong theme on load.

AC-6 (Solid and overlay header)
Given the header has two modes, solid (default) and overlay (transparent over a photo hero),
When the page is in overlay mode and the visitor scrolls more than 8 px, or opens the mobile menu,
Then the header turns solid (`data-solid="true"`: background, border, shadow, ink text), and turns back at the top. The header carries `data-overlay` (route mode) and `data-solid` (`isHeaderSolid`: not an overlay route, or scrolled, or menu open); solid headers are sticky, overlay headers are fixed over the hero. The logo shows `Logo.png` on the solid light header and `logo-on-dark.png` in overlay mode and in dark mode (DESIGN.md "Logo"). In this slice every route is solid; the overlay route list is empty until M1-01 adds `/`.

AC-7 (Footer)
Given the footer,
When it renders,
Then it shows on navy: the `logo-on-dark.png` logo (alt "Turaco Ventures: Mountains are calling you") and the one-line description; "Explore" (Destinations, Trips, Hotels, Transport) and "Company" (About us, Contact, Request a quote) navs; "Contact" with both phone numbers as `tel:` links, the full office address, and Facebook and Instagram icon links with accessible names; and a bottom line "© <current year> Turaco Ventures. All prices in PKR." with Privacy (`/privacy`) and Terms (`/terms`). The year is the current year in Pakistan time.

AC-8 (Floating WhatsApp button)
Given the company WhatsApp number in the site constants,
When any public page renders,
Then a fixed round link at the bottom right opens `https://wa.me/<digits>` and is named "Chat with us on WhatsApp, +92 305 3554532". The same number and link feed the mobile menu link (AC-4). The number is an app constant, not an environment variable (decision 3).

AC-9 (Responsive and visual match)
Given `npm run dev`,
When `/` is screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`),
Then the header, mobile menu (open, at 375 px), footer and WhatsApp button match `m1-01-landing.html` (solid header state), with no sideways scrolling and tap targets of at least 44 px.

AC-10 (Repo checks)
Given the changes,
When `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and `npm run build` run,
Then all pass, no hand-written file is over 200 lines, and the only `package.json` change is the `next-themes` dependency (decision 1).

## Affected modules

- Routes: `src/app/(public)/layout.tsx` (skip link, header, `<main id="main">`, footer, WhatsApp button) and `src/app/(public)/page.tsx` (moved from `src/app/page.tsx`). `src/app/layout.tsx` gets the `next-themes` provider and `suppressHydrationWarning` on `<html>`.
- `src/app/_components/layout/` (new):
  - `SiteHeader/index.tsx` (client: `usePathname`, `useScrolled`, menu state; logo, header modes), `SiteHeader/MainNav.tsx`, `SiteHeader/MobileMenu.tsx`, `SiteHeader/ThemeToggle.tsx` (calls `useTheme`)
  - `SiteFooter.tsx`, `WhatsAppButton.tsx`
- `src/hooks/use-scrolled.ts` (new).
- `src/lib/constants.ts` (new): company name, tagline, description, `CURRENT_YEAR` (Asia/Karachi), WhatsApp number and link, phone numbers, office address, social links, logo paths, page links, nav lists and `OVERLAY_HEADER_ROUTES`.
- `src/lib/utils.ts`: `isActiveLink(pathname, link)` for `aria-current`.
- `src/app/_components/shared/icons/BrandIcons.tsx` (new): WhatsApp (Simple Icons, CC0), Facebook and Instagram (Lucide's former icons, ISC) as inline SVG.
- `src/app/_components/ui/`: shadcn `button` (restyled to `ui-button`: pill, 44 px default, variants `inverse`, `outline-inverse`, `whatsapp`, sizes `sm`, `lg`, `icon`, `icon-sm`) and `sheet`.
- `components.json`: aliases `@/app/_components` and `@/app/_components/ui` (they pointed at `@/_components`).
- Page container tokens (the app had no `ui-container`): `--spacing-gutter` and `--container-page` in `@theme inline` of `src/app/globals.css` give `px-gutter` and `max-w-page`; mirrored in `docs/design/mockups/mockup.js` and listed in `docs/design/DESIGN.md`; parity expectations in `src/app/globals.test.ts`.
- `src/app/tailwind-conventions.test.ts`: allowlist entries for the Button's three `[&_svg]:` icon classes.
- `src/env.js`, `.env.example`: `NEXT_PUBLIC_WHATSAPP_NUMBER` removed (decision 3); docs that listed it updated.
- `package.json`, `package-lock.json`: `next-themes` (decision 1).
- `public/brand/logo.png`, `public/brand/logo-on-dark.png`: copies of `docs/design/mockups/assets/logo/` files.
- `docs/PROGRESS.md`.

## API contract

Not applicable: the layout shows static company details and calls no endpoint.

## Data and transaction behavior

- No server data, no query keys. Navigation items and contact details are constants in `src/lib/constants.ts`.
- The current section comes from `usePathname()` in the container, passed to views as `currentPath`.
- Theme choice is stored by the theme provider (localStorage `theme`); the server renders without knowing it.
- The layout is a server component; only the header pieces that need the pathname, scroll position or theme are client components.

## Authorization behavior

Not applicable: public pages, every visitor (guest or signed in) sees the same frame. Account and admin links arrive with M2.

## Error behavior

- No loading, empty or error states: nothing is fetched.
- Logo images have `alt` text (or `alt=""` next to the visible company name in the header), so a failed image still leaves a named link.
- `/privacy`, `/terms` and the M1 routes show the default 404 until their slices ship (expected).

## Observability behavior

- No analytics events in this slice (a `whatsapp_click` event can come with the analytics choice in M1).
- No console errors or hydration warnings on `/` in light and dark (checked in AC-9).
- No personal data is logged.

## Mockup reference

- `docs/design/mockups/m1-01-landing.html`: skip link and header (lines 258 to 353), footer and floating WhatsApp button (lines 1199 to 1279). The other batch 1 mockups use the same header and footer.
- DESIGN.md sections "Logo", "Typography" (navigation, tagline), "Components" (Header, footer, floating WhatsApp; Mobile menu as Sheet; Theme toggle).

## Assumptions

- Header and footer are the same on every public page; only the header mode (solid or overlay) differs per route.
- Phone numbers are +92 305 3554532 (also WhatsApp) and +92 330 5978097, as in the approved mockups. Corrected November 9th, 2026 (owner): +92 305 3554532 is WhatsApp only and +92 330 5978097 takes calls and WhatsApp; spec M1-01 changes the footer's AC-7 links accordingly. The footer shows the full office address (D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan), as decided on October 29th, 2026.
- Social links: `https://www.facebook.com/turacoventures.pk` and `https://www.instagram.com/turacoventures.pk`.
- shadcn `button` and `sheet` need no new npm package (`radix-ui` and `class-variance-authority` are installed). If the CLI wants to add one, the agent stops and asks.

## Decisions (owner, November 1st, 2026)

1. Theme toggle: add `next-themes` (follows the system, remembers the choice, no flash on load). AC-5 stays.
2. Admin and account layouts move to M2-03 and the first M5 slice, built from their mockups (batch 2 and batch 5).
3. WhatsApp number: an app constant in `src/lib/constants.ts` ("it doesn't relate to env var"), not `NEXT_PUBLIC_WHATSAPP_NUMBER`. The variable is removed from `src/env.js` and `.env.example`.

## Test evidence

As built (revision 1 file layout):

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL) | `src/app/(public)/layout.test.tsx` | `renders skip link first, then header, main#main, footer and the WhatsApp link` (also AC-8: link name and wa.me URL) |
| AC-2 | Unit (Vitest) | `src/lib/utils.test.ts` | exact and nested paths, nothing on the home page; no match on a shared prefix |
| AC-2 | Component (RTL) | `src/app/_components/layout/SiteHeader/MainNav.test.tsx` | `lists six links in order and sets aria-current on the current one`, `marks no link on the home page` |
| AC-3 | Component (RTL) | `src/app/_components/layout/SiteHeader/index.test.tsx` | `shows the home logo link, main nav, Request a quote, theme toggle and Menu button` |
| AC-4 | Component (RTL) | `src/app/_components/layout/SiteHeader/MobileMenu.test.tsx`, `index.test.tsx` | opens with aria-expanded and lists the actions; closes on Escape and returns focus; works as a disclosure (the Menu button toggles it, no second close button); closes when a link is chosen; opens from the header |
| AC-5 | Component (RTL) | `src/app/_components/layout/SiteHeader/ThemeToggle.test.tsx` | `toggles dark mode with aria-pressed and remembers the choice`, `starts from the saved choice` |
| AC-6 | Hook (renderHook) | `src/hooks/use-scrolled.test.ts` | threshold on and off; reads the position on mount |
| AC-6 | Component (RTL) | `src/app/_components/layout/SiteHeader/index.test.tsx` | `is solid on routes without a photo hero and carries both logo files` |
| AC-7 | Component (RTL) | `src/app/_components/layout/SiteFooter.test.tsx` | explore and company navs; logo, tel links, address and social names; year line with privacy and terms |
| AC-9 | Manual (headless Chrome) | screenshots | done November 2nd, 2026, see below |
| AC-10 | Commands | n/a | lint, format:check, typecheck, test, build |

Red (November 1st, 2026, first build): every new test file failed with `Failed to resolve import` before the components existed; `src/app/globals.test.ts` failed 2 tests with `--spacing-gutter: expected undefined to be 'var(--space-gutter)'` before the page container tokens existed.

Green (revision 1, November 1st, 2026): `npm test`: 38 files, 135 tests passed, no React or jsdom warnings. `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` pass (`/` and `/status` prerendered). The overlay header mode has no test yet because no route uses it; M1-01 adds `/` to `OVERLAY_HEADER_ROUTES` and its test. The Pakistan-time year is a constant (`CURRENT_YEAR`), so the fake-time test was dropped.

AC-9 (November 2nd, 2026): the Playwright MCP was not loaded, so the check ran in headless Chrome over the DevTools protocol (a scratch script, no new package) against `npm run dev`. `/` was captured at 375 x 812 and 1280 x 800, light and dark, with the menu open at 375 px, and compared with `m1-01-landing.html` at the same sizes (scrolled, so its header is solid).

- Matches: the header at both widths and in both themes (logo, wordmark, tagline from `xs`, Main nav from `lg`, theme toggle, Request a quote), the footer columns and bottom row, the WhatsApp button. No sideways scrolling at either width, with the menu open or closed. In dark mode the `dark` class is set from the system theme.
- Fixed after the first pass:
  - The menu had a 36 px close button inside the Sheet and a blurred backdrop, while the mockup turns the Menu button into an X (red test first, see the AC-4 row).
  - When focused, the skip link had no padding (`not-sr-only` resets padding; now `focus:px-4 focus:py-3`).
  - Footer links shorter than 44 px wide (Trips, Hotels, Terms) are now `min-w-11`; the legal links align right on desktop so the row still ends at the edge.
  - The footer logo width is 112 (96 x 1460 / 1257 = 111.5), which stops next/image's "width or height modified" warning.
- Second pass: every visible tap target at 375 px is at least 44 px (the skip link only shows on focus). The console shows no errors or hydration warnings except the two below.
- Owner decisions (November 2nd, 2026): the footer keeps the full office address (`OFFICE_ADDRESS` in `constants.ts`), not the mockup's "Islamabad, Pakistan". The owner added `public/brand/logo.ico`; the root metadata links it (`icons: { icon: LOGO_ICON }`, test `src/app/layout.test.tsx`), so the browser no longer asks for `/favicon.ico`. On the placeholder page the footer logo is in the first screen, so Next suggests `loading="eager"` for it; this goes away when M1-01 adds the hero.
