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
      admin/hotels/               # example route
        page.tsx
        _components/              # components only this route uses
          HotelsList.tsx          # may call hooks directly
          HotelsList.test.tsx
      _components/
        layout/                   # SiteHeader/, SiteFooter, WhatsAppButton, later the admin sidebar
        shared/                   # presentational: PageHeader, DataTable/, MoneyText, form/ ...
        ui/                       # shadcn primitives (exempt from line limit)
    hooks/                        # use-api-status.ts, use-scrolled.ts, use-hotels.ts ...
    lib/
      api/                        # wrapper + generated/ client (never edit generated/)
      auth/                       # Better Auth client, role helpers
      format/                     # formatDate, formatPKR, ... (pure, fully tested)
      constants.ts                # app name, contact details, page links, nav lists
      utils.ts                    # cn() and small helpers
    test/                         # test setup, MSW handlers, factories
    styles/
  .maestro/                       # Maestro flows: 01_home/, 02_.../, utils/, env/, config.yaml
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
- **Structure follows the sibling project (CaseInvestigation).** Components in `src/app/_components` (layout, shared, ui) or a route-local `_components` folder, hooks in `src/hooks`, constants in `src/lib/constants.ts`. Shared components only render props; layout and route components may call hooks. No files for 2 or 3 lines of code.
- **Components are at most 200 lines.** Split by responsibility.
- **No inline styles.** No ternaries inside `className`; use `aria-*` or `data-*` attributes with Tailwind variants. Avoid multiple or nested inline ternaries.
- All money is shown through one `<MoneyText>` / `formatPKR()` helper (format: `PKR 12,500`).
- All dates are shown through one `formatDate()` helper in Pakistan time (Asia/Karachi), in the form `May 12th, 2026`. The API stores UTC.
- All forms use react-hook-form + zod; show field errors inline and a toast on success or failure.
- Every list page has loading skeletons, an empty state and an error state.
- Status values (lead, quotation, booking, trip run) use one shared `<StatusBadge>`.
- Environment variables: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public; the secret stays in the API), Better Auth client settings. The full list with comments is `.env.example`.
