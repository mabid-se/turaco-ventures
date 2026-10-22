---
name: adopt-registry-component
description: Bring a component or block from a shadcn registry (@shadcn, @tailark, @magicui, @aceternity, @reui) into src/ safely - license, dependencies, tokens, layer split and tests. Use whenever a registry item, or an idea from 21st.dev or another site, is about to become app code.
---

# Adopt a registry component

## When to use

A spec needs a component, and a registry has something close. Registry items are third-party ideas, not drop-in code.

## Steps

1. Search with the shadcn MCP (`search_items_in_registries`), then read the item (`view_items_in_registries`). Note its `dependencies`, `registryDependencies` and files.
2. License: confirm the license is free for commercial use (MIT or similar). For @aceternity, use free items only, never "pro". Write the source URL and license in the spec under "Dependencies".
3. Packages: list every npm package the item needs (for example `motion`). If any is new to package.json, stop and ask the owner. Approval is recorded in the spec.
4. Plain `@shadcn` primitives: add them with the CLI (`npx shadcn@latest add @shadcn/<name>`). They land in the components alias and are exempt from test-first.
5. Anything else: do not install it straight into src/. Rebuild it by hand, following the repo rules:
   - colors, radius and fonts from tokens only; no hex, no arbitrary color values
   - no `style` prop; no ternaries or `&&` in `className` or `cn()`; state through `aria-*` and `data-*` variants
   - split into view, container and hook (skill `ui-logic-split`); 200 lines at most per file
   - icons from lucide-react; images through next/image; text through formatDate and formatPKR
   - respect `prefers-reduced-motion` for any animation
6. Test first (skill `tdd-cycle`): write a view test with plain props that queries by role, label and text, before the rebuilt view exists.
7. Visual check against the mockup at 375px and 1280px (skill `visual-check`).

## Do not

- Copy registry code into src/ unchanged, even if it "just works".
- Keep demo data, external image URLs or analytics snippets that come with blocks.
- Add a `registryDependencies` chain without reading each item it pulls in.
- Use 21st.dev install URLs (they need a paid key).

## Checklist before finishing

- Source, license and any new package are recorded in the spec.
- `npm run lint`, `npm run typecheck` and `npm test` pass.
- No token, style-prop or className rule is broken (lint is green).
- The component works with the keyboard and has accessible names.
