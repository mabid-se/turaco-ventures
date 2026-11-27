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
Milestones: M0 foundations; M1 public website and lead capture (go-live #1); M2 authentication, roles and admin shell; M3 content (destinations, trips, hotels, transport, vendors); M4 leads and quotations (PDF, share link, WhatsApp text); M5 customer account and booking requests; M6 trip operations and finance (expenses, payments, receipts, profit and loss); M7 hardening and launch; M8 interactive experience (web only, after launch: scroll motion, parallax, delight details).
The current milestone and next task are in docs/PROGRESS.md. Prompts the owner uses: docs/prompts/README.md.

## Commands (npm only, never pnpm or yarn)

- Install: `npm install` (CI uses `npm ci`)
- Dev server: `npm run dev`
- Lint: `npm run lint` Format: `npm run format` Format check: `npm run format:check` (Prettier, line width 120)
- Typecheck: `npm run typecheck`
- Unit and component tests: `npm test` (one file: `npm test -- <path>`)
- Coverage: `npm run test:coverage`
- E2E (Maestro): `npm run test:e2e`
- Build: `npm run build`
- Regenerate the API types (src/lib/api/generated/schema.d.ts) and zod schemas (src/types/schemas.ts) from the sibling API repo's committed openapi.json: `npm run generate:type`
- Same, from the running local API (uncommitted API changes): `npm run generate:local`
  Lint, typecheck and tests must pass before you say a task is done.

## Workflow (mandatory)

1. No spec, no work. Every task needs docs/specs/<id>-<slug>.spec.md with
   "Status: approved". If it is missing, draft it from
   docs/specs/_TEMPLATE.spec.md (all required sections; extras allowed) and
   stop for approval.
   Keep specs short and plain (60 to 120 lines, say each thing once, what not
   how): the writing rules in docs/specs/README.md.
2. Strict TDD: write the failing test, run it and confirm it fails for the
   right reason, write the minimum code to pass, then refactor. Skills:
   tdd-cycle, ui-logic-split. A bug fix starts with a test that reproduces it.
3. Test-first exemptions (spec says "Tests: n/a"): HTML mockups, config and
   dependency changes, generated code, shadcn CLI primitives, docs.
4. Never use `--no-verify`. If a git hook fails, fix the cause.
5. Commit messages: Conventional Commits, for example `feat(hotels): add list view`.

## Stack

Next.js (App Router), TypeScript strict, Tailwind, shadcn/ui, TanStack Query,
TanStack Table, react-hook-form + zod, Better Auth client (the auth server is
the API, reached through the `/api/auth` and `/api/v1` rewrites; the web has no
database), tRPC for web-local procedures, date-fns,
Vitest + React Testing Library + MSW, Maestro for E2E. English only. PKR only.

## Code rules (ESLint enforces most of these)

Structure (same as the sibling project CaseInvestigation; owner, November 1st, 2026)

- Components live in src/app/_components: layout/ (header, footer, sidebar), shared/ (presentational:
  props in, JSX out), ui/ (shadcn primitives). Components used by one route live next to it in a
  route-local _components folder (src/app/status/_components/ApiStatus.tsx).
- Hooks live in src/hooks (use-api-status.ts, use-scrolled.ts). Components may call hooks directly.
- One src/lib/constants.ts holds the app name, contact details, page links and nav lists. Small helpers
  go in src/lib/utils.ts; date and money in lib/format.
- Shared components (_components/shared) never fetch, use the router or import lib/api, tRPC or server
  code; ESLint enforces it. Layout and route components may.
- Components are arrow functions (`const Name = () => ...`) with `export default Name` at the end, imported
  by the `@/` alias. Types, constants and helpers stay named exports. shadcn primitives keep the CLI's output.
- Do not create files for 2 or 3 lines of code: keep small helpers, types and constants in the component
  or in constants.ts / utils.ts. Split a component only when it nears the line limit.
- Components: 200 lines maximum (blank lines and comments excluded).
  Styling
- No inline styles: never use the `style` prop.
- No ternaries inside className or cn(). Express state with aria-* or data-*
  attributes and Tailwind variants (aria-selected:, aria-pressed:,
  aria-expanded:, aria-invalid:, data-[state=open]:, data-[status=won]:).
  Use cva for variants. Use only ARIA attributes valid for the element role;
  otherwise use data-*.
- Colors, radius, fonts come from design tokens. No hard-coded hex values.
- Prefer default Tailwind utilities (`aspect-4/3`, `min-h-152`, `left-5.25`,
  `grid-cols-2`). No arbitrary values (`w-[...]`, `text-[...]`, `bg-[#...]`,
  `h-(--var)`, `[prop:value]`) and no arbitrary breakpoints or selector
  variants (`min-[...]:`, `max-[...]:`, `[&...]:`). State variants stay
  (`data-[state=open]:`, `aria-[current=page]:`, `group-data-[...]/name:`,
  `has-[...]:`).
- If no default fits, use an existing token or named utility from
  src/app/globals.css (`tracking-eyebrow`, `tracking-tagline`, `h-header`,
  `top-header-offset`, `max-h-viewport-sm` to `-xl`, `xs:`,
  `grid-cols-start-18`, `grid-cols-end-88`, `auto-rows-44`, `scrollbar-none`,
  `details-marker:`). If none exists, add a token to `@theme inline` or an
  `@utility` there, mirror it in docs/design/mockups/mockup.js and list it in
  docs/design/DESIGN.md. Name tokens and utilities by size or layout pattern
  (a scale like `-sm`/`-md`, or a spacing number), not by the component that
  first uses them. src/app/tailwind-conventions.test.ts enforces this for src/
  and the mockups; a real exception goes in its allowlist with the reason.
- Write classes in Tailwind's canonical form (`aria-current:`, not
  `aria-[current=true]:`; `has-checked:`, not `has-[:checked]:`), as the
  editor's suggestCanonicalClasses check asks.
  src/app/tailwind-canonical.test.ts enforces it.
