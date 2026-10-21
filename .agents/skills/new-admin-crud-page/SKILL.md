---
name: new-admin-crud-page
description: Create an admin list plus create/edit screen for a resource (destinations, trips, hotels, vehicles, vendors, leads). Use when adding any CRUD screen under /admin.
---

# New admin CRUD page

## When to use

Any new resource screen under src/app/admin/<resource>. Requires an approved spec.

## Steps (tests first at every step, see skill tdd-cycle)

1. Confirm the endpoints exist in the generated client. If not, stop and report.
2. Create src/features/<resource>/ with:
   - schemas/<resource>.schema.ts (zod)
   - logic/ (pure mappers and rules)
   - hooks/use<Resource>List.ts, use<Resource>Form.ts (TanStack Query, form state)
   - views/<Resource>ListView.tsx, <Resource>FormView.tsx (props only)
   - containers/<Resource>ListContainer.tsx, <Resource>FormContainer.tsx
3. List: shared DataTable, server-side pagination, search and filters kept in
   the URL query string (read in the hook, not the view).
4. Create and edit share the form view. Validate with zod and map API field
   errors onto the form fields.
5. On mutation success: toast, invalidate the list query, go back to the list.
6. Archive uses ConfirmDialog. Never hard delete.
7. Show the sidebar item only for allowed roles (src/lib/auth/roles.ts).
8. app/admin/<resource>/page.tsx only renders the container.

## Do not

- Hand-write API types or fetch calls.
- Compute totals in the browser.
- Put hooks, fetching or router calls in a view.
- Use inline styles or ternaries in className (use aria-* or data-* variants).
- Create base components; reuse components/shared and shadcn/ui.
- Format money or dates inline; use formatPKR and formatDate.

## Checklist before finishing

- Loading skeleton, empty state and error state exist and are tested
- Every file is 200 lines or fewer
- Works at 375px width (table becomes cards)
- lint, typecheck and tests pass
