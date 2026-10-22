<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 5. Project structure and conventions

```
turaco-web/
  src/
    app/                          # routes only; each page is thin (see UI/logic split)
      (public)/                   # landing, about, contact, destinations, trips, ...
      (auth)/                     # login, register
      account/                    # customer area
      admin/                      # staff area (layout enforces login + role)
      q/[token]/                  # public shareable quote page
    features/                     # one folder per feature
      hotels/                     # example: same shape for destinations, trips, leads, ...
        views/                    # UI layer: presentational components, max 200 lines each
          HotelsListView.tsx
          HotelsListView.test.tsx
        containers/               # glue: calls one hook, renders one view (tiny)
          HotelsListContainer.tsx
        hooks/                    # logic layer: queries, mutations, form state, view-models
          useHotelsList.ts
          useHotelsList.test.ts
        logic/                    # logic layer: pure functions (mappers, calculations)
        schemas/                  # zod schemas
    components/
      ui/                         # shadcn primitives (exempt from line limit)
      shared/                     # shared presentational components (UI layer only)
    lib/
      api/                        # wrapper + generated/ client (never edit generated/)
      auth/                       # Better Auth client, role helpers
      format/                     # formatDate, formatPKR, ... (pure, fully tested)
      utils/
    test/                         # test setup, MSW handlers, factories
    styles/
  e2e/
    maestro/                      # Maestro flows (YAML) and shared sub-flows
  public/
docs/
  milestones/                     # one file per milestone (M0..M7)
  specs/                          # one spec per task (section 14), plus _TEMPLATE.spec.md
  design/                         # DESIGN.md + HTML mockups (reference only, never deployed)
  STANDARDS.md                    # copy of section 13 of this document
  PROGRESS.md
AGENTS.md
.claude/skills/                   # agent skills (auto-loaded by Claude Code)
.husky/                           # git hooks
```

Conventions (details and lint rules in section 13):

- **Spec first, test first.** No task starts without an approved spec; no production code is written without a failing test.
- **UI and logic are separate layers.** Views only render props. Hooks and logic files hold data fetching, state and rules. Containers connect the two.
- **Components are at most 200 lines.** Split by responsibility.
- **No inline styles.** No ternaries inside `className`; use `aria-*` or `data-*` attributes with Tailwind variants. Avoid multiple or nested inline ternaries.
- All money is shown through one `<MoneyText>` / `formatPKR()` helper (format: `PKR 12,500`).
- All dates are shown through one `formatDate()` helper in Pakistan time (Asia/Karachi), in the form `May 12th, 2026`. The API stores UTC.
- All forms use react-hook-form + zod; show field errors inline and a toast on success or failure.
- Every list page has loading skeletons, an empty state and an error state.
- Status values (lead, quotation, booking, trip run) use one shared `<StatusBadge>`.
- Environment variables: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, Better Auth client settings.