- Font sizes stay on the even scale: never 11, 13, 15, 17 or 19 px (at the
  16 px base). Use text-xs (12), text-sm (14), text-base (16), text-lg (18),
  text-xl (20) and up, or the heading tokens text-h1 to text-h3 and
  text-display.
  Logic
- At most one ternary per component's JSX, and never nested. Otherwise use
  early returns, a small subcomponent or a lookup object.
- Dates: only through formatDate() in lib/format. Output like "May 12th, 2026".
- Money: only through formatPKR() / <MoneyText>.
- Get API data only through the generated client in src/lib/api. Never
  hand-write API types or fetch URLs. Never calculate totals to be saved.
- tRPC is for web-local procedures. Business data and auth come from the API
  above; the web keeps no business or user data of its own.
- Server components by default; add "use client" only when needed.
- Forms: react-hook-form + zod, inline errors, toast on success or failure.
- Every list page has loading, empty and error states.
- Public pages need SEO metadata. /admin, /account and /q are noindex.
- Hiding a button is not security. The API enforces roles.

## Tests

- Co-locate tests: Name.test.tsx next to Name.tsx.
- Query by role, label and text. Mock only the network (MSW) and time.
- No it.skip, no .only, no snapshot tests for logic.
- E2E flows are Maestro YAML in .maestro (numbered feature folders, see .maestro/README.md).

## Boundaries

- Do not add dependencies without asking.
- Do not edit generated files (src/lib/api/generated, src/types/schemas.ts).
- Do not touch .env files or commit secrets.
- Do not change files outside the folders named in the task. Do not edit
  docs/design/mockups unless the task is a mockup task.
- If an endpoint is missing from the generated client, stop and report it.

## Working style

- Give a short plan first for changes that touch more than one file.
- Reuse components in src/app/_components/shared before creating new ones.
- A new screen adds its motion in the same slice, as docs/design/DESIGN.md "Motion" says (owner, November 28th, 2026);
  screens built before that get it in M8-02-motion-on-built-screens.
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
