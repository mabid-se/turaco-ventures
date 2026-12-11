# M0 - Foundations

| Field              | Value                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Repo               | `turaco-web`                                                                                                                 |
| Previous milestone | none                                                                                                                         |
| Counterpart        | `turaco-api` milestone M0 (contract first: the endpoint and `openapi.json` must exist before the web slice)                  |
| Standards          | `docs/STANDARDS.md`                                                                                                          |
| Also read          | `docs/reference/tech-stack.md`, `docs/reference/project-structure.md`, `docs/reference/mockup-brief.md` (design system part) |

> Section numbers below refer to `docs/requirements-full.md`; see `docs/milestones/README.md` for the matching files.
> Every task in this milestone starts with an approved spec (`docs/specs/<id>-<slug>.spec.md`), then strict TDD. One spec per slice.

> **Manual setup first.** The owner creates the project and installs dependencies by hand using `docs/SETUP-M0.md`. That covers the manual half of `M0-01`. The agent then verifies it with Prompt 1 in `docs/prompts/README.md` and builds the remaining slices.

## Suggested spec slices

Suggestions only; split or merge as the work shows. Each line becomes one spec.

- `M0-01-scaffold-and-tooling`: Next.js with npm, strict TypeScript, ESLint rules, Prettier, Vitest, RTL, MSW, Husky, lint-staged, commitlint (Tests: n/a for config; add a rule-trigger check)
- `M0-02-format-helpers`: formatPKR, formatDate, formatCalendarDate, slugify (pure, tests first)
- `M0-03-api-client-and-query-provider`: generated client from openapi.json (`npm run generate:type` from the committed file, `npm run generate:local` from the running API; types in `src/lib/api/generated`, zod schemas and endpoint list in `src/types/schemas.ts`), TanStack Query provider, API wrapper with one error type, MSW test setup and a `/status` sample page. Code and tests done October 28th, 2026; the manual `/status` check passed October 29th, 2026
- `M0-04-layout-shells`: public, admin and account layouts
- `M0-05-shared-components`: PageHeader, DataTable, MoneyText, StatusBadge, EmptyState, ConfirmDialog, form field wrappers
- `M0-06-maestro-spike`: one flow running locally and in CI; decide the fallback if it fails. Done November 2nd, 2026: Maestro stays (owner accepted)
- `M0-07-design-system-and-landing-mockup`: DESIGN.md, mockup.css, the landing page mockup (Tests: n/a, mockup). Done, approved by the owner on October 24th, 2026
- `M0-08-ci-and-deploy`: CI checks and automatic deploy of main
- `M0-09-agent-mcp-servers`: pinned MCP servers in `.mcp.json`, free shadcn community registries and the `ui-prototype` skill. Done November 15th, 2026
- `M0-10-line-endings-and-agent-skills`: LF line endings through `.gitattributes`, every skill in `.claude/skills`. Done
- `M0-11-m1-mockups`: the remaining batch 1 HTML mockups (trips, destinations, hotels and transport, request quote and thank you, contact and about), two or three per round (Tests: n/a, mockup). Done, approved by the owner on October 25th, 2026 (the quote thank-you message shows on the request-quote page; filter design and itinerary layout decided November 2nd, 2026: card filters and the timeline)
- `M0-12-app-design-tokens`: mirror the approved M0-07 tokens and dark theme into `src/app/globals.css`, expose them to Tailwind through `@theme inline`, load Barlow and Fraunces with `next/font`, and keep a parity test against `mockup.css`
- `M0-13-tailwind-default-utilities`: prefer default Tailwind utilities; tokens and named utilities in `globals.css` (mirrored in `mockup.js`) replace arbitrary values; a guard test enforces it; rule in `AGENTS.md`
- `M0-14-formatter-configuration`: Prettier at line width 120, the Tailwind class sorter reads `src/app/globals.css` and sorts `cn()` and `cva()`, VS Code formats and fixes ESLint on save, and the generated `src/types/schemas.ts` uses the same style (Tests: n/a, config). Done October 28th, 2026
- `M0-15-public-form-environment`: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in `.env.example` and `src/env.js`, Turnstile setup docs. Done, merged in pull request #21
- `M0-16-requirements-alignment-with-api`: docs only; owner decisions 23 to 28 aligned with the API's `M0-09` (Tests: n/a). Done November 9th, 2026
- `M0-17-m1-mockup-follow-up`: the M0-16 follow-up in the approved M1 mockups (contact numbers, labels). Done November 14th, 2026

**Status (checked December 12th, 2026):** every M0 spec is `implemented`. The API's M0 is complete too, so nothing in M0 waits on either repo.

---

**Goal:** Everything needed so feature work can start without setup friction.

**Features covered**

- Next.js project with TypeScript (strict), Tailwind, shadcn/ui, set up with **npm** (`package-lock.json`, `.nvmrc`, `engines`)
- Quality tooling: ESLint with the custom rules from section 13.5 to 13.7, Prettier (+ Tailwind plugin), Vitest, React Testing Library, MSW, Husky, lint-staged, commitlint (section 13.3)
- `docs/STANDARDS.md`, `docs/specs/_TEMPLATE.spec.md`, `AGENTS.md` and the first four skills (section 12)
- Brand setup: logo, color palette, fonts, favicon (inputs needed from owner, see section 10)
- Design system and mockups: `docs/design/DESIGN.md`, `mockup.css`, and approved HTML mockups for the M1 screens (section 10)
- Layout shells: public layout (header, footer, WhatsApp floating button), admin layout (sidebar + topbar), account layout
- Generated API client from the backend's OpenAPI spec + TanStack Query provider
- Shared components: PageHeader, DataTable, MoneyText, StatusBadge, EmptyState, ConfirmDialog, FormField wrappers
- Utilities with tests written first: `formatPKR`, `formatDate` and `formatCalendarDate` (`May 12th, 2026`), slugify
- Environment config for local, preview and production
- Maestro spike: one end-to-end flow running locally and in CI (section 13.8)
- CI: `npm ci`, lint, format check, type-check, tests, build on pull requests and `main` (docs-only changes skip CI, spec M2-16); automatic deploy of main branch

**Acceptance criteria**

- `npm run dev` works from a clean clone with a documented `.env.example`
- A deliberately bad commit (inline `style`, ternary in `className`, 250-line component, failing test) is blocked by the hooks or lint
- `formatDate` tests pass, including ordinal suffixes and the midnight time-zone case
- One Maestro flow passes in CI (or a documented fallback decision exists)
- A sample page fetches data from the API through the generated client
- A push to main deploys automatically
- DESIGN.md and the M1 mockups are reviewed and approved by the owner before M1 UI work starts
