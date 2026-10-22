# AGENTS.md - turaco-web (Next.js web app)

## What this is

Public website, customer account and admin panel for Turaco Ventures
(domestic tourism, Pakistan). It talks to the NestJS API in the separate
`turaco-api` repo. Requirements: docs/milestones/. Standards: docs/STANDARDS.md.
Specs: docs/specs/. Progress: docs/PROGRESS.md.
Design: docs/design/DESIGN.md and approved HTML mockups in
docs/design/mockups/ (reference only).

## Project map (read once)

Two repos, no monorepo: `turaco-api` (NestJS) and `turaco-web` (Next.js), side by side on the owner's machine. For every slice the API is built first; the web repo then syncs `openapi.json` and generates its client.
Milestones: M0 foundations; M1 public website and lead capture (go-live #1); M2 authentication, roles and admin shell; M3 content (destinations, trips, hotels, transport, vendors); M4 leads and quotations (PDF, share link, WhatsApp text); M5 customer account and booking requests; M6 trip operations and finance (expenses, payments, receipts, profit and loss); M7 hardening and launch.
The current milestone and next task are in docs/PROGRESS.md. Prompts the owner uses: docs/prompts/README.md.

## Commands (npm only, never pnpm or yarn)

- Install: `npm install` (CI uses `npm ci`)
- Dev server: `npm run dev`
- Lint: `npm run lint` Format check: `npm run format:check`
- Typecheck: `npm run typecheck`
- Unit and component tests: `npm test` (one file: `npm test -- <path>`)
- Coverage: `npm run test:coverage`
- E2E (Maestro): `npm run test:e2e`
- Build: `npm run build`
- Copy openapi.json from the sibling API repo: `npm run api:sync`
- Regenerate the API client types: `npm run api:generate`
  Lint, typecheck and tests must pass before you say a task is done.

## Workflow (mandatory)

1. No spec, no work. Every task needs docs/specs/<id>-<slug>.spec.md with
   "Status: approved". If it is missing, draft it from
   docs/specs/_TEMPLATE.spec.md (all required sections; extras allowed) and
   stop for approval.
2. Strict TDD: write the failing test, run it and confirm it fails for the
   right reason, write the minimum code to pass, then refactor. Skills:
   tdd-cycle, ui-logic-split. A bug fix starts with a test that reproduces it.
3. Test-first exemptions (spec says "Tests: n/a"): HTML mockups, config and
   dependency changes, generated code, shadcn CLI primitives, docs.
4. Never use `--no-verify`. If a git hook fails, fix the cause.
5. Commit messages: Conventional Commits, for example `feat(hotels): add list view`.

## Stack

Next.js (App Router), TypeScript strict, Tailwind, shadcn/ui, TanStack Query,
TanStack Table, react-hook-form + zod, Better Auth (server + client) with
Drizzle/SQLite for auth sessions only, tRPC for web-local procedures, date-fns,
Vitest + React Testing Library + MSW, Maestro for E2E. English only. PKR only.

## Code rules (ESLint enforces most of these)

Layers

- UI layer (features/_/views, components/shared): props in, JSX out. No
  data fetching, no mutations, no router hooks, no imports from lib/api,
  TanStack Query or features/_/hooks. Only local UI state (open/closed).
- Logic layer (features/*/hooks, logic, schemas): no JSX. Hooks return a
  view-model (data, flags, handlers). Pure functions live in logic/.
- Containers (features/*/containers) call one hook and render one view.
- Components and views: 200 lines maximum (blank lines and comments excluded).
  Styling
- No inline styles: never use the `style` prop.
- No ternaries inside className or cn(). Express state with aria-* or data-*
  attributes and Tailwind variants (aria-selected:, aria-pressed:,
  aria-expanded:, aria-invalid:, data-[state=open]:, data-[status=won]:).
  Use cva for variants. Use only ARIA attributes valid for the element role;
  otherwise use data-*.
- Colors, radius, fonts come from design tokens. No hard-coded hex values.
  Logic
- At most one ternary per component's JSX, and never nested. Otherwise use
  early returns, a small subcomponent or a lookup object.
- Dates: only through formatDate() in lib/format. Output like "May 12th, 2026".
- Money: only through formatPKR() / <MoneyText>.
- Get API data only through the generated client in src/lib/api. Never
  hand-write API types or fetch URLs. Never calculate totals to be saved.
- tRPC is for web-local procedures. Business data comes from the API above;
  SQLite only stores Better Auth users and sessions.
- Server components by default; add "use client" only when needed.
- Forms: react-hook-form + zod, inline errors, toast on success or failure.
- Every list page has loading, empty and error states.
- Public pages need SEO metadata. /admin, /account and /q are noindex.
- Hiding a button is not security. The API enforces roles.

## Tests

- Co-locate tests: Name.test.tsx next to Name.tsx.
- Query by role, label and text. Mock only the network (MSW) and time.
- No it.skip, no .only, no snapshot tests for logic.
- E2E flows are Maestro YAML in e2e/maestro.

## Boundaries

- Do not add dependencies without asking.
- Do not edit generated files (src/lib/api/generated).
- Do not touch .env files or commit secrets.
- Do not change files outside the folders named in the task. Do not edit
  docs/design/mockups unless the task is a mockup task.
- If an endpoint is missing from the generated client, stop and report it.

## Working style

- Give a short plan first for changes that touch more than one file.
- Reuse components in components/shared before creating new ones.
- Finish with a 5-line summary: what changed, tests added, what you assumed.

## MCP servers (docs/reference/mcp-servers.md)

- Context7: read current docs before coding against Next.js, Tailwind, shadcn, TanStack or Better Auth APIs.
- shadcn: search registries (@shadcn, @tailark, @magicui, @aceternity, @reui) for ideas; rebuild to these rules, check the license; new packages need approval.
- Playwright: screenshots at 375px and 1280px only. It is not the E2E tool (Maestro is).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
