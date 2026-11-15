# M0-12 App design tokens and fonts

Status: implemented (verified November 15th, 2026)
Repo: web
Related spec: M0-07-design-system-and-landing-mockup

## Goal

Make the Next.js app use the approved M0-07 design system: mirror the light and dark tokens from `docs/design/mockups/mockup.css` into `src/app/globals.css`, expose them to Tailwind, and load Fraunces and Barlow with `next/font`. Screens built later (M0-04, M0-05, M1) then use the same class names as the mockups (`bg-primary`, `text-inverse-foreground`, `font-heading`, `text-h2`, `shadow-md`).

## Non-goals

- No `ui-*` component classes in the app (`ui-button`, `ui-card` and so on). They become shadcn components with cva variants in M0-05 and in design handoffs.
- No theme toggle and no `next-themes` (not installed; a new dependency needs approval). The `.dark` tokens exist, but nothing switches them on yet. That is M0-04 (layout shells).
- No header, footer, logo component, `@font-face` rules or `.ui-topo` pattern.
- No token value changes. If a value looks wrong, it changes in `mockup.css` first (skill `design-system`).
- No new npm packages. `postcss` is already a dev dependency.

## Acceptance criteria

AC-1 (Light tokens match)
Given the `:root` block in `mockup.css`, with its media overrides at 640, 1024, 2200 and 3000 px,
When `globals.css` is compared with it,
Then every custom property exists in `globals.css` `:root` (same media queries) with exactly the same value. The only exceptions are `--font-body` and `--font-display` (AC-5).

AC-2 (Dark tokens match)
Given the `[data-theme='dark']` block in `mockup.css`,
When `globals.css` is compared with it,
Then the `.dark` block has the same custom properties and values, plus `color-scheme: dark`. No shadcn default grey value is left in `:root` or `.dark`.

AC-3 (Tailwind theme)
Given `@theme inline` in `globals.css`,
When it is read,
Then it maps every colour token to `--color-<name>: var(--<name>)` (all shadcn tokens, plus `destructive-foreground`, `success`, `warning`, `info`, `inverse`, `inverse-muted`, `whatsapp`, each `-foreground` pair, and `logo-tile`). It also maps `--font-sans` to `var(--font-body)`, `--font-heading` to `var(--font-display)`, `--text-display`, `--text-h1`, `--text-h2` and `--text-h3` with the mockup's line heights, `--shadow-sm`, `--shadow-md` and `--shadow-lg`, and the existing radius scale. This is the same list `mockup.js` gives to Tailwind.

AC-4 (Raw values only in token definitions)
Given `globals.css`,
When it is scanned,
Then `oklch()` values appear only inside the `:root` and `.dark` token blocks, and there are no hex, `rgb()` or `hsl()` values anywhere in it.

AC-5 (Fonts)
Given `src/app/layout.tsx`,
When the app renders,
Then Barlow (400, 500, 600, 700) and Fraunces (variable, normal and italic, axes `SOFT`, `WONK`, `opsz`) load through `next/font/google`, which self-hosts them at build time, with no CDN request at runtime. They load as the CSS variables `--font-barlow` and `--font-fraunces`, set on `<html>`. In `globals.css`, `--font-body` is `var(--font-barlow)` and `--font-display` is `var(--font-fraunces)`, each followed by the mockup's fallback stack. Geist is removed.

AC-6 (Base styles)
Given the mockup's `turaco-base` layer,
When `@layer base` in `globals.css` is read,
Then it has the same global rules: `html` (font size `var(--root-size)`, body font, `SOFT 50` and `WONK 0`, scroll padding), `body` (line height 1.6, antialiased), `h1` to `h3` (display font, weight 650, line height 1.1, letter spacing, balanced wrap), `:focus-visible` outline, `::selection` and the `prefers-reduced-motion` rule. The shadcn `* { border-border outline-ring/50 }` rule stays.

AC-7 (Visual check)
Given `npm run dev`,
When the home page is screenshotted at 375 px and 1280 px (Playwright MCP), first as is and then with `class="dark"` set on `<html>`,
Then light shows sand background, ink text and a Fraunces heading over Barlow body text. Dark shows the navy background with cream text. The computed `font-family` of `h1` starts with Fraunces, and the computed `font-family` of `body` starts with Barlow.

