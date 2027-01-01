# Deployment (Vercel)

The web app runs on **Vercel**. The API runs on **Render** with a Neon database
(API repo: `docs/reference/deployment-runbook.md`). Decided on November 1st, 2026
(spec `docs/specs/M0-08-ci-and-deploy.spec.md`).

| Branch              | Vercel environment | URL                                  |
| ------------------- | ------------------ | ------------------------------------ |
| `main`              | Production         | `https://<project>.vercel.app` (later your domain) |
| any other branch/PR | Preview            | a unique URL per push, shown on the PR |

GitHub Actions (`.github/workflows/ci.yml`) runs lint, format check, typecheck,
tests and build on pull requests and `main`, and the Maestro smoke flows on pull
requests (spec M2-16). Docs-only changes skip CI. Vercel builds independently;
keep `main` merges behind a green `ci` run.

## First production deploy (checklist)

Tick these in order before launch; each step points to its section below.

1. The API is live on Render and its `/api/v1/health` answers (API repo: `docs/reference/deployment-runbook.md`).
2. Vercel variables, Production (One-time setup): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`,
   `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (the real key), `NEXT_PUBLIC_SENTRY_DSN`, `WEB_PROXY_SECRET` (same value as in
   Render), and the build-only `SENTRY_AUTH_TOKEN`,
   `SENTRY_ORG` and `SENTRY_PROJECT`.
   `NEXT_PUBLIC_VERCEL_ENV` is set by Vercel itself; never add it. Leave `MAINTENANCE_MODE` unset.
