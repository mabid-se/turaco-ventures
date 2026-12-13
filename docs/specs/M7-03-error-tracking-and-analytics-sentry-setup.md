# M7-03 Sentry setup guide (free plan)

For the owner, once, after the M7-03 pull request is merged. Spec: `M7-03-error-tracking-and-analytics.spec.md`.
Until these steps are done the website sends no error reports and works as before (spec AC-1).

## Cost

- Sentry's free **Developer** plan is enough at launch: one user (the owner), error monitoring, email alerts and a
  monthly error quota. Check sentry.io/pricing for today's numbers. No card is needed.
- The website sends only error reports: no session replay, performance tracing or session counting, so the quota is
  used by real errors only.
- When the month's quota is used up, Sentry drops further reports until the next month. The website is not affected.
- The API (its M7-04) joins the same organization as a second project. The quota is shared by the whole organization.

## Steps

1. **Account.** Sign up at sentry.io and choose the free **Developer** plan.
2. **Project.** Create a project, platform **Next.js**, name `turaco-web`. Skip the setup wizard: the code is already
   in the repo. Copy the **DSN** (a URL like `https://abc123@o123.ingest.sentry.io/456`).
3. **No IP addresses.** Project → Settings → Security & Privacy → turn on **Prevent Storing of IP Addresses**. The
   privacy page promises that reports hold no personal data.
4. **Token for source maps.** Organization Settings → Auth Tokens → Create New Token. Copy it; it is a secret.
5. **Vercel variables.** Vercel project → Settings → Environment Variables, ticked for Production and Preview:

   | Variable                 | Value                                       | Secret                      |
   | ------------------------ | ------------------------------------------- | --------------------------- |
   | `NEXT_PUBLIC_SENTRY_DSN` | the DSN from step 2                         | no, public by design        |
   | `SENTRY_AUTH_TOKEN`      | the token from step 4                       | yes, never in `NEXT_PUBLIC` |
   | `SENTRY_ORG`             | the organization slug (in the Sentry URL)   | no                          |
   | `SENTRY_PROJECT`         | the project slug, `turaco-web`              | no                          |

   Keep **Automatically expose System Environment Variables** on (Vercel's default). It gives the build
   `NEXT_PUBLIC_VERCEL_ENV`, which tags each report `production` or `preview`.

6. **Redeploy.** Deployments → … → Redeploy. These values are read at build time.
7. **Local `.env`.** Leave `NEXT_PUBLIC_SENTRY_DSN` empty, so local runs send nothing.

## Check on a preview (spec AC-7 and AC-8)

| Check                    | How                                                                 | Expected                                        |
| ------------------------ | ------------------------------------------------------------------- | ----------------------------------------------- |
| Reports pass ad blockers | turn an ad blocker on, cause an error, watch the network tab        | the report goes to the site's own address, 200  |
| Readable stack traces    | open the issue in Sentry                                            | file names like `src/app/...`, not minified code |
| No public source maps    | open any `/_next/static/chunks/<file>.js.map` URL                   | 404                                             |
| No personal data         | open the issue; look at URL, tags, breadcrumbs                      | no query string, no user, `/q/[token]` masked   |
| Environment tag          | the issue's `environment` tag                                       | `preview`                                       |

To cause an error safely: open a page whose API call fails on the preview (for example stop the API briefly), or ask
the agent for a temporary local run with the DSN set. No test page is added to the site.

## Daily use

- **Alerts.** Sentry emails the owner when a new kind of error appears. Nothing else to set up.
- **Find the API side.** An API failure carries the tag `request_id`; search the API's log for that id. Public pages
  get the tag only after the API's M7-04 (CORS `exposedHeaders`); admin and account pages have it already.
- **Tags on API errors.** `api_status` (for example `503`) and `api_route` (for example
  `GET /api/v1/admin/trips/{id}`) show which call failed.
- **Turn it off.** Remove `NEXT_PUBLIC_SENTRY_DSN` in Vercel and redeploy.
