# M0-04 Layout shells

Status: draft
Repo: web
Related spec: none (no API endpoint). Builds on M0-07, M0-12 and M0-13.

## Goal

Every public page gets the approved site frame from the landing mockup: skip link, header with the main navigation, a mobile menu, the footer and the floating WhatsApp button. M1 pages then only build their own content inside `<main>`.

## Non-goals

- No page content. The home page keeps its placeholder heading until M1-01.
- No admin layout (sidebar, topbar) and no account layout in this slice. Their mockups come in batch 2 (admin shell, M2) and batch 5 (customer dashboard, M5), so building them now would be redone. They move to M2-03 (route protection and role menu) and the first M5 slice. See open question 2.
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

AC-5 (Theme toggle; depends on open question 1)
Given the header,
When the visitor presses the "Dark mode" button,
Then the `dark` class is set on `<html>`, the button has `aria-pressed="true"`, and the choice is kept for the next visit. Before any choice the theme follows the system setting, and the page shows no flash of the wrong theme on load.

AC-6 (Solid and overlay header)
Given the header has two modes, solid (default) and overlay (transparent over a photo hero),
When the page is in overlay mode and the visitor scrolls more than 8 px, or opens the mobile menu,
Then the header turns solid (`data-scrolled="true"`: background, border, shadow, ink text), and turns back at the top. The logo shows `Logo.png` on the solid light header and `logo-on-dark.png` in overlay mode and in dark mode (DESIGN.md "Logo"). In this slice every route is solid; the overlay route list is empty until M1-01 adds `/`.

AC-7 (Footer)
Given the footer,
When it renders,
Then it shows on navy: the `logo-on-dark.png` logo (alt "Turaco Ventures: Mountains are calling you") and the one-line description; "Explore" (Destinations, Trips, Hotels, Transport) and "Company" (About us, Contact, Request a quote) navs; "Contact" with both phone numbers as `tel:` links, the full office address, and Facebook and Instagram icon links with accessible names; and a bottom line "© <current year> Turaco Ventures. All prices in PKR." with Privacy (`/privacy`) and Terms (`/terms`). The year is the current year in Pakistan time.

AC-8 (Floating WhatsApp button)
Given a configured WhatsApp number,
When any public page renders,
Then a fixed round link at the bottom right opens `https://wa.me/<digits>` and is named "Chat with us on WhatsApp, +92 305 3554532". The same number and link feed the mobile menu link (AC-4). Behaviour without a configured number: open question 3.

AC-9 (Responsive and visual match)
Given `npm run dev`,
When `/` is screenshotted at 375 px and 1280 px in light and dark (skill `visual-check`),
Then the header, mobile menu (open, at 375 px), footer and WhatsApp button match `m1-01-landing.html` (solid header state), with no sideways scrolling and tap targets of at least 44 px.

AC-10 (Repo checks)
Given the changes,
When `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and `npm run build` run,
Then all pass, no hand-written file is over 200 lines, and the only `package.json` change is the one approved under open question 1.

## Affected modules

- Routes: `src/app/(public)/layout.tsx` (new), `src/app/page.tsx` moves to `src/app/(public)/page.tsx`. `src/app/layout.tsx` gets the theme provider and `suppressHydrationWarning` on `<html>` (if open question 1 is approved).
- `src/features/public-shell/` (new):
  - `views/`: `PublicShellView`, `SiteHeaderView`, `MainNavView`, `MobileMenuView`, `SiteFooterView`, `WhatsAppFloatView`, `ThemeToggleView`, `SiteLogoView`
  - `containers/`: `SiteHeaderContainer` (pathname, scroll, theme), `SiteFooterContainer` (year)
  - `hooks/`: `useScrolled(threshold)`, `useThemeToggle()`, `useSiteHeader()` (view-model: current path, mode, scrolled, theme)
  - `logic/`: `navItems.data.ts`, `isCurrentNavItem(pathname, href)`, `isOverlayRoute(pathname)`, `whatsAppLink(number)` (URL and display text)
- `src/lib/site/siteContact.ts` (new): company name, tagline, phone numbers, office address, social links, WhatsApp number from `env.NEXT_PUBLIC_WHATSAPP_NUMBER`. One place, so M1 contact page and footer read the same values.
- `src/components/shared/icons/BrandIcons.tsx` (new): WhatsApp, Facebook and Instagram glyphs as inline SVG from Simple Icons (CC0; Lucide has no brand icons). Licence noted in a comment.
- `src/components/ui/`: shadcn CLI primitives `button` (plus the DESIGN.md variants `inverse`, `outline-inverse`, `whatsapp` and the pill radius, added with cva) and `sheet`.
- `components.json`: aliases fixed from `@/_components` to `@/components` and `@/components/ui` (today the CLI would write into a wrong folder).
- `public/brand/Logo.png`, `public/brand/logo-on-dark.png`: copies of `docs/design/mockups/assets/logo/` files; paths kept in one constant so a new logo is a file swap only.
- `docs/PROGRESS.md`.

## API contract

Not applicable: the layout shows static company details and calls no endpoint.

## Data and transaction behavior

- No server data, no query keys. Navigation items and contact details are static data (`navItems.data.ts`, `siteContact.ts`).
- The current section comes from `usePathname()` in the container, passed to views as `currentPath`.
- Theme choice is stored by the theme provider (localStorage `theme`); the server renders without knowing it.
- The layout is a server component; only the header pieces that need the pathname, scroll position or theme are client components.

## Authorization behavior

Not applicable: public pages, every visitor (guest or signed in) sees the same frame. Account and admin links arrive with M2.

## Error behavior

- No loading, empty or error states: nothing is fetched.
- Logo images have `alt` text (or `alt=""` next to the visible company name in the header), so a failed image still leaves a named link.
- A missing `NEXT_PUBLIC_WHATSAPP_NUMBER`: see open question 3. An invalid value is rejected at boot by `src/env.js`.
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
- Phone numbers are +92 305 3554532 (also WhatsApp) and +92 330 5978097, as in the approved mockups. The footer shows the full office address (D17, Sir Syed Street, Iqbal Boulevard, Sector D, DHA Phase II, Islamabad, Pakistan), as decided on October 29th, 2026.
- Social links: `https://www.facebook.com/turacoventures.pk` and `https://www.instagram.com/turacoventures.pk`.
- shadcn `button` and `sheet` need no new npm package (`radix-ui` and `class-variance-authority` are installed). If the CLI wants to add one, the agent stops and asks.

