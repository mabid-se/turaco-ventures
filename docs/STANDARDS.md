<!-- Extracted from section 13 of docs/requirements-full.md. Numbering is kept (for example 13.5). -->

## 13. Engineering standards (mandatory)

This file is the full set of engineering standards. `AGENTS.md` holds the short version. Where a rule can be checked by a tool, it is (ESLint, Prettier, hooks, CI); everything else is checked in code review against section 13.9.

### 13.1 Package manager: npm

- npm is the only package manager. Commit `package-lock.json`. Do not commit `pnpm-lock.yaml` or `yarn.lock`.
- CI installs with `npm ci` (exact, fast, fails if the lockfile and `package.json` disagree).
- Pin the Node version in `.nvmrc` and `package.json` `engines`, so the laptop, CI and host agree.
- Run one-off CLIs with `npx` (for example `npx shadcn@latest add button`).
- Add dependencies only with the owner's approval, and say why in the spec.
- Scripts every repo must have:

| Script | Command (idea) | Used by |
|---|---|---|
| `dev` | `next dev` | developer |
| `build` / `start` | `next build` / `next start` | CI, hosting |
| `lint` | `eslint . --max-warnings=0` | hook, CI |
| `format` / `format:check` | `prettier --write .` / `prettier --check .` | hook, CI |
| `typecheck` | `tsc --noEmit` | hook, CI |
| `test` / `test:watch` | `vitest run` / `vitest` | hook (related), CI |
| `test:coverage` | `vitest run --coverage` | CI |
| `test:e2e` | `maestro test .maestro` (env values from `.maestro/env/env`) | CI, milestone end |
| `generate:type` | generate the client from `openapi.json` (`generate:local`: from the running local API) | after API changes |
| `prepare` | `husky` | installs git hooks on `npm install` |

### 13.2 Strict test-driven development

**The rule:** no production code exists unless a failing test demanded it. Every task follows red, green, refactor (skill `tdd-cycle`), and every task starts from an approved spec (section 14).

| Level | Tool | What it covers | Mocks allowed |
|---|---|---|---|
| Pure logic | Vitest | `logic/`, `lib/format`, schemas | none |
| Hooks | Vitest + `renderHook` + MSW | `src/hooks` (queries, mutations, form state) | network (MSW) and time |
| Components | React Testing Library + user-event | `src/app/_components` and route `_components`; shared ones with plain props, others with MSW | network (MSW) and time |
| Journeys | Maestro | The critical user flows end to end | none (real API in a test environment) |

How to apply it without waste:

1. **Acceptance criteria become tests.** Each `AC-n` in the spec has at least one test, and the spec's Test evidence section lists them.
2. **See it fail first.** The agent shows the failing run, and the failure must be a missing behavior, not a typo.
3. **Minimum code to pass**, then refactor with tests green.
4. **Test behavior, not implementation.** Query by role, label and text (`getByRole('button', { name: 'Save' })`), and assert ARIA state (`aria-selected`, `aria-invalid`). This also checks accessibility and fits the aria-based styling rule.
5. **Never weaken a test to make it pass.** If the spec was wrong, change the spec first.
6. **Bug fix = reproduce first.** Write the failing test, then fix.
7. **No `it.skip` and no `.only`** (lint rule `vitest/no-disabled-tests` and `vitest/no-focused-tests`).
8. **Co-located tests:** `Name.test.tsx` next to `Name.tsx`. Shared setup in `src/test/` (MSW handlers, factories, render helpers).
9. **Coverage as a floor, not a goal:** suggested 90% on `logic/` and `lib/format`, 80% overall. Coverage never replaces review of test quality.
10. **Exempt from test-first** (listed in the spec as "Tests: n/a"): HTML mockups, config and dependency changes, generated code, shadcn CLI primitives, documentation.

Trade-off to know: strict TDD costs more tokens per slice. It pays back by removing rework loops and by giving the agent a self-check, so keep slices small.

### 13.3 Git hooks (Husky + lint-staged + Prettier)

Your suggestion (Husky + lint-staged + Prettier) is the right base. I recommend adding four things: ESLint with zero warnings, a whole-project typecheck, related tests, and commit-message linting. Setup:

| Hook | What runs | Why |
|---|---|---|
| `pre-commit` | `lint-staged` (Prettier, ESLint, related tests on staged files), then `npm run typecheck` | Fast feedback; typecheck must see the whole project, so it is not inside lint-staged |
| `commit-msg` | `commitlint` with the conventional config | Readable history (`feat(hotels): add list view`), easier changelogs and reviews |
| `pre-push` | `npm test` (full run) | Catches what related-tests missed before it reaches CI |

Files (ideas; verify current Husky and lint-staged docs when setting up):

```
# .husky/pre-commit
npx lint-staged
npm run typecheck

# .husky/commit-msg
npx --no -- commitlint --edit "$1"

# .husky/pre-push
npm test
```

```
// .lintstagedrc.json
{
  "*.{ts,tsx}": [
    "prettier --write",
    "eslint --fix --max-warnings=0 --no-warn-ignored",
    "vitest related --run --passWithNoTests"
  ],
  "*.{js,mjs,cjs,json,css,md,yml,yaml}": ["prettier --write"]
}
```

Rules:

- **Never bypass with `--no-verify`.** Agents are told this in `AGENTS.md`. A failing hook is fixed, not skipped.
- Keep `pre-commit` under about 30 to 60 seconds. If it grows slower, move the slow part to `pre-push`, not out of the pipeline.
- **CI repeats every check** (lint, format check, typecheck, tests, build). Hooks can be bypassed on a laptop; CI is the source of truth. Set `HUSKY=0` in CI so hooks do not run twice.
- Prettier settings live in `.prettierrc.json`: no semicolons, single quotes, trailing commas, line width 120 (spec M0-14).
- `prettier-plugin-tailwindcss` sorts class names so diffs stay small. It reads `src/app/globals.css` (`tailwindStylesheet`, required for Tailwind 4 tokens) and also sorts classes inside `cn()` and `cva()`.
- `.vscode/settings.json` formats with Prettier and applies ESLint fixes on save, with a ruler at column 120.
- Never put secrets or `.env` files in a commit; add `.env*` (except `.env.example`) to `.gitignore`.

### 13.4 Date and money formatting

**Date format: `May 12th, 2026`** (full month name, ordinal day, comma, four-digit year).

- One helper only: `formatDate(isoInstant)` in `src/lib/format/`. Nobody formats dates inline, and nobody calls `toLocaleDateString` in components.
- Implementation idea (date-fns v4 with `@date-fns/tz`; verify against current docs):
  `format(date, 'MMMM do, yyyy', { in: tz('Asia/Karachi') })`.
- **Why the timezone is explicit:** the server (UTC) and the browser (Pakistan, UTC+5) would otherwise print different days near midnight, which causes hydration warnings and wrong dates.
- **Date-only values** (a departure date such as `2026-05-12`) must never shift with the timezone. Use a second helper, `formatCalendarDate('2026-05-12')`, that formats the calendar date as written.
- Companion formats (assumptions; tell me if you want them different):
  - Time: `3:30 PM` (12-hour).
  - Date and time: `May 12th, 2026, 3:30 PM`.
  - Date range: `May 12th, 2026 - May 17th, 2026`.
- **Native `<input type="date">` shows the browser's own format** and cannot follow this rule. Use the shadcn Calendar in a Popover and show the chosen date through `formatDate`.
- Required tests: ordinal suffixes for 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 22nd, 23rd and 31st; a timestamp near midnight UTC that falls on the next day in Pakistan; a date-only value that does not shift; an invalid value (returns a safe fallback, never "Invalid Date").
- **Money:** `formatPKR(12500)` returns `PKR 12,500`; whole rupees only; tests include 0 and large values.

### 13.5 Styling rules

**No inline styles.** Never use the `style` prop (or the `style` attribute in mockups).

- Enforced by ESLint (`react/forbid-dom-props` and `react/forbid-component-props` with `style`).
- For values that change at runtime, use a native element or a class lookup: `<progress>` and `<meter>` for percentages, `cva` variants for fixed sets, Tailwind arbitrary variants on `data-*` attributes.
- Exemption: generated shadcn primitives in `src/app/_components/ui/` (some set inline transforms internally). Only that folder is exempt; no hand-written file is.

**No ternaries inside `className`. Use `aria-*` (or `data-*`) attributes with Tailwind variants.**

