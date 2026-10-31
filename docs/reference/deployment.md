# Deployment (Vercel)

The web app runs on **Vercel**. The API runs on **Render** with a Neon database
(API repo: `docs/reference/deployment-runbook.md`). Decided on November 1st, 2026
(spec `docs/specs/M0-08-ci-and-deploy.spec.md`).

| Branch              | Vercel environment | URL                                  |
| ------------------- | ------------------ | ------------------------------------ |
| `main`              | Production         | `https://<project>.vercel.app` (later your domain) |
| any other branch/PR | Preview            | a unique URL per push, shown on the PR |

GitHub Actions (`.github/workflows/ci.yml`) runs lint, format check, typecheck,
tests and build on every push. Vercel builds independently; keep `main` merges
behind a green `ci` run.

## One-time setup

1. Sign in at vercel.com with GitHub → **Add New → Project** → import
   `turaco-ventures`. Vercel detects Next.js; keep the default build settings.
2. **Environment variables** (Project → Settings → Environment Variables):

   | Variable                      | Production value                          | Notes                                         |
   | ----------------------------- | ----------------------------------------- | --------------------------------------------- |
   | `NEXT_PUBLIC_API_URL`         | `https://<api-service>.onrender.com`      | API **origin only**, no `/api/v1`             |
   | `NEXT_PUBLIC_SITE_URL`        | `https://<project>.vercel.app`            | change when the domain is added               |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | company WhatsApp number                   | optional                                      |

   `BETTER_AUTH_*` and `DATABASE_URL` are not needed until M2.
   `NEXT_PUBLIC_*` values are baked in at build time: after changing one,
   redeploy (Deployments → … → Redeploy).
3. Deploy. Open `https://<project>.vercel.app/status`; it should show
   "API: ok" and "Database: up".
4. On Render, add the Vercel URL to the API's `CORS_ORIGINS` (comma-separated),
   otherwise the browser blocks API calls.

Preview deployments call the same production API. If a preview needs API access
from the browser, add its URL to `CORS_ORIGINS` too, or test previews against a
local API.

## Custom domain (later)

Vercel project → **Settings → Domains** → add `www.<your-domain>` and follow the
DNS steps. Put the API on `api.<your-domain>` (Render custom domain) so login
cookies work in M2. Then update `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`
and the API's `CORS_ORIGINS`.

## Rollback

Vercel → **Deployments** → pick an earlier production deployment → **Promote to
Production** (instant, no rebuild).

## Known limits

- Better Auth currently keeps sessions in a local SQLite file. Vercel functions
  cannot keep files, so M2 must move auth storage to Postgres (or the API).
- The free API on Render sleeps after 15 minutes idle; its uptime ping keeps it
  awake. Public pages should be pre-rendered so visitors do not wait on the API.

## Upgrading when the business earns

Move the Vercel project to a paid plan (team → Settings → Billing) at the same
time as the API's Render plan. No code or config changes are needed.
