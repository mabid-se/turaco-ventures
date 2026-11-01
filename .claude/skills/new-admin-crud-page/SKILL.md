---
name: new-admin-crud-page
description: Create an admin list plus create/edit screen for a resource (destinations, trips, hotels, vehicles, vendors, leads). Use when adding any CRUD screen under /admin.
---

# New admin CRUD page

## When to use

Any new resource screen under src/app/admin/<resource>. Requires an approved spec.

## Steps (tests first at every step, see skill tdd-cycle)

1. Confirm the endpoints exist in the generated client. If not, stop and report.
2. Create (same structure as the sibling project CaseInvestigation):
   - src/hooks/use-<resource>.ts: list and form queries and mutations (TanStack Query + generated client)
   - src/app/admin/<resource>/_components/<Resource>List.tsx and <Resource>Form.tsx (call the hook directly;
     keep the zod schema and column list in the component file unless another file needs them)
   - page links in src/lib/constants.ts
3. List: shared DataTable, server-side pagination, search and filters kept in
   the URL query string (read in the hook).
4. Create and edit share the form component. Validate with zod and map API field
   errors onto the form fields.
5. On mutation success: toast, invalidate the list query, go back to the list.
6. Archive uses ConfirmDialog. Never hard delete.
7. Show the sidebar item only for allowed roles (src/lib/auth/roles.ts).
8. app/admin/<resource>/page.tsx sets metadata and renders the list component.

## Do not

- Hand-write API types or fetch calls.
- Compute totals in the browser.
- Put fetching or router calls in a shared component (src/app/_components/shared).
- Create files for 2 or 3 lines of code.
- Use inline styles or ternaries in className (use aria-* or data-* variants).
- Create base components; reuse src/app/_components/shared and shadcn/ui.
- Format money or dates inline; use formatPKR and formatDate.

## Checklist before finishing

- Loading skeleton, empty state and error state exist and are tested
- Every file is 200 lines or fewer
- Works at 375px width (table becomes cards)
- lint, typecheck and tests pass
