---
name: ui-prototype
description: Design and refine polished, responsive standalone HTML UI prototypes before converting them into application components. Use when designing, mocking up or visually refining a screen, the design system or DESIGN.md (M0-07 and any later mockup task).
---

> **Turaco repo rules win.** In this repo, also follow skill `html-mockup` (`.claude/skills/html-mockup/SKILL.md`) (file locations, tokens from `docs/design/mockups/mockup.css`, Tailwind classes, no `<style>` blocks or `style` attributes in screen files, no hotlinked assets, a few lines of JS that only flip `aria-*`/`data-*`). Where this skill and `html-mockup` disagree, `html-mockup` wins.

# UI Prototype Design Workflow

## Objective

Create high-quality, visually cohesive, responsive HTML prototypes for web applications. The prototype is a design artifact, not the final component implementation.

## Before coding

1. Understand the application's purpose, target users, primary workflows, and required screens.
2. Inspect any existing project instructions and assets.
3. Use the shadcn MCP to explore relevant component patterns and alternative design directions in the configured registries (`@shadcn`, `@tailark`, `@magicui`, `@aceternity`, `@reui`). Treat results as inspiration; rebuild them to the repo rules and check the license.
4. Use shadcn/ui documentation (via Context7 MCP when available) as a reference for reusable component patterns, spacing, variants, and interaction conventions.
5. If requirements are unclear, ask focused questions before making significant assumptions.

## Design requirements

- Do not require Figma, an existing design system, or reference screenshots.
- Develop a coherent visual direction rather than assembling unrelated components.
- Avoid generic, repetitive AI-generated dashboard layouts.
- Use deliberate typography, spacing, hierarchy, contrast, color, and restrained visual effects.
- Include realistic sample data and meaningful empty, loading, error, and success states where relevant.
- Design desktop and mobile layouts intentionally.
- Use accessible semantic HTML, visible focus states, and appropriate labels.
- Use a consistent icon system. Do not use emoji as interface icons.
- Use CSS variables for colors, typography, spacing, borders, and radii.

## Implementation constraints

- Produce standalone HTML, CSS, and vanilla JavaScript.
- Do not use React, JSX, TypeScript, build tools, or a component framework for the initial prototype unless explicitly requested.
- Prefer a self-contained HTML file when practical. Separate CSS and JavaScript into files only when that improves maintainability.
- External assets and libraries may be used when necessary, but document dependencies.
- Make buttons, menus, tabs, filters, dialogs, forms, and other visible controls behave meaningfully.
- Do not create dead controls that only look interactive.
- Do not install packages or modify unrelated project files without approval.

## Validation

- Open the prototype in a browser when browser tooling is available (Playwright MCP), and take screenshots at 375px and 1280px (save them under `.playwright-mcp/`, never the repo root).
- Check layout, responsiveness, typography, overflow, contrast, and interactions.
- Fix visible issues and inspect the result again.
- Do not claim that browser testing passed unless it was actually performed.

## Deliverables

- Provide the finished prototype files.
- Summarize the design direction and key interaction decisions.
- Identify external dependencies and any unfinished functionality.
- Keep the HTML structure and CSS organized so the approved design can later be translated into reusable React/Next.js components.