## Open questions

1. Theme toggle: the mockups have a dark mode button, and the app's `.dark` tokens exist. Doing it well (follow the system, remember the choice, no flash on load) needs `next-themes` (about 2 kB, the package shadcn documents). May I add `next-themes` as a dependency? If not, the toggle is left out of M0-04 and AC-5 is dropped.
2. Admin and account layouts: the M0 milestone lists them, but there is no approved mockup yet (admin shell is batch 2, customer dashboard batch 5), and without M2 guards an `/admin` placeholder page would be public. I suggest moving them to M2-03 and M5 as written in Non-goals. Do you agree, or do you want a plain structural shell now (shadcn Sidebar, noindex placeholder pages) that M2 restyles?
3. WhatsApp number: should it come only from `NEXT_PUBLIC_WHATSAPP_NUMBER` (and the floating button and the mobile-menu link are hidden when it is not set), or should `siteContact.ts` hold +92 305 3554532 as the default so the button always shows?

## Test evidence

Pre-implementation plan:

| AC | Level | File | Planned test name |
| --- | --- | --- | --- |
| AC-1 | View (RTL) | `src/features/public-shell/views/PublicShellView.test.tsx` | `renders skip link first, then header, main#main, footer and WhatsApp link` |
| AC-2 | Unit (Vitest) | `src/features/public-shell/logic/isCurrentNavItem.test.ts` | `marks the section for exact and nested paths and nothing on the home page` |
| AC-2 | View (RTL) | `src/features/public-shell/views/MainNavView.test.tsx` | `lists six links in order and sets aria-current on the current one` |
| AC-3 | View (RTL) | `src/features/public-shell/views/SiteHeaderView.test.tsx` | `shows the home logo link, Request a quote link, theme toggle and Menu button` |
| AC-4 | View (RTL) | `src/features/public-shell/views/MobileMenuView.test.tsx` | `opens with aria-expanded, closes on Escape or link choice and returns focus to Menu` |
| AC-5 | Hook (renderHook) | `src/features/public-shell/hooks/useThemeToggle.test.ts` | `toggles between light and dark and reports pressed state` |
| AC-5 | View (RTL) | `src/features/public-shell/views/ThemeToggleView.test.tsx` | `exposes aria-pressed and calls onToggle` |
| AC-6 | Unit (Vitest) | `src/features/public-shell/logic/isOverlayRoute.test.ts` | `returns false for every route until a page opts in` |
| AC-6 | Hook (renderHook) | `src/features/public-shell/hooks/useScrolled.test.ts` | `turns true after scrolling past the threshold and false at the top` |
| AC-6 | View (RTL) | `src/features/public-shell/views/SiteHeaderView.test.tsx` | `sets data-overlay and data-scrolled from props and switches logo files` |
| AC-7 | View (RTL) | `src/features/public-shell/views/SiteFooterView.test.tsx` | `renders explore, company and contact navs, tel links, address, social names and the year line` |
| AC-7 | Container (RTL, fake time) | `src/features/public-shell/containers/SiteFooterContainer.test.tsx` | `uses the Pakistan year on New Year's Eve at 20:00 UTC` |
| AC-8 | Unit (Vitest) | `src/features/public-shell/logic/whatsAppLink.test.ts` | `builds wa.me URL from digits and the +92 305 3554532 display text` |
| AC-8 | View (RTL) | `src/features/public-shell/views/WhatsAppFloatView.test.tsx` | `renders a named link to wa.me` |
| AC-9 | Manual (Playwright MCP) | screenshots in the reply | 375 px and 1280 px, light and dark, menu open at 375 px |
| AC-10 | Commands | n/a | lint, format:check, typecheck, test, build |