```tsx
// Not allowed
<button className={isActive ? 'bg-primary text-primary-foreground' : 'bg-muted'} />

// Allowed
<button
  aria-pressed={isActive}
  className="bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
/>
```

| UI state | Attribute | Tailwind variant |
|---|---|---|
| Selected tab or option | `aria-selected` | `aria-selected:` |
| Current page in navigation | `aria-current="page"` | `aria-[current=page]:` |
| Toggle button on | `aria-pressed` | `aria-pressed:` |
| Expanded menu or accordion | `aria-expanded` | `aria-expanded:` |
| Checked | `aria-checked` | `aria-checked:` |
| Invalid field | `aria-invalid` | `aria-invalid:` |
| Busy or loading | `aria-busy` | `aria-busy:` |
| Disabled | `disabled` or `aria-disabled` | `disabled:` / `aria-disabled:` |
| Open or closed (shadcn and Radix) | `data-state` | `data-[state=open]:` |
| Business status (lead, quotation, booking) | `data-status` | `data-[status=won]:` |

Important limit of the aria approach: ARIA attributes are only valid on certain roles (for example `aria-selected` belongs on tabs, options and grid cells). Using them on the wrong element harms accessibility. When no ARIA attribute truly fits (business statuses like "won" or "draft"), use a `data-*` attribute or `cva` variants. Both keep the rule: no ternary in `className`.

**Avoid multiple inline ternaries.**

- Never nest ternaries (`no-nested-ternary`).
- At most one ternary in a component's JSX, only to choose between two short values or elements.
- For anything else: early return, a small subcomponent, or a lookup object (`const label = LABELS[status]`).

ESLint excerpt (ideas; test that each rule triggers on a deliberately bad file):

```js
// eslint.config.mjs (excerpt)
{
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/app/_components/ui/**', 'src/lib/api/generated/**'],
  rules: {
    'no-nested-ternary': 'error',
    'react/forbid-dom-props': ['error', { forbid: ['style'] }],
    'react/forbid-component-props': ['error', { forbid: ['style'] }],
    'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
    'no-restricted-syntax': [
      'error',
      {
        selector: "JSXAttribute[name.name='className'] ConditionalExpression",
        message: 'No ternaries in className. Use aria-* or data-* attributes with Tailwind variants.',
      },
    ],
  },
}
```

Also apply the same `className` rule to `cn(...)` calls and template strings used for classes (extend the selector once the base rule works).

### 13.6 Component size: 200 lines maximum

- Limit: **200 lines per component file** (blank lines and comments not counted), enforced by `max-lines`. Applies to everything in `src/app` (including `_components`) and `src/hooks`.
- Suggested limit for hooks and logic files: 150 lines (warning).
- Exempt: `src/app/_components/ui/` (shadcn primitives), `src/lib/api/generated/`, test files and Maestro flows.
- When a file grows past about 150 lines, split by responsibility, not by arbitrary pieces: extract a subcomponent or a hook (`src/hooks`); constants go in `src/lib/constants.ts`. Do not create `Part2.tsx`, and do not create files for 2 or 3 lines of code.

### 13.7 Folder structure and layers

The web app follows the structure of the sibling project CaseInvestigation (owner, November 1st, 2026), so code is easy to find and there are few tiny files.

| Kind | Folder | Contains | Must not contain |
|---|---|---|---|
| Route | `src/app/**/page.tsx`, `layout.tsx` | Metadata, server data loading, one or a few components | Styling details, rules |
| Route components | `src/app/<route>/_components/` | Components only that route uses; may call hooks | Code shared by other routes |
| Layout | `src/app/_components/layout/` | Header, footer, sidebar; may call hooks (`usePathname`, theme) | Data for one page |
| Shared | `src/app/_components/shared/` | Presentational components: props in, JSX out (PageHeader, DataTable, MoneyText, form fields) | Fetching, TanStack Query, router, `lib/api`, tRPC, server code |
| Primitives | `src/app/_components/ui/` | shadcn components, restyled to the design tokens | App logic |
| Hooks | `src/hooks/` (`use-*.ts`) | Queries, mutations, form state, browser state | JSX |
| Constants and helpers | `src/lib/constants.ts`, `src/lib/utils.ts`, `src/lib/format/` | App name, contact details, page links, nav lists; small helpers; date and money | Components |

