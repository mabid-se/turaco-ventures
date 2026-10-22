---
name: design-handoff
description: Turn an approved HTML mockup in docs/design/mockups into the real Next.js screen. Use after the owner approved the mockup and the API endpoints exist.
---

# Design handoff (mockup to real screen)

## When to use

The spec names an approved mockup file and the generated client already has the endpoints.

## Steps

1. Open the mockup and docs/design/DESIGN.md. List the components in the mockup.
2. Map each one to a shadcn/ui component. Add missing ones with the shadcn CLI (CLI primitives are exempt from test-first).
3. Move colors, radius and fonts to the project's design tokens. Never copy hex values.
4. Split the screen into view, hook, container and schema (skill ui-logic-split). Tests first.
5. Replace sample data with generated client calls (skill api-client-sync). Add loading, empty and error states.
6. Add form validation (zod), accessibility (labels, focus, 44px tap targets) and SEO metadata for public pages.
7. Compare with the mockup at 375px and 1280px.

## Do not

- Copy the mockup HTML as-is into JSX.
- Edit anything in docs/design/mockups.
- Invent features that the mockup and spec do not contain.

## Checklist before finishing

- Matches the mockup at both widths
- No inline styles, no className ternaries, files under 200 lines
- lint, typecheck and tests pass
