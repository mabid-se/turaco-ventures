---
name: accessibility-audit
description: Check a screen, form or component against WCAG 2.1 AA (labels, keyboard, focus, contrast, ARIA, tap targets, motion) and fix or report the gaps. Use before marking a UI spec implemented, for mockup review, and for M7 hardening.
---

# Accessibility audit (WCAG 2.1 AA)

## When to use

- Before a UI slice is marked implemented.
- When reviewing a mockup or a registry component.
- M7: a full pass over the public site, account and admin screens.

## Steps

1. Read the spec, the mockup and docs/reference/cross-cutting.md (target: WCAG 2.1 AA, labels on all inputs, dialogs trap focus).
2. Structure:
   - one `h1`, with headings in order
   - landmarks (`header`, `nav`, `main`, `footer`)
   - lists are lists; tables have `th` and `scope`
3. Names: every input has a `<label>` or `aria-label`; every icon-only button has an accessible name; images have useful `alt` (empty `alt` for decoration).
4. Keyboard (Playwright MCP, `browser_press_key`):
   - Tab reaches every control in a sensible order, and focus is always visible
   - Enter and Space activate controls
   - Escape closes dialogs and menus; focus is trapped inside an open dialog and returns to its trigger when it closes
5. State: use ARIA that is valid for the role (`aria-selected` on tabs, `aria-pressed` on toggles, `aria-expanded` on disclosures, `aria-invalid` with `aria-describedby` for field errors). This matches the repo's aria-based styling rule.
6. Forms: inline errors linked to their fields; the first invalid field gets focus on submit; success and failure are announced (toast with `role="status"` or `alert`).
7. Contrast: text at least 4.5:1, large text and UI parts at least 3:1, using the design tokens. Flag any token pair that fails, in DESIGN.md.
8. Touch and motion: tap targets at least 44px on mobile; animations respect `prefers-reduced-motion`.
9. Tests: cover new behavior with RTL queries by role and label, and assert ARIA state (skill `tdd-cycle`). A query that cannot find an element by role or label is itself an accessibility finding.

## Do not

- Add ARIA where native HTML already works (`<button>`, not `div role="button"`).
- Use `aria-*` attributes that are not valid for the element's role. Use `data-*` instead.
- Hide focus outlines without a visible replacement.
- Rely on color alone to show status. Add text or an icon.

## Checklist before finishing

- Keyboard-only walkthrough done, with focus visible throughout.
- Every finding is fixed (with a test) or listed in the reply with its WCAG criterion.
- No contrast failures in the tokens used.