3. API settings that must match (Render): `BETTER_AUTH_URL` and `CORS_ORIGINS` name this site's address
   (Sign-in through the website's domain).
4. Turnstile: the widget's hostname list has the site's address; the Render secret is from the same widget.
5. Sentry: the project exists and the preview checks passed (Error reporting).
6. Deploy `main`, then open `/status`: "API: ok" and "Database: up". Sign in once as staff, send one quote request, then close that lead.
7. Know the way back: Rollback (instant), and Maintenance mode for a longer fix.

## One-time setup

1. Sign in at vercel.com with GitHub → **Add New → Project** → import
   `turaco-ventures`. Vercel detects Next.js; keep the default build settings.
2. **Environment variables** (Project → Settings → Environment Variables):

   | Variable                      | Production value                          | Notes                                         |
   | ----------------------------- | ----------------------------------------- | --------------------------------------------- |
   | `NEXT_PUBLIC_API_URL`         | `https://<api-service>.onrender.com`      | API **origin only**, no `/api/v1`             |
   | `NEXT_PUBLIC_SITE_URL`        | `https://<project>.vercel.app`            | change when the domain is added               |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | real site key from the Turnstile widget | public; see "Cloudflare Turnstile" below      |
   | `WEB_PROXY_SECRET`            | the same value as in Render               | server only; see "Visitor address" below      |

   `NEXT_PUBLIC_SITE_URL` must be the real public address: the canonical links,
   `sitemap.xml`, `robots.txt` and the WhatsApp and Facebook sharing images are
   built from it (spec M1-07). Only a Production build (`VERCEL_ENV=production`)
   lets search engines in; previews answer `robots.txt` with `Disallow: /`.

   There are no auth variables on Vercel: Better Auth and its secret run in
   the API (spec M2-00). `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and
   `DATABASE_URL` were removed from the web; delete them from Vercel if they
   were ever set.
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

## Sign-in through the website's domain (M2)

Better Auth runs in the API (decision 23). The browser never calls Render for
sign-in or logged-in data; `next.config.ts` rewrites two paths to
`NEXT_PUBLIC_API_URL` (spec M2-00):

| On the website  | Goes to                               |
| --------------- | ------------------------------------- |
| `/api/auth/*`   | `<NEXT_PUBLIC_API_URL>/api/auth/*`    |
| `/api/v1/*`     | `<NEXT_PUBLIC_API_URL>/api/v1/*`      |

A direct call from `vercel.app` to `onrender.com` is cross-site, and the
`SameSite=Lax` session cookie would not go with it. Through the rewrite the API's
`Set-Cookie` lands on the website's own domain. Server code reads the signed-in
user with `getCurrentUser()` (`GET /me`, server to server, cookie forwarded).
`src/proxy.ts` sends a visit to `/admin` or `/account` without a session cookie to
`/login?next=<path>`.

API settings that must match (Render, owner decision November 15th, 2026):

| API variable      | Production                           | Local                   |
| ----------------- | ------------------------------------ | ----------------------- |
| `BETTER_AUTH_URL` | `https://turacoventures.vercel.app`  | `http://localhost:3000` |
| `CORS_ORIGINS`    | includes `https://turacoventures.vercel.app` | includes `http://localhost:3000` |

The Google and Facebook redirect URIs follow `BETTER_AUTH_URL`:
`https://turacoventures.vercel.app/api/auth/callback/google` and
`.../callback/facebook`. Email verification and password reset links open on
the website's domain too. Steps: API repo `docs/reference/oauth-setup.md` and
`docs/reference/auth-email-setup.md`. Account emails (verification, password
reset, staff invite) go out from one Gmail account through the Gmail API
(decision 31): API repo `docs/reference/gmail-api-email-setup.md`.

Vercel previews (owner decision November 15th, 2026, option A): previews are for
looking at screens. Email and password sign-in works on a preview only if that
preview's URL is added to the API's `CORS_ORIGINS` by hand; Google, Facebook and
email links always return to the production site. Test sign-in on `localhost`
and in production.

## Visitor address for the API (spec M7-11)

The browser reaches the API through this site's `/api/auth` and `/api/v1` rewrites, so the API alone would see
Render's own address for everyone. `src/proxy.ts` adds the visitor's address (`x-turaco-client-ip`) and the shared
`WEB_PROXY_SECRET` (`x-turaco-proxy-secret`) to those calls; the API believes the address only with the right secret
(API spec `M2-12-client-ip-behind-proxies`).

- `WEB_PROXY_SECRET`: a random value of 32 characters or more, the **same** in Vercel (Production, and Preview if
  previews use the same API) and in Render. Make one with
  `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Never prefix it `NEXT_PUBLIC_`.
- A Vercel Production build stops without it (or with a shorter one); local runs, CI and previews start and send no
  address. If a deploy stops with the message, copy the value from Render into Vercel and redeploy.
- Changing it: set the new value in both places, then redeploy the API and the website.
- Live check after a release: sign in, then the newest session holds your public address and `/admin/visitors` shows
  your city.

## Error reporting (Sentry, M7)

The website sends crashes and API 5xx errors to Sentry (spec M7-03), on the free plan. Without
`NEXT_PUBLIC_SENTRY_DSN` nothing is sent, so local runs, tests and CI need nothing. Setup, Vercel variables and the
preview checks: `docs/specs/M7-03-error-tracking-and-analytics-sentry-setup.md`.

## Maintenance mode (M7)

`MAINTENANCE_MODE=on` (Production only, then a redeploy) shows "We are making a few improvements" on every page,
staff included, with `503` and a one-hour `Retry-After`. Anything else, or no value, means off. Steps to switch it on
and off, and how to check the site on a preview meanwhile: `docs/specs/M7-04-error-pages-maintenance-guide.md`.

## What the browser may load (M9-08)

Every page carries a Content Security Policy: the list of what the browser may load. A service that is not listed is
blocked, and the browser's console says "violates the following Content Security Policy directive". The list is in
`src/lib/content-security-policy.ts`; `src/proxy.ts` sends it.

To add a new outside service (for example a chat or a payment page):

1. Open the service's own guide and search for "CSP". It names the addresses it needs.
2. Add each address to the right line: `script-src` (its script), `frame-src` (its window), `connect-src` (calls and
   uploads), `media-src` (videos). Photos from any https address are allowed already.
3. Add it to the test beside the file, and to the table in `docs/specs/M9-08-block-injected-scripts.spec.md`.
4. Try it on a preview: one public page and one admin page.

Two rules for new pages:

- A new page that holds private data goes into `STRICT_PAGE` in that file, and must be built per request (not cached).
- A link from a public page to a strict page uses `FreshLink`, not `<Link>`. A test fails otherwise.

## Page size check (M7-02)

After `npm run build`, `npm run check:bundles` lists every page's JavaScript (before compression) and fails when a
public page goes over its limit or stops being served from cache (spec M7-02 AC-4, AC-5). CI runs it after the build.
`/admin`, `/account` and the sign-in pages are listed but not limited. When it fails, `npx next analyze` shows which
package grew the page; a form that opens in a dialog should load when the dialog opens (`useLazyComponent`).
Keep zod and the Sentry SDK out of the first load (spec M7-12): form rules live in their own `*-form.ts` or
`rules.ts` modules, browser code reads public settings from `src/lib/constants.ts` (not `src/env.js`), and Sentry loads
after the page shows. `src/app/browser-bundle.test.ts` guards the modules every page loads.
Resized photos are kept 31 days, as WebP only, to stay within Vercel's free image limit.

## Custom domain (later)

Vercel project → **Settings → Domains** → add `www.<your-domain>` and follow the
DNS steps. Sign-in needs no API subdomain: it goes through the website's own
domain (above). Then update `NEXT_PUBLIC_SITE_URL`, the API's `BETTER_AUTH_URL`
and `CORS_ORIGINS`, the Google and Facebook redirect URIs, and the Turnstile
widget's hostname list.

## Rollback

Vercel → **Deployments** → pick an earlier production deployment → **Promote to
Production** (instant, no rebuild).

## Known limits

- Sign-in through a rewrite means the API sees requests from Vercel's servers.
  Its rate limits must read the visitor's address from `x-forwarded-for`, or
  every visitor counts as one (spec M2-00 Q5; checked in AC-10).
- The first sign-in after the Render API has slept waits for it to wake up.
- The free API on Render sleeps after 15 minutes idle; its uptime ping keeps it
  awake. Public pages should be pre-rendered so visitors do not wait on the API.

## Upgrading when the business earns

Move the Vercel project to a paid plan (team → Settings → Billing) at the same
time as the API's Render plan. No code or config changes are needed.
