---
name: ui-logic-split
description: Place code in the right folder (route _components, _components/layout, shared, ui, src/hooks, lib/constants) and respect the 200-line, no-inline-style and no-className-ternary rules. Use when building any component, screen or form.
---

# UI and logic split

## When to use

Any new component, screen or form. Full rules: docs/STANDARDS.md sections 13.5 to 13.7.

## Where code goes (same as the sibling project CaseInvestigation)

| Kind               | Folder                           | Notes                                                                        |
| ------------------ | -------------------------------- | ---------------------------------------------------------------------------- |
| Route component    | src/app/<route>/\_components     | Used by one route only; may call hooks                                       |
| Layout             | src/app/\_components/layout       | Header, footer, sidebar; may call hooks                                      |
| Shared             | src/app/\_components/shared       | Props in, JSX out. No fetching, router, lib/api, tRPC (ESLint enforces)      |
| Primitive          | src/app/\_components/ui           | shadcn, restyled to tokens and the Tailwind rules                            |
| Hook               | src/hooks/use-\*.ts               | Queries (TanStack Query + generated client), mutations, form or browser state |
| Constant or helper | src/lib/constants.ts, utils.ts   | App name, contact details, page links, nav lists; small helpers             |

## Steps

1. Write the component test first. Shared components: plain props. Others: render them as they are, with MSW for the network.
2. Hooks get their own test (renderHook + MSW) when they hold logic worth testing.
3. Do not create a file for 2 or 3 lines of code: keep small helpers, types and constants in the component, or in constants.ts / utils.ts. One test file per component or hook.
4. Keep every component at 200 lines or fewer. Split only then, into a subcomponent in the same folder (Name/index.tsx plus Name/Part.tsx).
5. Write components as arrow functions with a default export at the end: `const Name = () => { ... }` then `export default Name`. Import them by alias: `import Name from '@/app/_components/shared/Name'`. Types, constants and helpers stay named exports. ESLint (`react/function-component-definition`) enforces the arrow functions.

## Styling rules

- No `style` prop. Use classes, cva variants, `<progress>` or `<meter>`.
- No ternaries in `className` or `cn()`. Use aria-* or data-* attributes with Tailwind variants (aria-selected:, aria-pressed:, aria-expanded:, aria-invalid:, data-[state=open]:, data-[status=won]:). ARIA only where valid for the element role; otherwise data-*.
- At most one ternary in a component's JSX, never nested. Otherwise early return, subcomponent or lookup object.
- Colors, radius and fonts come from design tokens. No hex values.

## Checklist before finishing

- Shared components import no hooks, router or API code; no 2 or 3 line files were added
- Loading, empty and error states exist and are tested
- `npm run lint` passes (it enforces most of the above)
