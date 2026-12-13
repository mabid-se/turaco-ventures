# M7-04 Maintenance mode guide (Vercel)

For the owner, after the M7-04 pull request is merged. Spec: `M7-04-error-pages.spec.md` (Q1 A, Q2 A).
Until you switch it on, the website behaves as today (spec AC-8).

## What it does

- Every page of the website, `/admin` and `/login` included, shows "We are making a few improvements" with the
  WhatsApp and phone links. Nobody, staff included, gets past it (Q2 A).
- Search engines get `503` ("back soon") with a one-hour `Retry-After`, so Google keeps the site listed.
  Keep maintenance under a day: after that Google may start dropping pages.
- It changes only the website. The API keeps running unless you stop it yourself.

## When to use it

- Before planned work that breaks the site for a while: a database move, a big API migration, a restore.
- Not for a small fix: deploying a new version needs no maintenance page.

## Switch it on

1. Vercel → the `turaco-web` project → **Settings** → **Environment Variables**.
2. **Add New**: name `MAINTENANCE_MODE`, value `on`, tick **Production** only. Save.
   (If it is already there with `off`, edit it to `on`.)
3. **Deployments** → the newest Production deployment → the **⋯** menu → **Redeploy** → **Redeploy**.
4. Wait until it says **Ready** (about two minutes).
5. Check: open the site in a private window. The home page, a trip page and `/admin` show the maintenance page.

## Switch it off

1. **Settings** → **Environment Variables** → `MAINTENANCE_MODE` → set it to `off` (or delete it). Save.
2. **Deployments** → the newest Production deployment → **⋯** → **Redeploy**, and wait for **Ready**.
3. Check: open the site in a private window. The home page loads as normal; sign in to `/admin` and open Leads.

## Checking your work while it is on

- Staff cannot reach `/admin` during maintenance (Q2 A). To check the site before you switch it off, open the
  newest **Preview** deployment: `MAINTENANCE_MODE` is ticked for Production only, so previews stay open.
- A preview uses the same API as its settings say; check `NEXT_PUBLIC_API_URL` for Preview if in doubt.

## Try it once before launch

1. Tick **Preview** as well for `MAINTENANCE_MODE=on`, redeploy any preview, and open it: you see the page.
2. Untick **Preview** again and redeploy it. Production was never touched.

## If something goes wrong

- The page does not appear: the value must be exactly `on` (lower case), and step 3 (Redeploy) is required;
  saving the variable alone changes nothing.
- The page does not go away: same two checks with `off`, then redeploy.
- Need it off at once: **Deployments** → a deployment from before you switched it on → **⋯** → **Promote**
  (instant rollback), then fix the variable at your own pace.
