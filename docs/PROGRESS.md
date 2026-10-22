# Progress (turaco-web)

## Done

- M0-01 scaffold and tooling: T3 baseline (create-t3-app 7.40.0) with Next.js 16 (App Router), strict TypeScript, Tailwind 4, shadcn (Radix), tRPC 11, Better Auth with Drizzle over SQLite (auth sessions only), t3-env, ESLint/Prettier/Vitest/RTL/MSW, Husky hooks, commitlint, lint-staged, npm lockfile. Spec: `docs/specs/M0-01-scaffold-and-tooling.spec.md`.
- M0-02 format helpers: `formatDate` (Asia/Karachi), `formatCalendarDate` (no shift), `formatPKR` (rounds decimals, supports profit negatives) and `slugify`, with 24 unit tests. Spec: `docs/specs/M0-02-format-helpers.spec.md`.

## Next

- M0-07 design system and M1 mockups (needs brand inputs from the owner).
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
- `.prettierignore` excludes prose (`docs`, `.agents`, `AGENTS.MD`) so format runs do not rewrite reference documents.
- `@vitest/coverage-v8` was added because `test:coverage` requires it and the setup list omitted it.
- Server-side tests must start with `// @vitest-environment node`; the default jsdom environment makes t3-env reject server variables.
- Maestro CLI is not installed yet; `test:e2e` starts working in M0-06.
