# M0-05 Shared components

Status: implemented
Repo: web
Related spec: none (no API endpoint). Uses M0-02 (`formatPKR`) and the M0-07 and M0-12 tokens.
Approved: November 1st, 2026 (owner in chat; open questions settled with the suggested defaults below)
Implemented: November 1st, 2026

## Goal

The presentational building blocks every list, detail and form screen from M1 onward reuses: PageHeader, MoneyText, StatusBadge, EmptyState, ErrorState, DataTable, ConfirmDialog and the form field wrappers. Each is a presentational component in `src/app/_components/shared` with plain props and its own tests, so pages compose them instead of rebuilding them.

Revision 1 (owner, November 1st, 2026): the code follows the sibling project CaseInvestigation (`src/app/_components`, `src/hooks`, one `src/lib/constants.ts`, no files for 2 or 3 lines of code). Behaviour and acceptance criteria are unchanged; the files below were merged and moved.

## Non-goals

- No feature screens, no data fetching, no hooks that call the API.
- No status-to-colour mapping for real business statuses (lead, quotation, booking, trip run). Their enum values are not in `openapi.json` yet; each feature adds its own lookup (`status -> { tone, label }`) when its endpoint exists.
- No date picker field (it needs shadcn Calendar and `react-day-picker`, a new dependency; it comes with the first form that needs dates, M1-06).
- No phone number field with country handling (M1-06 decides).
- No toast component (decision 3).
- No admin card list for phones; DataTable scrolls sideways on small screens until the M2 admin mockup (decision 1).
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
Given `sorting` (one column, `{ id, desc }` or null), `onSortingChange`, `pagination` (page and page count) and `onPageChange`,
When the visitor presses a sortable column header or "Previous" / "Next",
Then the table calls the handler with the new sorting (each press cycles a column: none, ascending, descending, none) or page, and does not sort or slice the rows itself. Sortable headers are buttons inside a header cell with `aria-sort` (`ascending`, `descending` or `none`). The footer shows "Page 2 of 5"; "Previous" is disabled on page 1 and "Next" on the last page.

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
Then all pass, every component file is 200 lines or fewer, nothing in `src/app/_components/shared` imports from TanStack Query, `next/navigation`, `lib/api` or a hooks folder, and `package.json` dependencies are unchanged.

## Affected modules

- `src/app/_components/shared/` (each with a co-located test): `PageHeader.tsx`, `MoneyText.tsx`, `StatusBadge.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `ConfirmDialog.tsx`, `DataTable/index.tsx` (the table, its column and sort types and the skeleton rows), `DataTable/SortableHeader.tsx` (the header button and the `sortStateOf` and `nextSort` helpers), `DataTable/DataTablePagination.tsx`, `form/FieldFrame.tsx` (label, description, error and ARIA wiring), `form/TextField.tsx`, `form/TextareaField.tsx`, `form/SelectField.tsx`.
- `src/app/_components/ui/`: shadcn `badge`, `table`, `skeleton`, `alert-dialog`, `input`, `textarea`, `select`, `label`, `field`. The CLI output broke the AGENTS.md Tailwind rules (arbitrary values and selectors such as `grid-rows-[auto_1fr]`, `[&_tr]:`, `[a]:`, `ring-[3px]`, non-canonical `has-[:focus-visible]:`), so they were restyled to the mockups (`ui-badge`, `ui-input`, `ui-table`) and trimmed to what this slice uses; `separator` was removed with FieldSeparator. Inputs and the select trigger are 44 px high with 16 px text.
- `src/app/tailwind-conventions.test.ts`: compound state variants (`not-data-[...]:`, `has-data-[...]:`) count as state variants, with test cases.
- `eslint.config.mjs`: the presentational import rules apply to `src/app/_components/shared/**`.
- `docs/PROGRESS.md`.

## API contract

Not applicable: these are presentational components. Features pass them data from the generated client later.

## Data and transaction behavior

- No data fetching and no query keys. Every component gets its data and handlers through props.
- DataTable is server driven: sorting and pagination are controlled props, so a feature hook can keep them in the URL and in the query key. The table never reorders or slices `rows`.
- ConfirmDialog protects against double submit through `isPending` (AC-8); the feature passes the mutation's pending state.
- MoneyText shows API amounts only; totals are never computed in the UI.
- TanStack Table (`@tanstack/react-table` 9.3, already installed) lays out headers and rows inside DataTable (`useTable` with `tableFeatures({})` and `table.FlexRender`). Sorting does not use TanStack's sorting feature: v9 cannot sort columns without an accessor, and the API sorts anyway, so `aria-sort` and the next sort come from the `sorting` prop through `sortStateOf` and `nextSort` in `DataTable/SortableHeader.tsx`. The v9 API was read from the installed package types (Context7 was not available in the session).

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

## Decisions (November 1st, 2026)

1. DataTable scrolls sideways on phones for now; the card list comes in M2 with the admin mockup (batch 2).
2. Form fields in this slice: TextField, TextareaField and SelectField. Checkbox, radio, date and phone fields come with M1-02 and M1-06.
3. No toast yet: Sonner (a new dependency) is decided in the first form slice.

## Test evidence

As built (revision 1 file layout):

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | Component (RTL) | `src/app/_components/shared/PageHeader.test.tsx` | `renders one h1 with eyebrow, description and actions`, `leaves out the optional parts` |
| AC-2 | Component (RTL) | `src/app/_components/shared/MoneyText.test.tsx` | PKR amount with tabular figures; negatives; From prefix; Price on request for null and NaN |
| AC-3 | Component (RTL) | `src/app/_components/shared/StatusBadge.test.tsx` | `renders the label with data-tone and data-status`, `supports every tone from DESIGN.md` |
| AC-4 | Component (RTL) | `src/app/_components/shared/EmptyState.test.tsx`, `ErrorState.test.tsx` | title, sentence and one action; role alert, default title, Try again only with onRetry |
| AC-5 | Component (RTL) | `src/app/_components/shared/DataTable/index.test.tsx` | `renders headers and rows and marks end-aligned columns` |
| AC-6 | Component (RTL) | `src/app/_components/shared/DataTable/index.test.tsx` | `shows loading, then error, then empty state by priority` |
| AC-7 | Component and unit | `DataTable/index.test.tsx`, `DataTablePagination.test.tsx`, `SortableHeader.test.ts` | aria-sort and onSortingChange with the row order kept; pagination only when given; Page 2 of 5 and bounds; sort cycle |
| AC-8 | Component (RTL) | `src/app/_components/shared/ConfirmDialog.test.tsx` | confirms once; cancels with Cancel and Escape; locks while pending; default variant |
| AC-9 | Component (RTL) | `src/app/_components/shared/form/TextField.test.tsx`, `TextareaField.test.tsx`, `SelectField.test.tsx` | label, description and error linked; aria-invalid and aria-required; `register()` works; ref forwarded; keyboard selection |
| AC-10 | Commands | n/a | lint, format:check, typecheck, test, build |

Red (November 1st, 2026): all 11 new test files failed with `Failed to resolve import` (no component existed). The first DataTable run then failed `calls onSortingChange with aria-sort and keeps row order` (`aria-sort` missing, because TanStack v9's `getCanSort()` is false for columns without an accessor); fixed by deriving the sort state from props.

Green (revision 1, November 1st, 2026): `npm test`: 38 files, 135 tests passed, no React or jsdom warnings. `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` pass. `package.json` dependencies are unchanged by this slice.
