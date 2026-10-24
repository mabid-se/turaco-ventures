# Progress (turaco-web)

## Done

- M0-01 scaffold and tooling: T3 baseline (create-t3-app 7.40.0) with Next.js 16 (App Router), strict TypeScript, Tailwind 4, shadcn (Radix), tRPC 11, Better Auth with Drizzle over SQLite (auth sessions only), t3-env, ESLint/Prettier/Vitest/RTL/MSW, Husky hooks, commitlint, lint-staged, npm lockfile. Spec: `docs/specs/M0-01-scaffold-and-tooling.spec.md`.
- M0-02 format helpers: `formatDate` (Asia/Karachi), `formatCalendarDate` (no shift), `formatPKR` (rounds decimals, supports profit negatives) and `slugify`, with 24 unit tests. Spec: `docs/specs/M0-02-format-helpers.spec.md`.
- M0-09 agent MCP servers: `.mcp.json` with pinned `shadcn`, `context7` and `playwright`; free shadcn community registries (`@tailark`, `@magicui`, `@aceternity`, `@reui`) in `components.json`; skill `ui-prototype` in `.claude/skills`. Guide: `docs/reference/mcp-servers.md`. Spec: `docs/specs/M0-09-agent-mcp-servers.spec.md`.
- M0-07 design system and landing mockup (approved by the owner on October 24th, 2026): `docs/design/DESIGN.md`, `docs/design/mockups/mockup.css` (light and dark tokens, AA contrast recorded, scaling for 2K and ultrawide displays), `mockup.js`, `index.html` (design system preview), `m1-01-landing.html` (hero slideshow, eight audience tiles, featured trips with states, destinations, transport and hotels, how it works, reviews, contact strip). Direction "Basecamp" in the style of the social ad creatives; Fraunces headings and Barlow body, self-hosted OFL fonts. Photos are placeholders; internet ones are credited in `assets/images/web/CREDITS.md`. Follow-up approved the same day: the final seven trip categories (custom trip as a wide tile) and the logo dark variant `assets/logo/logo-on-dark.png` on navy, photos and dark mode (AC-13 revised, AC-15). Spec: `docs/specs/M0-07-design-system-and-landing-mockup.spec.md`.
- M0-10 line endings and agent skills: `.gitattributes` forces LF in the working copy, so `format:check` passes on Windows. All skills now live in `.claude/skills`, with new skills `design-system`, `adopt-registry-component`, `visual-check`, `accessibility-audit` and `pr-workflow`. Spec: `docs/specs/M0-10-line-endings-and-agent-skills.spec.md`.
- M0-12 app design tokens and fonts: `src/app/globals.css` now mirrors the approved M0-07 light and dark tokens (same media overrides at 640, 1024, 2200 and 3000 px), exposes every colour, font, text, shadow and radius token to Tailwind through `@theme inline`, and carries the mockup's base layer. Barlow (400, 500, 600, 700) and Fraunces (variable, normal and italic, `SOFT`/`WONK`/`opsz`) load through `next/font/google` as `--font-barlow` and `--font-fraunces`; Geist is gone. A parity test in `src/app/globals.test.ts` fails CI if `globals.css` drifts from `docs/design/mockups/mockup.css`. Spec: `docs/specs/M0-12-app-design-tokens.spec.md`.

## Next

- M0-11 remaining batch 1 mockups (trips, destinations, hotels and transport, request quote and thank you, contact and about), two or three per round.
- Owner inputs still open: final trip photos (replace `assets/images/web/` file for file), the office address, and optionally a vector or redesigned logo (light and dark) to replace `Logo.png` and `logo-on-dark.png`.
- M0-03 API client and query provider waits for API M0-05 and M0-06.

## Decisions and known issues

- Node baseline is 24 (`.nvmrc`), `engines.node` is `>=22`.
- npm only: `package-lock.json` is the single lockfile; no Bun or Yarn lockfiles.
- T3 options: Tailwind, Better Auth and tRPC enabled; Drizzle with SQLite enabled for Better Auth sessions. Prisma and any business database were rejected because the NestJS API repo owns domain data.
- T3 generated `next@15`, `zod@3` and the `~/*` alias. The repo keeps Next 16, React 19.3, zod 4 and `@/*`; every generated import was rewritten.
- T3's ESLint, Prettier and script defaults were replaced with the repo's rules. Views also cannot import `@/trpc`, `@/server` or `@trpc/*`.
- `DATABASE_URL` defaults to `file:./db.sqlite` and the file is gitignored. Run `npm run db:push` to create the Better Auth tables.
- `BETTER_AUTH_SECRET` is optional in development and required before auth is used in production. Until M2/M0-08 provide it, `next build` logs Better Auth's "default secret" error but still succeeds.
- Dev dependencies pinned around compatibility: `typescript@^5.9` (npm latest 7.x is rejected by `openapi-typescript` peer range) and `@hookform/resolvers@^5` (v6 pulls an unresolvable optional `effect` peer).
- `.prettierignore` excludes prose (`docs`, `.claude/skills`, `AGENTS.MD`) and the local `.claude/settings.local.json`, so format runs do not rewrite reference documents.
- `@vitest/coverage-v8` was added because `test:coverage` requires it and the setup list omitted it.
- Server-side tests must start with `// @vitest-environment node`; the default jsdom environment makes t3-env reject server variables.
- Maestro CLI is not installed yet; `test:e2e` starts working in M0-06.
- 21st.dev Magic MCP was dropped (free plan capped); free shadcn registries replace it. MCP packages are pinned exactly and bumped in `chore(mcp)` commits. Context7 runs without a key unless rate limited.
- Claude Code only auto-loads skills from `.claude/skills`, so all skills live there (moved from `.agents/skills` in M0-10).
- Mockups theme with `data-theme` on `<html>` and a `dark:` custom variant; the app keeps the `.dark` class (next-themes). `mockup.js` feeds the same `@theme inline` names to Tailwind's browser build, so screen classes match the app.
- Mockup fonts: Fraunces (headings) and Barlow (body), OFL `.woff2` in `docs/design/mockups/assets/fonts`; the app will load them with `next/font`. Allessa and Rotterland stay inside the logo artwork only.
- Logo (accepted by the owner for now): `logo-on-dark.png` is generated from `Logo.png` (navy turned cream, white gaps cut out, script kept navy on the amber brush) and replaces the cream tile on navy, photo and dark surfaces. `Logo - Cup.png` is not used on the web.
- Owner review of M0-07 (October 24th, 2026, approved the same day): the landing gets a hero slideshow, eight audience tiles and a transport and hotels section. The audience list (students, families, honeymoon, friends and solo, corporate, overseas Pakistanis, international visitors, custom) differs from the M1 trip categories (school, college, university, family, honeymoon, corporate). Final list (owner, same day): students (school, college and university), families, honeymoon, friends and solo, corporate teams, visitors from abroad (overseas Pakistanis and international guests), custom trip; overseas Pakistanis and international visitors merged; friends and solo proposed by the agent and confirmed by the owner. Updated in the M1 and M3 milestones and `docs/requirements-full.md`; the API repo (`turaco-ventures-api`: `docs/requirements-full.md` and the trip category enum in `docs/reference/database.md`) still lists the old six and needs the same change in its own task. Overseas leads also mean the quote form must accept international phone numbers (added to the M1 milestone).
