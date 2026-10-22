---
name: ui-logic-split
description: Place code in the right layer (view, container, hook, logic, schema) and respect the 200-line, no-inline-style and no-className-ternary rules. Use when building any component, screen or form.
---

# UI and logic split

## When to use

Any new component, screen or form. Full rules: docs/STANDARDS.md sections 13.5 to 13.7.

## Layers

| Layer     | Folder                              | Contains                                                          | Never contains                                                                  |
| --------- | ----------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| View (UI) | features/*/views, components/shared | JSX, Tailwind classes, props, local open/closed state             | fetching, mutations, TanStack Query, router hooks, lib/api, hooks from features |
| Logic     | features/*/hooks, logic, schemas    | queries, mutations, form state, rules, zod schemas                | JSX, Tailwind classes                                                           |
| Container | features/*/containers               | one hook call, one view render                                    | styling, rules (about 40 lines)                                                 |
| Page      | app/**/page.tsx                     | renders one container (or loads server data and renders one view) | anything else                                                                   |

## Steps

1. Write the view test first with plain props (no mocks). Then the view.
2. Write the hook test (renderHook + MSW). Then the hook. It returns a view-model: data, flags, handlers.
3. Write the container: `const vm = useX(); return <XView {...vm} />`.
4. Keep every file at 200 lines or fewer. Split by responsibility (subcomponent, hook, *.data.ts, pure function).

## Styling rules

- No `style` prop. Use classes, cva variants, `<progress>` or `<meter>`.
- No ternaries in `className` or `cn()`. Use aria-* or data-* attributes with Tailwind variants (aria-selected:, aria-pressed:, aria-expanded:, aria-invalid:, data-[state=open]:, data-[status=won]:). ARIA only where valid for the element role; otherwise data-*.
- At most one ternary in a component's JSX, never nested. Otherwise early return, subcomponent or lookup object.
- Colors, radius and fonts come from design tokens. No hex values.

## Checklist before finishing

- Views import nothing from the logic layer
- Loading, empty and error states exist and are tested
- `npm run lint` passes (it enforces most of the above)