AC-8 (Repo checks)
Given the changes,
When `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and `npm run build` run,
Then all pass.

## Affected modules

- `src/app/globals.css`: tokens, `@theme inline`, base layer.
- `src/app/layout.tsx`: fonts only.
- `src/app/globals.test.ts`: new, the parity test.
- `docs/design/DESIGN.md`: the status line says the tokens are mirrored.
- `docs/milestones/M0-foundations.md`: adds the M0-12 line.
- `docs/PROGRESS.md`.
- Mockup reference: `docs/design/mockups/mockup.css` and `mockup.js`, read only.

## API contract

Not applicable: styling and fonts only, no API calls.

## Data and transaction behavior

Not applicable: no data.

## Authorization behavior

Not applicable: no routes or roles.

## Error behavior

Not applicable: no runtime logic. If Google Fonts cannot be reached during `next build`, the build fails loudly; it never silently falls back to a CDN link.

## Observability behavior

Not applicable. No console errors or font warnings in the dev server or the browser (checked in AC-7).

## Assumptions

- The parity test reads `docs/design/mockups/mockup.css` from `src/app/globals.test.ts`, so any later drift between the two files fails CI.
- The class-based dark variant `&:is(.dark *)` stays, as decided in M0-07: mockups use `data-theme`, the app uses `.dark`.
- The `@theme inline` colour and radius sets are exact: the mockup's 44 colours and the radius steps `sm` to `3xl`. The unused shadcn `--radius-4xl` mapping was removed so the app and the mockups expose the same utilities.
- The build machine and CI can reach Google Fonts once per build, as DESIGN.md decided (`next/font/google`). If that becomes a problem, `next/font/local` with the OFL files already in `assets/fonts` is the fallback, as a spec change.

## Test evidence

Plan (before coding). All tests are in `src/app/globals.test.ts` (`// @vitest-environment node`). They parse both CSS files with `postcss`.

| AC | Level | Test name |
| --- | --- | --- |
| AC-1 | unit | `globals.css :root matches mockup.css light tokens and media overrides` |
| AC-2 | unit | `globals.css .dark matches mockup.css dark tokens` |
| AC-3 | unit | `@theme inline maps every colour, font, text, shadow and radius token` |
| AC-4 | unit | `raw colour values appear only in token blocks` |
| AC-5 | unit + manual | `font tokens point at the next/font variables` (unit); the computed font family in the AC-7 check (manual) |
| AC-6 | unit | `base layer carries the mockup's global rules` |
| AC-7 | manual (Playwright MCP, skill `visual-check`) | Screenshots at 375 and 1280, light and dark |
| AC-8 | checks | lint, format:check, typecheck, test, build |

Red: 2026-10-24, `npm test -- src/app/globals.test.ts` before the implementation: 6 failed, 1 passed. AC-4 already passed (the old shadcn file had no hex, rgb() or hsl() values); the other six failed on the missing mockup tokens, the missing media overrides, missing `@theme inline` mappings, missing font tokens, Geist in `layout.tsx` and the missing base rules.

Green: 2026-10-24, after the implementation: 7 of 7 tests in `src/app/globals.test.ts` pass; full suite 33 of 33. The theme test also asserts the exact colour and radius sets, so an extra or missing mapping fails. `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` pass. The build self-hosts Barlow (400, 500, 600, 700) and Fraunces (normal and italic, 100–900); no Geist in the built CSS. AC-7 was checked with headless Chrome over the DevTools protocol (the Playwright MCP was not enabled in this session): at 375 and 1280 px, light is the sand background with ink text, dark is the navy background with cream text, the computed `font-family` of `h1` starts with Fraunces, that of `body` starts with Barlow, and `document.fonts` reports both families loaded.

Re-check: November 15th, 2026, on `main` at `9693e5b`, before setting the status to implemented. `npm test -- src/app/globals.test.ts`: 16 of 16 pass (AC-1 to AC-6; the file grew with M0-13 and M0-14). `src/app/layout.tsx` loads Barlow (400, 500, 600, 700) and Fraunces (normal and italic, `SOFT`, `WONK`, `opsz`) through `next/font/google` as `--font-barlow` and `--font-fraunces` on `<html>`, `--font-body` and `--font-display` point at them, and Geist appears nowhere in `src/` or `package.json` (AC-5). AC-8: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` (128 files, 687 tests) and `npm run build` pass. AC-7 rests on the October 24th, 2026 check above; the parity test keeps the tokens from drifting since then.
