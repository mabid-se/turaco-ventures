# M0-05 Shared components

Status: draft
Repo: web
Related spec: none (no API endpoint). Uses M0-02 (`formatPKR`) and the M0-07 and M0-12 tokens.

## Goal

The presentational building blocks every list, detail and form screen from M1 onward reuses: PageHeader, MoneyText, StatusBadge, EmptyState, ErrorState, DataTable, ConfirmDialog and the form field wrappers. Each is a view in `src/components/shared` with plain props and its own tests, so features compose them instead of rebuilding them.

## Non-goals

- No feature screens, no data fetching, no hooks that call the API.
- No status-to-colour mapping for real business statuses (lead, quotation, booking, trip run). Their enum values are not in `openapi.json` yet; each feature adds its own lookup (`status -> { tone, label }`) when its endpoint exists.
- No date picker field (it needs shadcn Calendar and `react-day-picker`, a new dependency; it comes with the first form that needs dates, M1-06).
- No phone number field with country handling (M1-06 decides).
- No toast component unless open question 3 says so.
- No admin card list for phones unless open question 1 says so.
- No changes to `docs/design/mockups`.

## Acceptance criteria

AC-1 (PageHeader)
Given `title`, and optionally `eyebrow`, `description` and `actions`,
When PageHeader renders,
Then it shows one `h1` with the title (Fraunces, `text-h1`), the eyebrow above it in the eyebrow style, the description below, and the actions in a group that wraps under the title on phones and sits to the right from 640 px.

AC-2 (MoneyText)
Given an `amount` in whole rupees,
When MoneyText renders,
Then it shows `formatPKR(amount)` with tabular figures (`PKR 45,000`; negatives as `formatPKR` gives them). With `from` it reads "From PKR 16,500". With `amount={null}` it reads "Price on request". It never computes a total; it only shows the number it gets.

AC-3 (StatusBadge)
Given a `tone` (default, secondary, outline, success, warning, info, destructive or inverse), a `label` and an optional raw `status`,
When StatusBadge renders,
Then it shows the label in a pill badge styled by a cva variant for the tone (DESIGN.md badge list), with `data-tone` and, when given, `data-status` set to the raw value. No ternary decides the class.

AC-4 (EmptyState and ErrorState)
Given EmptyState with an icon, a title, one sentence and an optional action,
When it renders,
Then it shows them centred with the action as a single button or link. Given ErrorState with an optional `title` (default "Something went wrong"), a `message` and an optional `onRetry`,
When it renders,
Then it has `role="alert"`, shows the title and message, and a "Try again" button that calls `onRetry` once per press; without `onRetry` there is no button.

AC-5 (DataTable rows and alignment)
Given column definitions and rows,
When DataTable renders,
Then it shows a table with one header cell per column and one row per item, built with TanStack Table. Columns marked `align: 'end'` (money and counts) set `data-align="end"` on their header and cells and are right-aligned with tabular figures.

AC-6 (DataTable states)
Given `isLoading`, `hasError` or zero rows,
When DataTable renders,
Then loading shows skeleton rows inside the table with `aria-busy="true"`, error shows ErrorState with the given retry handler, and no rows shows EmptyState with the given empty content. Only one of the three shows, in that order of priority.

AC-7 (DataTable sorting and pagination, server driven)
Given `sorting`, `onSortingChange`, `pagination` (page, page size, page count) and `onPageChange`,
When the visitor presses a sortable column header or "Previous" / "Next",
Then the table calls the handler with the new sorting or page and does not sort or slice the rows itself. Sortable headers are buttons inside a header cell with `aria-sort` (`ascending`, `descending` or `none`). The footer shows "Page 2 of 5"; "Previous" is disabled on page 1 and "Next" on the last page.

AC-8 (ConfirmDialog)
Given `open`, `title`, `description`, `confirmLabel`, an optional `destructive` flag and `onConfirm`,
When it opens,
Then it is an `alertdialog` with the title, description, "Cancel" and the confirm button (destructive variant when flagged). Confirm calls `onConfirm`; Cancel and Escape call `onOpenChange(false)`. While `isPending` is true the confirm button is disabled with `aria-busy="true"` and shows `pendingLabel`, and the dialog cannot be closed, so a second press does nothing.

AC-9 (Form field wrappers)
Given TextField, TextareaField and SelectField with `label`, an optional `description`, an optional `error` and the normal input props,
When they render,
Then the label is linked to the control, the description and the error are linked through `aria-describedby`, an error sets `aria-invalid="true"` and shows the message under the control with an icon, and `required` shows a visible marker plus `aria-required`. TextField and TextareaField forward their ref, so `register('name')` from react-hook-form works unchanged; SelectField takes `value` and `onValueChange` so a `Controller` can drive it.

AC-10 (Repo checks)
Given the changes,
When `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and `npm run build` run,
Then all pass, every component file is 200 lines or fewer, nothing in `components/shared` imports from TanStack Query, `next/navigation`, `lib/api` or a hooks folder, and `package.json` dependencies are unchanged (unless open question 3 approves a toast package).

## Affected modules

- `src/components/shared/` (new files, each with a co-located test): `PageHeader.tsx`, `MoneyText.tsx`, `StatusBadge.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `data-table/DataTable.tsx` (plus `DataTableSkeleton.tsx`, `DataTablePagination.tsx`, `SortableHeader.tsx` to stay under 200 lines), `ConfirmDialog.tsx`, `form/TextField.tsx`, `form/TextareaField.tsx`, `form/SelectField.tsx`, `form/FieldMessage.tsx`.
- `src/components/ui/`: shadcn CLI primitives `badge`, `table`, `skeleton`, `alert-dialog`, `input`, `textarea`, `select`, `label`, `field` (and `button` if M0-04 has not added it yet). Badge gets the DESIGN.md tones with cva.
- `src/lib/format/formatPKR.ts` is used, not changed.
- `docs/PROGRESS.md`.

