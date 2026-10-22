---
name: design-system
description: Create or change the Turaco design system - docs/design/DESIGN.md, the tokens in docs/design/mockups/mockup.css and their mirror in src/app/globals.css. Use for M0-07 and whenever a color, font, radius, spacing or shadow token changes.
---

# Design system (tokens first)

## When to use

- M0-07: the first DESIGN.md and mockup.css, before any mockup screen.
- Later: any change to a token. Screens follow skill `html-mockup`. Visual polish follows skill `ui-prototype`.

## Steps

1. Read docs/reference/mockup-brief.md (sections 10.1, 10.2 and 10.4), AGENTS.md and the approved spec.
2. Collect the brand inputs: logo, colors, fonts, photos, WhatsApp number. Use neutral placeholders for anything missing and list them in the reply. Never invent a logo.
3. Define tokens with the shadcn variable names already in src/app/globals.css:
   `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, `--chart-1..5`, `--sidebar-*`, each with its `-foreground` pair.
   Add only the status tokens the product needs (for example `--success`, `--warning`, `--info`), each with a `-foreground` pair.
4. Write values in `oklch()`, like globals.css. Check contrast: at least 4.5:1 for body text, and 3:1 for large text and UI borders. Record the pairs you checked in DESIGN.md.
5. Write docs/design/mockups/mockup.css: the `:root` tokens, then base styles for button, input, card, badge, table and tabs. Only use tokens, never raw values, in those base styles.
6. Write docs/design/DESIGN.md:
   - palette (name, token, value, use)
   - typography scale
   - spacing
   - radius
   - shadows
   - tone of voice
   - the component list mapped to shadcn/ui names
   - do and don't examples
7. Create docs/design/mockups/README.md (status table) and index.html, if they are missing.
8. After the owner approves, mirror the same values into `:root` in src/app/globals.css. Add new tokens to `@theme inline` as `--color-<name>: var(--<name>)`. Change both files in the same commit.
9. Fonts: self-host or use system fonts. Use no hotlinked font CDNs in mockups. Use `next/font` in the app.

## Do not

- Hard-code hex or rgb values anywhere except token definitions.
- Rename shadcn token names; the handoff relies on them matching one-to-one.
- Add a dark theme unless the spec asks for it.
- Create screens in the same task. The design system is approved first.
- Add npm packages (font packages included) without approval.

## Checklist before finishing

- Every token in mockup.css exists in globals.css with the same value (after approval).
- Contrast pairs are recorded and pass AA.
- DESIGN.md lists every reusable component with its shadcn/ui equivalent.
- Placeholders and assumptions are listed in the reply.
