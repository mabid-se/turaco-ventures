---
name: pwa-setup
description: Make the staff app installable on a phone (manifest, service worker, install prompt). Use for M6.
---

# PWA setup

## When to use

The spec asks for an installable staff app.

## Steps

1. Confirm the choice of library in the spec (Serwist or next-pwa). Check its current docs for the installed Next.js version before writing code.
2. Add the web manifest: name, short_name, icons (192, 512, maskable), theme and background colors from the design tokens, start_url /admin.
3. Add a service worker that caches the app shell only. Never cache authenticated API responses.
4. Add an install prompt component (view + hook), shown only when the browser allows it.
5. Test the manifest values and the prompt hook with unit tests; check installation by hand on a phone.

## Do not

- Cache personal data offline.
- Add push notifications unless the spec says so.

## Checklist before finishing

- Lighthouse installability check passes (record the result in the spec)
- lint, typecheck and tests pass
