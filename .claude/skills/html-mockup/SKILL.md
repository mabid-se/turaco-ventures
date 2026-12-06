---
name: html-mockup
description: Create or revise a static HTML mockup screen for the Turaco web app in docs/design/mockups. Use when asked to design or mock up a page, before it is built in Next.js.
---

# HTML mockup

## When to use

Whenever a screen needs a visual draft for review before implementation.
Mockups are exempt from test-first; the spec says "Tests: n/a (mockup)".

## Steps

1. Read docs/design/DESIGN.md and docs/design/mockups/mockup.css. Use only
   these tokens for color, radius and font.
2. Read the milestone file and spec named in the task for the screen's elements.
3. Create docs/design/mockups/<milestone>-<nn>-<name>.html (for example
   m1-02-trips-list.html). One file, responsive, no build step.
4. Start the file with a comment: screen name, future route, milestone, audience.
5. Use Tailwind utility classes. Shape every control like a shadcn/ui component.
6. Express state with aria-* or data-* attributes and Tailwind variants
   (aria-selected:, aria-expanded:, data-[status=won]:). No ternary-like class
   swapping in the small script; the script only flips attributes.
7. Use realistic sample data: Pakistani destinations, PKR amounts such as
   "PKR 45,000", dates written like "May 12th, 2026".
8. Include loading, empty and error states where they apply.
9. Add the screen to index.html and to README.md with status "needs review".
10. If a form adds, drops or makes optional a field that the API receives, or adds
    a "not sure" choice, compare it with the API's request rules (the DTO and the
    validation code, not only openapi.json). Name each API change it needs in the
    mockup spec, so the owner can log the API slice in the same round (M4-07 Q1,
    December 7th, 2026).

## Do not

- Use the style attribute or <style> blocks inside screen files.
- Add JavaScript frameworks or more than a few lines of plain JavaScript.
- Hotlink images or fonts. Use docs/design/mockups/assets or CSS gradients.
- Hard-code hex colors in screen files.
- Touch files outside docs/design/mockups.
- Invent features that are not in the milestone file or spec.

## Checklist before finishing

- Opens directly in a browser with no errors
- No sideways scrolling at 375px
- Inputs have labels, focus is visible, tap targets are at least 44px
- Form fields checked against the API's request rules (step 10)