## API contract

Not applicable: these are presentational components. Features pass them data from the generated client later.

## Data and transaction behavior

- No data fetching and no query keys. Every component gets its data and handlers through props.
- DataTable is server driven: sorting and pagination are controlled props, so a feature hook can keep them in the URL and in the query key. The table never reorders or slices `rows`.
- ConfirmDialog protects against double submit through `isPending` (AC-8); the feature passes the mutation's pending state.
- MoneyText shows API amounts only; totals are never computed in the UI.
- TanStack Table (`@tanstack/react-table` 9.x, already installed) runs inside DataTable. It is a UI library, not a data fetcher, so the view-layer import rules allow it. The agent reads the current v9 docs through Context7 before coding, because v9 changed the API from v8.

## Authorization behavior

Not applicable: no routes or menu items. Features decide which actions to pass (for example whether to render a delete button that opens ConfirmDialog); the API stays the real gatekeeper.

## Error behavior

- ErrorState is the one error block for lists and details; DataTable uses it (AC-6).
- Field errors show inline with `aria-invalid` (AC-9); mapping API `errors[]` to fields is the feature's job, with `apiRequest` errors from M0-03.
- MoneyText with an amount that is not a finite number shows "Price on request" instead of `PKR NaN`.

## Observability behavior

Not applicable: no events or logging in presentational components. Tests check there are no React warnings in the console (for example missing keys or label links).

## Assumptions

- Tones for StatusBadge are generic (AC-3); features map their statuses to tones and labels with a lookup object.
- MoneyText's "From" and "Price on request" wording follows DESIGN.md and the M1 milestone (prices are optional per item).
- FormField wrappers are built on shadcn's `field` primitive (Field, FieldLabel, FieldDescription, FieldError) rather than the older `form` component, which needs react-hook-form context inside the view. If the shadcn version in the repo does not ship `field`, the agent stops and reports it.
- Admin page titles use Fraunces only for the `h1` (DESIGN.md "Typography").

## Open questions

1. Phone layout for DataTable: DESIGN.md says admin tables become card lists on small screens. Should DataTable get a generic card list now (each row as a card with column names as labels below 768 px), or should it scroll sideways for now and get the card list in M2 with the admin mockup (batch 2)? I suggest M2.
2. Form fields: are TextField, TextareaField and SelectField enough for M0-05? Checkbox or radio groups (preferred contact WhatsApp or call) and the date and phone fields would come with M1-02 and M1-06.
3. Toasts: AGENTS.md wants a toast on form success and failure, and the first forms come in M1-02 and M1-06. shadcn's toast is Sonner (`sonner`, a new dependency). Add it here as a shared `Toaster` in the root layout, or leave it for the first form slice?

## Test evidence

Pre-implementation plan:

| AC | Level | File | Planned test name |
| --- | --- | --- | --- |
| AC-1 | View (RTL) | `src/components/shared/PageHeader.test.tsx` | `renders one h1 with eyebrow, description and actions` |
| AC-2 | View (RTL) | `src/components/shared/MoneyText.test.tsx` | `shows PKR amount, From prefix, Price on request for null and for NaN` |
| AC-3 | View (RTL) | `src/components/shared/StatusBadge.test.tsx` | `renders the label with data-tone and data-status for each tone` |
| AC-4 | View (RTL) | `src/components/shared/EmptyState.test.tsx` | `shows title, sentence and a single action` |
| AC-4 | View (RTL) | `src/components/shared/ErrorState.test.tsx` | `has role alert, default title, and Try again only with onRetry` |
| AC-5 | View (RTL) | `src/components/shared/data-table/DataTable.test.tsx` | `renders headers and rows and marks end-aligned columns` |
| AC-6 | View (RTL) | `src/components/shared/data-table/DataTable.test.tsx` | `shows loading, then error, then empty state by priority` |
| AC-7 | View (RTL) | `src/components/shared/data-table/DataTable.test.tsx` | `calls onSortingChange with aria-sort and keeps row order` |
| AC-7 | View (RTL) | `src/components/shared/data-table/DataTablePagination.test.tsx` | `shows Page 2 of 5, disables bounds and calls onPageChange` |
| AC-8 | View (RTL) | `src/components/shared/ConfirmDialog.test.tsx` | `confirms once, cancels with Escape, and locks while pending` |
| AC-9 | View (RTL) | `src/components/shared/form/TextField.test.tsx` | `links label, description and error, sets aria-invalid and works with register()` |
| AC-9 | View (RTL) | `src/components/shared/form/TextareaField.test.tsx` | `links label and error and forwards the ref` |
| AC-9 | View (RTL) | `src/components/shared/form/SelectField.test.tsx` | `selects an option with the keyboard and calls onValueChange` |
| AC-10 | Commands | n/a | lint, format:check, typecheck, test, build |
