# Progress (turaco-web)

## Done

- M0-01 scaffold and tooling: Next.js 16 (App Router), strict TypeScript, Tailwind 4, shadcn (Radix), ESLint/Prettier/Vitest/RTL/MSW, Husky hooks, commitlint, lint-staged, npm lockfile. Spec: `docs/specs/M0-01-scaffold-and-tooling.spec.md`.

## Next

- M0-02 format helpers (`formatDate`, `formatCalendarDate`, `formatPKR`, `slugify`) with tests (web-only, no API dependency).
- M0-07 design system and M1 mockups (needs brand inputs from the owner).
- M0-03 API client and query provider waits for API M0-05 and M0-06.

## Decisions and known issues

- Node baseline is 24 (`.nvmrc`), `engines.node` is `>=22`.
- npm only: `package-lock.json` is the single lockfile; no Bun or Yarn lockfiles.
- Dev dependencies pinned around compatibility: `typescript@^5.9` (npm latest 7.x is rejected by `openapi-typescript` peer range) and `@hookform/resolvers@^5` (v6 pulls an unresolvable optional `effect` peer).
- `.prettierignore` excludes prose (`docs`, `.agents`, `AGENTS.MD`) so format runs do not rewrite reference documents.
- shadcn init used the Radix base with the Nova preset; it installed its own dependencies (`cn`, `radix-ui`, `lucide-react`, `shadcn`, `tw-animate-css`, `class-variance-authority`) as the setup guide anticipates.
- `@vitest/coverage-v8` was added because `test:coverage` requires it and the setup list omitted it.
- Maestro CLI is not installed yet; `test:e2e` starts working in M0-06.
