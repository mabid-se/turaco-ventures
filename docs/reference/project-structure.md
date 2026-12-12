<!-- Extracted from the full requirements document (docs/requirements-full.md). Section numbers are kept so cross-references still work. -->

## 5. Project structure and conventions

```
turaco-web/
  src/
    app/                          # routes only; each page is thin (see UI/logic split)
      (public)/                   # home, about, contact, destinations, trips, hotels, transport, privacy, terms
        account/                  # customer area (signed in)
        q/[token]/                # public shareable quote page
        request-quote/
      (auth)/                     # login, register, forgot and reset password, verify email, accept invite
      admin/                      # staff area (layout enforces login + role)
        hotels/                   # example route
          page.tsx
          _components/            # components only this route uses
            HotelsList.tsx        # may call hooks directly
            HotelsList.test.tsx
      403/  maintenance/  status/ # error, maintenance and API status pages (M7-04, M0-03)
      api/trpc/                   # tRPC endpoint for web-local procedures
      _components/
        layout/                   # SiteHeader/, SiteFooter, SkipLink, WhatsAppButton, AdminShell/
        shared/                   # presentational: PageHeader, DataTable/, MoneyText, EmptyState ...
        ui/                       # shadcn primitives (exempt from line limit)
      not-found.tsx  error.tsx  global-error.tsx  sitemap.ts  robots.ts
    hooks/                        # use-api-status.ts, use-scrolled.ts, use-hotels.ts ...
    lib/
      api/                        # wrapper + generated/ client (never edit generated/)
      auth/                       # Better Auth client, role helpers
      format/                     # formatDate, formatPKR, ... (pure, fully tested)
      constants.ts                # app name, contact details, page links, nav lists
      utils.ts                    # cn() and small helpers
      *.ts                        # one logic file per feature (leads.ts, quotation-builder.ts ...), tested
    server/api/                   # tRPC routers (server only)
    trpc/                         # tRPC client, query client and provider
    types/schemas.ts              # generated zod schemas (never edit)
    test/                         # test setup, MSW handlers, render helpers, axe
    env.js                        # checked environment variables (list in .env.example)
    proxy.ts                      # sends /admin and /account without a session to /login
    instrumentation.ts            # Sentry on the server; instrumentation-client.ts in the browser (M7-03)
  .maestro/                       # Maestro flows: 01_home/ to 13_errors/, utils/, env/, config.yaml
  openapi/openapi.json            # copy of the API's contract (npm run generate:type)
  scripts/                        # api-sync.mjs, check-bundles.ts, the zod template
  public/                         # brand, icons, images, sw.js
docs/
  milestones/                     # one file per milestone (M0..M8)
  specs/                          # one spec per task (section 14), plus _TEMPLATE.spec.md and owner guides
  design/                         # DESIGN.md + HTML mockups (reference only, never deployed)
  reference/                      # deployment, structure, decisions, open items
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
- Environment variables: the full list with comments is `.env.example`, checked in `src/env.js`. Nothing in it is secret; sign-in and its secret live in the API.
