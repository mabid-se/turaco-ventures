# M7-07 Docs and README

Status: approved
Approved: December 12th, 2026 (owner, in chat: "keep suggestions - approved").
Repo: web
Related spec: none (no API change); web `M0-03` (API client commands), `M7-03`, `M7-04` (owner guides)
Drafted: December 12th, 2026.

## Goal

A developer (or the owner on a new laptop) can set up, run, test, regenerate the API client and deploy the web app
from the README and the guides alone, and every command, variable and path those docs name really exists.

## Non-goals

- Rewriting specs, notes, milestones or PROGRESS: they are history and stay as written.
- The API repo's README and runbook (its own `M7-07-docs-and-readme`).
- New features, new packages, or user-facing help pages on the site.

## Acceptance criteria

- AC-1 Given a fresh clone and a running local API, when someone follows the README's "Run it locally" steps, then
  `npm run dev` serves `http://localhost:3000` and `/status` shows "API: ok".
- AC-2 Given `package.json`, when the guard test reads the README's scripts table, then every script is listed once
  with its purpose, and the table names no script that does not exist.
- AC-3 Given `npm run generate:local` with the local API running, then it writes the same two generated files as
  `generate:type` (the M0-03 revision 2 name; today the script is still called `generate:type-local`).
- AC-4 Given the README's "Regenerate the API client" section, then it says when to use `generate:type` or
  `generate:local`, what `API_REPO_DIR` does, that generated files are never edited by hand, and what to do when an
  endpoint is missing.
- AC-5 Given the living docs (Scanned docs), when the guard test finds `npm run <name>`, then `<name>` is a script.
- AC-6 Given `src/env.js`, when the guard test reads it, then each variable appears in `.env.example` and in
  `docs/reference/deployment.md`.
- AC-7 Given `docs/reference/deployment.md`, then a "First production deploy" checklist lists, in order, the Vercel
  variables, the API settings that must match, Turnstile, Sentry, the `/status` check and rollback.
- AC-8 Given `docs/reference/project-structure.md`, then its tree matches `src/` today (no `styles/`; `server/`,
  `trpc/`, `types/`, `proxy.ts` and the instrumentation files listed), and its variables line points to `.env.example`.
- AC-9 Given `README.md` and `docs/README.md`, when the guard test checks each backticked repo path, then it exists.
- AC-10 Given `docs/README.md`, then it lists the reading order for a newcomer and one "Owner guides" table
  (Sentry setup, maintenance mode, device checklist, Maestro setup, Turnstile, deployment).

## README outline

| Section | Content |
|---|---|
| What this is | Two lines: the site, account and admin; the API is the separate `turaco-ventures-api` repo |
| Requirements | Node 22 or newer (`.nvmrc`), npm only; Java 17 and Maestro only for E2E |
| Run it locally | Clone, `npm install`, copy `.env.example` to `.env`, start the API, `npm run dev` (AC-1) |
| Scripts | One table, every script (AC-2) |
| Regenerate the API client | AC-4 |
| Tests and checks | Unit, component, E2E, coverage; what the git hooks and CI run |
| Project map | Link to `project-structure.md`, `AGENTS.md`, `docs/README.md` |
| Deploy | Link to `deployment.md` |

## Scanned docs (AC-5)

`README.md`, `AGENTS.md`, `docs/README.md`, `docs/STANDARDS.md`, `docs/reference/`, `.maestro/README.md`,
`.claude/skills/`. Not scanned (history): `docs/specs/`, `docs/milestones/`, `docs/PROGRESS.md`, `docs/prompts/`,
`docs/requirements-full.md`, `docs/SETUP-M0.md` (Q3).

## Affected modules

- Changed: `README.md`, `docs/README.md`, `docs/reference/deployment.md`, `docs/reference/project-structure.md`,
  `package.json` (script rename, AC-3), the `docs/SETUP-M0.md` banner (Q3 A), any scanned doc the guard test catches.
- New: guard test `src/app/docs-consistency.test.ts` (AC-2, AC-5, AC-6, AC-9) (Q4 A).
- Notes file `M7-07-docs-and-readme-notes.md` for the doc findings list.

## API contract

Not applicable: no endpoint is used, added or changed.

## Data and transaction behavior

Not applicable: no data is read or saved.

## Authorization behavior

Not applicable: no route or role changes.

## Error behavior

- A guard test failure names the doc and the missing script, variable or path.
- CI skips docs-only changes, so the guard runs on code changes, on `pre-push` and locally.

## Observability behavior

Not applicable: no events or reports. The docs hold no secrets, only example values.

## Assumptions

- Owner guides kept under `docs/specs/` today: the Sentry setup, maintenance guide and device checklist (Q2).
- AGENTS.md is unchanged: the renamed script makes its command name right.

## Decisions (owner, December 12th, 2026: "keep suggestions")

- Q1 A: the README is for a developer: setup, scripts, structure and links.
- Q2 A: the owner guides stay in `docs/specs/`; `docs/README.md` lists them (AC-10).
- Q3 A: `docs/SETUP-M0.md` gets a banner "M0 history; use the README".
- Q4 A: the guard test `src/app/docs-consistency.test.ts` (AC-2, AC-5, AC-6, AC-9).

## Test evidence

Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1 | Manual | fresh clone in a new folder | README steps, `/status` shows "API: ok" |
| AC-2 | Unit | `src/app/docs-consistency.test.ts` | README scripts table matches package.json |
| AC-3 | Manual | command output | `generate:local` output equals `generate:type` |
| AC-4, AC-7, AC-8, AC-10 | Review | the doc itself | owner reads the section |
| AC-5 | Unit | `src/app/docs-consistency.test.ts` | every `npm run` in scanned docs is a script |
| AC-6 | Unit | `src/app/docs-consistency.test.ts` | every env.js variable in .env.example and deployment.md |
| AC-9 | Unit | `src/app/docs-consistency.test.ts` | every backticked path in the READMEs exists |

Red (December 12th, 2026): `docs-consistency.test.ts`, 3 of 6 tests failed for the right reasons: the README had no
scripts table (AC-2), `AGENTS.MD` named `npm run generate:local`, which was not a script (AC-5), and `deployment.md`
did not mention `NEXT_PUBLIC_VERCEL_ENV` (AC-6).

Green: 6 of 6. Full run 381 files, 2,699 passed. Lint, typecheck and format check clean. AC-3: with the local API
running, `generate:local` and `generate:type` gave the same output (one line, from the API branch
`M7-05-SecurityReview`'s M6-01c wording); the generated files were restored, not part of this slice.
Waiting for the owner: AC-1 (fresh clone), the read-through of AC-4, AC-7, AC-8 and AC-10.

## Implementation notes

- The script was renamed rather than the docs: `AGENTS.md`, `STANDARDS.md` and the skills already said `generate:local`.
- The scanner skips lines about the API repo (its own scripts, such as `start:dev`) and reads `AGENTS.MD` in any case.
- Backticked paths in the READMEs name this repo only; the API repo's files are written without backticks.
