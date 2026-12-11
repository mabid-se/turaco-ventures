---
name: pwa-setup
description: Make the staff app installable on a phone (manifest, service worker, install prompt). Use for M6.
---

# PWA setup

## When to use

The spec asks for an installable staff app.

## Steps

1. Use a small hand-written service worker, no package (web M6-07 Q1 A). Read `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md` for the installed Next.js version before writing code.
2. Add the web manifest: name, short_name, icons (192, 512, maskable), theme and background colors from the design tokens, start_url /admin/trip-runs (web M6-07 Q3 A). Link it on /admin pages only.
3. Add a service worker that caches the app shell only: static files (scripts, styles, fonts, icons). Never cache pages or API responses; staff pages carry personal data.
4. Add an install prompt component (view + hook), shown only when the browser allows it. On an iPhone, show the Share steps instead (web M6-07 Q5 B).
5. Test the manifest values and the prompt hook with unit tests; check installation by hand in Chrome DevTools (Application, Manifest) and on a phone.

## Do not

- Cache personal data offline.
- Add push notifications unless the spec says so.

## Checklist before finishing

- Installability checked by hand in Chrome DevTools and on a phone (record the result in the spec; Lighthouse 12 has no PWA check)
- lint, typecheck and tests pass
