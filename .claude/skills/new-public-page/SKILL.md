---
name: new-public-page
description: Build a public, SEO-indexed page (home, destination, trip, contact). Use for anything under the (public) route group.
---

# New public page

## When to use

Pages visitors and search engines see without logging in.

## Steps (tests first)

1. Confirm the spec, the approved mockup and the public endpoint in the generated client.
2. Fetch on the server in page.tsx (server component) and pass data straight to a view. Use revalidation (ISR) for content that changes rarely.
3. Add metadata: title, description, canonical URL and Open Graph image. Add structured data (JSON-LD) for trips and destinations.
4. Use next/image with width, height and alt text. No layout shift.
5. Use semantic HTML: one h1, landmarks, labelled controls, visible focus.
6. Build loading and not-found states (notFound() for unknown slugs).
7. Add a floating WhatsApp button and a quote-request call to action where the spec says so.

## Do not

- Mark /admin, /account or /q pages indexable.
- Show unpublished data or internal prices.
- Add client components without a reason ("use client" only for interaction).

## Checklist before finishing

- Metadata test or check exists
- Works at 375px and 1280px, keyboard reachable
- lint, typecheck and tests pass
