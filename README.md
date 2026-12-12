# turaco-web

The Next.js web app for Turaco Ventures, a domestic tourism company in Pakistan: the public website, the customer
account (`/account`) and the staff admin panel (`/admin`). It keeps no data of its own; everything comes from the
NestJS API in the separate `turaco-ventures-api` repo, which sits next to this one on disk.

## Requirements

- Node 22 or newer (`.nvmrc` pins the version CI uses) and npm. Never pnpm or yarn.
- The API running locally on port 4000 (see the API repo's README).
- Only for end-to-end tests: Java 17 or newer and the Maestro CLI (`.maestro/README.md`).

## Run it locally

1. `npm install` (also installs the git hooks).
2. Copy `.env.example` to `.env`. The example values work locally; each variable is explained there.
3. Start the API in the API repo folder (`npm run start:dev` in the API repo).
4. `npm run dev` and open http://localhost:3000.
5. Open http://localhost:3000/status: it shows "API: ok" and "Database: up" when the two apps can talk.

## Scripts

| Script              | What it does                                                                      |
| ------------------- | --------------------------------------------------------------------------------- |
| `dev`               | Development server on port 3000                                                   |
| `build`             | Production build                                                                  |
| `start`             | Serves the production build                                                       |
| `check:bundles`     | After a build: every public page's JavaScript stays within its limit (spec M7-02) |
| `lint`              | ESLint, zero warnings allowed                                                     |
| `lint:fix`          | ESLint with automatic fixes                                                       |
| `format`            | Prettier writes every file                                                        |
| `format:check`      | Prettier checks every file, changes nothing                                       |
| `typecheck`         | TypeScript check of the whole project                                             |
| `test`              | Unit and component tests once (Vitest)                                            |
| `test:watch`        | The same tests, re-run on save                                                    |
| `test:coverage`     | The tests with a coverage report                                                  |
| `test:e2e`          | Every Maestro flow in `.maestro` against the running site                         |
| `test:e2e:critical` | Only the flows tagged `critical` (spec M7-05)                                     |
| `generate:type`     | Regenerates the API client from the API repo's committed openapi.json             |
| `generate:local`    | Regenerates the API client from the running local API                             |
| `prepare`           | Installs the git hooks; npm runs it after `npm install`                           |

## Regenerate the API client

The web never hand-writes API types or URLs. Two generated files hold them: `src/lib/api/generated/schema.d.ts`
(types for the typed fetch client) and `src/types/schemas.ts` (zod schemas). Never edit them by hand.

- After an API change is merged and its openapi.json committed: `npm run generate:type`. It copies the file from
  the API repo folder next to this one into `openapi/openapi.json`, then writes both files.
- If the API repo is somewhere else, set `API_REPO_DIR` to its folder first.
- To try API changes that are not exported yet: start the local API, then `npm run generate:local`.
- Commit the regenerated files with the slice that needs them.
- An endpoint missing from the generated client means the API slice is not done: stop and report it, never
  work around it.

## Tests and checks

| Level                    | Tool                         | Where                                       |
| ------------------------ | ---------------------------- | ------------------------------------------- |
| Logic, hooks, components | Vitest, Testing Library, MSW | next to the file it tests, as Name.test.tsx |
| User journeys            | Maestro                      | `.maestro`, one numbered folder per feature |

- Git hooks: before a commit, Prettier, ESLint and the related tests on staged files, then the typecheck; before a
  push, the full test run. Never skip them with `--no-verify`.
- CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, tests, build, the page size check and the
  Maestro smoke flows on every pull request and on `main`. Changes to docs only skip it.

## Find your way

- `AGENTS.md`: the code rules (structure, styling, tests). AI agents read it first; people should too.
- `docs/README.md`: where the docs are, in reading order, and the owner guides.
- `docs/reference/project-structure.md`: what lives in which folder.
- `docs/PROGRESS.md`: what is built and what is next.

## Deploy

The site runs on Vercel: `main` is production, every other branch gets a preview. Variables, the first production
deploy and rollback: `docs/reference/deployment.md`.
