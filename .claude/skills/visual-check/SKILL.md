---
name: visual-check
description: Screenshot a mockup or a running page with the Playwright MCP at 375px and 1280px, compare it with the approved mockup, and report differences. Use after creating or changing a mockup, after a design handoff, and in M7 QA.
---

# Visual check (Playwright MCP)

## When to use

- After a mockup screen is created or revised (skills `html-mockup`, `ui-prototype`).
- After a real screen is built from a mockup (skill `design-handoff`).
- Before asking the owner to review anything visual.

## Steps

1. Pick the target:
   - mockup: `file:///<absolute repo path>/docs/design/mockups/<file>.html`
   - app: `http://localhost:3000/<route>`, after `npm run dev` is running
2. With the Playwright MCP:
   - `browser_navigate` to the target
   - `browser_resize` to 375 x 812, then `browser_take_screenshot`
   - `browser_resize` to 1280 x 800, then `browser_take_screenshot`
   - add 768 x 1024 when the spec or the mockup checklist asks for it
3. Save screenshots under `.playwright-mcp/`: leave `filename` empty or start it with `.playwright-mcp/`. A bare filename lands in the repo root.
4. Take a full-page screenshot only when the page scrolls and the spec needs it.
5. Check at each width:
   - no sideways scrolling: `browser_evaluate` with `document.documentElement.scrollWidth <= window.innerWidth`
   - text does not overflow or clip; tap targets are at least 44px on mobile
   - visible focus: tab through with `browser_press_key` Tab and screenshot one focused control
   - `browser_console_messages` shows no errors
6. For a handoff, screenshot the approved mockup at the same widths and list the differences: layout, spacing, color, typography, missing states.
7. Report findings as a short list. Attach or reference the screenshots and the widths checked.

## Do not

- Say "looks good" without screenshots taken in this session.
- Commit anything from `.playwright-mcp/`.
- Log in with real accounts. The browser is isolated, so use test data only.
- Use Playwright for E2E test files. Maestro is the E2E tool.

## Checklist before finishing

- 375px and 1280px screenshots taken (and 768px if required).
- No horizontal scroll, no console errors.
- Differences from the mockup are listed, or "none found" is stated with the widths checked.
