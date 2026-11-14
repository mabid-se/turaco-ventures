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
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | real site key from the Turnstile widget | public; see "Cloudflare Turnstile" below      |

   `NEXT_PUBLIC_SITE_URL` must be the real public address: the canonical links,
   `sitemap.xml`, `robots.txt` and the WhatsApp and Facebook sharing images are
   built from it (spec M1-07). Only a Production build (`VERCEL_ENV=production`)
   lets search engines in; previews answer `robots.txt` with `Disallow: /`.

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

## Cloudflare Turnstile (public forms)

The quote and contact forms are protected by Cloudflare Turnstile, a honeypot
field and the API's limit of 5 requests per hour per IP. Full guide in the API
repo: `docs/reference/public-form-setup.md` (spec `M0-15-public-form-environment`
here, API spec `M1-04-quote-request-and-contact`).

One widget holds two keys:

| Key        | Variable                         | Where it lives                       |
| ---------- | -------------------------------- | ------------------------------------ |
| Site key   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | web: local `.env`, Vercel (public)   |
| Secret key | `TURNSTILE_SECRET_KEY`           | API only: local API `.env`, Render   |

The secret never goes into this repo, a `NEXT_PUBLIC_*` variable, the browser
or logs. If it leaks, rotate it in Cloudflare and update Render.

### Create the widget (once)

1. Cloudflare dashboard → **Turnstile** → **Add widget manually** (not "Set up
   with Spin").
2. Name it `Turaco Website`, mode **Managed**.
3. Hostnames: `turacoventures.vercel.app`; later `turacoventures.com` and
   `www.turacoventures.com`. Add `localhost` only to try the real key locally.
4. Copy the site key into Vercel and the secret into Render (`turaco-api` →
   Environment; `render.yaml` already declares the key). Redeploy both.

### Which pair to use where

| Environment       | Web `NEXT_PUBLIC_TURNSTILE_SITE_KEY`   | API `TURNSTILE_SECRET_KEY`              | Result                                  |
| ----------------- | -------------------------------------- | --------------------------------------- | --------------------------------------- |
| Local, quick      | `1x00000000000000000000AA` (test)      | empty                                   | API skips the check (not in production) |
| Local, real check | `1x00000000000000000000AA` (test)      | `1x0000000000000000000000000000000AA`   | always passes, real verification path   |
| Local, failures   | `2x00000000000000000000AB` (test)      | `2x0000000000000000000000000000000AA`   | always fails, for error states          |
| Local, challenge  | `3x00000000000000000000FF` (test)      | `1x0000000000000000000000000000000AA`   | forces the interactive challenge        |
| Production        | real site key                          | real secret (same widget)               | real check                              |

Test keys produce the token `XXXX.DUMMY.TOKEN.XXXX`. A test secret accepts only
dummy tokens and a real secret only real tokens, so never ship a test site key to
production: every form would answer `400`. In production an empty API secret
fails closed (every form `400`).

### The build stops on a missing or test site key (spec M1-06 AC-11)

A Vercel **Production** build (`VERCEL_ENV=production`) now fails when
`NEXT_PUBLIC_TURNSTILE_SITE_KEY` is missing or is one of Cloudflare's test keys
(`1x…`, `2x…`, `3x…`). The check lives in `src/env.js` (`turnstileKeyProblem`)
and its message names this file. Local builds, CI (the `e2e` job uses the test
key) and Vercel previews (no key) build as before; `SKIP_ENV_VALIDATION` still
skips every environment check. If a production deploy stops with the message,
copy the real site key from Cloudflare into Vercel → Settings → Environment
Variables (Production) and redeploy.

The site key is set in Vercel for **Production only** (owner, November 6th, 2026).
Previews have no key, so their forms do not submit: previews call the production
API, their origins are not in `CORS_ORIGINS`, and a submission would create a
real lead. Test forms against a local API. Revisit when a staging API exists.

### Troubleshooting

| Symptom                                    | Check                                                               |
| ------------------------------------------ | ------------------------------------------------------------------- |
| Widget does not render                     | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set? Redeployed after setting it?  |
| Every form `400` in production             | Render secret missing or wrong, or a test site key on Vercel        |
| Works locally, fails on the deployed site  | The deployed hostname is not in the widget's hostname list          |
| Browser blocks the request (CORS)          | The site's origin is missing from the API's `CORS_ORIGINS`          |
| Every visitor gets `429`                   | API `trust proxy` setting or the proxy chain changed (API guide §6) |

## Custom domain (later)

Vercel project → **Settings → Domains** → add `www.<your-domain>` and follow the
DNS steps. Put the API on `api.<your-domain>` (Render custom domain) so login
cookies work in M2. Then update `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`,
the API's `CORS_ORIGINS` and the Turnstile widget's hostname list.

## Rollback

Vercel → **Deployments** → pick an earlier production deployment → **Promote to
Production** (instant, no rebuild).

## Known limits

- Better Auth currently keeps sessions in a local SQLite file. Vercel functions
  cannot keep files; M2 moves auth into the API (decision 23) and removes it.
  The web then rewrites `/api/auth/*` and logged-in `/api/v1/*` to the API, so
  the session cookie stays on the web's domain.
- The free API on Render sleeps after 15 minutes idle; its uptime ping keeps it
  awake. Public pages should be pre-rendered so visitors do not wait on the API.

## Upgrading when the business earns

Move the Vercel project to a paid plan (team → Settings → Billing) at the same
time as the API's Render plan. No code or config changes are needed.