```tsx
// src/hooks/use-hotels.ts
export function useHotels(filters: HotelFilters) {
  const query = useQuery({ queryKey: ['hotels', filters], queryFn: () => apiRequest(() => apiClient.GET('/api/v1/hotels')) })
  return { hotels: query.data?.data ?? [], isLoading: query.isPending, errorMessage: query.error?.message ?? null, retry: query.refetch }
}

// src/app/admin/hotels/_components/HotelsList.tsx
const HotelsList = () => {
  const { hotels, isLoading, errorMessage, retry } = useHotels(useHotelFilters())
  if (isLoading) return <HotelsListSkeleton />
  if (errorMessage) return <ErrorState message={errorMessage} onRetry={retry} />
  if (hotels.length === 0) return <EmptyState title="No hotels yet" description="Add the first hotel." />
  return <DataTable caption="Hotels" columns={HOTEL_COLUMNS} rows={hotels} getRowId={(hotel) => hotel.id} empty={...} />
}

export default HotelsList
```

Components are arrow functions (`const Name = () => ...`) with `export default Name` at the end of the file, and are imported by the `@/` alias (`import EmptyState from '@/app/_components/shared/EmptyState'`). Types, constants and helpers stay named exports. ESLint `react/function-component-definition` enforces the arrow functions; shadcn primitives in `_components/ui` keep the CLI's output.

Enforcement: ESLint `no-restricted-imports` for `src/app/_components/shared/**` forbids `@tanstack/react-query`, `next/navigation`, `@/lib/api`, tRPC, server code and hooks folders.

Rules of thumb: do not create a file for 2 or 3 lines of code; keep small helpers, types and constants in the component that uses them, or in `constants.ts` and `utils.ts`. One test file per component or hook, not per helper. Split a component only when it nears 200 lines.

### 13.8 End-to-end tests with Maestro

- **Why Maestro:** flows are readable YAML, and Maestro's own description says it covers Android, iOS and web, so the same style of flow can serve the web app now and the Expo apps later. Maestro CLI is installed with its own script or Homebrew, not through npm; `npm run test:e2e` only wraps the CLI. Document the install in the README and CI.
- **Verify first (M0 spike):** web support is newer than mobile support. In M0, get one flow (the quote request) running locally and in CI against a built app and a test API. Check what Maestro needs (for example a Java runtime), how it selects elements on web (text, accessibility labels or ids), and how it handles file upload and the PWA. If the spike fails, decide on a fallback before building more.
- **Folder:** `.maestro/` with one numbered folder per feature (`01_home/hm01_home_smoke.yaml`), shared pieces in `.maestro/utils/` (for example `login.yaml`), values in `.maestro/env/env` (gitignored, from `env.example`), config in `.maestro/config.yaml` (lists the folders, excludes `pending`).
- **Selectors:** prefer visible text and accessible labels, which also keeps the UI accessible. Agree on an id convention during the spike if text is not enough.
- **Test data:** the API's test environment is seeded with known users (one per role) and known content. Flows never depend on production data.
- **Critical flows:** quote request, login (each role), create quotation, add expense, record payment. Write each flow file before the screens it covers are finished; run the flows at the end of a slice and at milestone end, because they are slower than unit tests.
- **Tag flows** as `smoke` (fast, run on every pull request) or `full` (run at milestone end and nightly).

### 13.9 Review checklist for every slice

- [ ] An approved spec existed before work started
- [ ] Tests were written first and seen failing; each acceptance criterion has a test
- [ ] npm only; `package-lock.json` changed only if dependencies changed (and the spec said why)
- [ ] No `style` prop or attribute
- [ ] No ternary inside `className` or `cn()`; state comes from `aria-*` or `data-*`
- [ ] No nested ternaries; at most one ternary per component JSX
- [ ] Dates only through `formatDate` / `formatCalendarDate` (`May 12th, 2026`); money only through `formatPKR`
- [ ] Every component file is 200 lines or fewer
- [ ] Shared components contain no fetching or router calls; no files for 2 or 3 lines of code
- [ ] Loading, empty and error states exist and are tested
- [ ] Lint, typecheck and tests pass; hooks were not bypassed
- [ ] `docs/PROGRESS.md` updated and spec set to `implemented`
