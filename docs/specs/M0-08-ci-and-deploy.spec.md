# M0-08 CI and deploy

Status: implemented
Repo: web
Related spec: API M0-07 revision 1 (Render deploy), M0-03-api-client-and-query-provider
Approved: November 1st, 2026 (owner in chat: "I will deploy web on vercel. Note: I will upgrade both to paid ones once the business starts earning.")

Tests: n/a (CI and hosting configuration). Evidence is command output and the first Vercel deploy.

## Goal

Every push and pull request runs the quality gates in GitHub Actions, and Vercel deploys the web app automatically: `main` goes to production, every other branch and pull request gets a preview URL. The app talks to the API on Render.

## Non-goals

- No Maestro end-to-end run in CI (that is M0-06).
- No custom domain yet (owner buys it later; steps are in the deployment guide).
- No Better Auth production setup (M2). Auth sessions still use a local SQLite file, which a Vercel deployment cannot keep; M2 must move them to Postgres or the API.
- No change to requirements, pages or components.

## Acceptance criteria

- AC-1 Given a push or pull request, when `.github/workflows/ci.yml` runs, then it runs `npm ci`, lint, format check, typecheck, tests and `next build`, with `HUSKY=0`, and fails on the first failing step.
- AC-2 Given the repo is imported into Vercel, when `main` changes, then Vercel builds with its Next.js defaults (no `vercel.json` needed) and deploys to production; other branches get preview deployments.
- AC-3 Given the Vercel project, when its environment variables are set as listed in `docs/reference/deployment.md`, then the production site's `/status` page shows "API: ok" and "Database: up" from the Render API.
- AC-4 Given the docs, when they are reviewed, then `docs/reference/deployment.md` explains the Vercel setup, environment variables, the CORS link to the API and the upgrade path, and the hosting rows in the requirements no longer say "to be verified".

## Affected modules

- `.github/workflows/ci.yml` (new)
- `docs/reference/deployment.md` (new)
- `docs/reference/tech-stack.md`, `docs/reference/open-items.md`, `docs/requirements-full.md` (hosting decision)
- `docs/SETUP-M0.md` (`NEXT_PUBLIC_API_URL` example is the API origin only, as M0-03 decided)
- `docs/PROGRESS.md`

## API contract

Not applicable: no endpoint changes. The deployed web app reads `GET /api/v1/health` through the existing client. The API must list the web origin in its `CORS_ORIGINS` (set on Render).

## Data and transaction behavior

Not applicable: no data changes.

## Authorization behavior

Not applicable: no routes or roles change.

## Error behavior

- A failing gate fails the `ci` workflow with the step name.
- A failing Vercel build keeps the previous production deployment live.
- While the free Render API is asleep, the first `/status` request can take about a minute; the API side keeps it awake with an uptime ping (API runbook).

## Observability behavior

- GitHub Actions logs show each gate.
- Vercel keeps build and runtime logs per deployment (project → Deployments / Logs).
- No secrets are printed; the only variables are public URLs and, later, `BETTER_AUTH_SECRET` (set in Vercel only).

## Decisions (owner, November 1st, 2026)

- Host: Vercel, free (Hobby) plan now; move to a paid plan when the business earns, together with the API's Render plan.
- One production environment (`main`) plus Vercel previews; no separate dev deployment.

## Test evidence

Configuration slice, so test-first is exempt. Checks run on November 1st, 2026:

```text
npm run build              Compiled successfully; routes /, /status, /api/auth/[...all], /api/trpc/[trpc]
npm run lint               exit 0
npm run format:check       All matched files use Prettier code style!
npm run typecheck          exit 0
npm test                   all tests passed
npx yaml valid ci.yml      parses
```

| AC   | Check                                  | Result  |
| ---- | -------------------------------------- | ------- |
| AC-1 | first GitHub Actions run               | CI      |
| AC-2 | first Vercel import and deploy         | pass    |
| AC-3 | production `/status` after API is live | pass    |
| AC-4 | docs review                            | pass    |

Live verification (November 1st, 2026): Vercel deploys `main` to `https://turacoventures.vercel.app`. The owner confirmed `/status` shows "API: ok" and "Database: up" against `https://turaco-api.onrender.com`; `/` and `/status` return 200, and the API answers that origin with `access-control-allow-origin: https://turacoventures.vercel.app`.
