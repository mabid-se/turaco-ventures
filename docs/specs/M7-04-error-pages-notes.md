# M7-04 Error pages: notes

Drafted December 12th, 2026. Spec `docs/specs/M7-04-error-pages.spec.md`. Owner guide `M7-04-error-pages-maintenance-guide.md`.

## Where this comes from

- Milestone M7 lists "403, 404, 500, maintenance"; requirements section 10.3 batch 7 asks for 404 and error page mockups
  (the 403 page moved to batch 2 in M2-08 Q9, so it stays as built).
- Found while drafting: no root `not-found` page (Next.js shows its bare default), no `global-error` page, and no
  maintenance switch. The root `error.tsx` says "We could not reach the server", written for `GET /me` failing
  (M2-03); it is also what any other broken page shows, so AC-4 makes it general.
- Already built and kept: the trip, destination, quote-link and account-quote 404s and the trip, destination and
  quote-link error pages (M1-03, M1-04, M4-05, M5).

## Owner answers (December 12th, 2026)

- Q1 How is maintenance switched on? A: a Vercel setting `MAINTENANCE_MODE=on` and a redeploy (no new package);
  B: on by itself when the API health check fails; C: an instant switch with Vercel Edge Config (new package).
  Owner: "1 a (but also write the guide md for vercel steps)". The guide is `M7-04-error-pages-maintenance-guide.md`.
- Q2 Who sees the maintenance page? A: everyone, staff included; B: visitors only, `/login` and `/admin` stay open.
  Owner: "2 a". The guide explains checking the site on a Preview, where the setting is not ticked.
- Then "Approved" (December 12th, 2026).
- Mockup `m7-01-error-pages.html` approved December 12th, 2026 ("mockup approved").

## Build plan (December 12th, 2026, read before the TDD build)

- Next 16 renders unmatched URLs with the root `app/not-found.tsx`, inside the root layout only (no site header,
  no quote dialog). So: `(public)/[...missing]/page.tsx` calls `notFound()` (metadata "Page not found", noindex) and
  `(public)/not-found.tsx` renders inside the public layout (AC-1, AC-2); `admin/[...missing]/page.tsx` plus
  `admin/not-found.tsx` render inside the admin shell (AC-3). The `/api/auth` and `/api/v1` rewrites are the
  array form (afterFiles), so they still run before the catch-all.
- `MessageBand` gets an optional eyebrow ("Error 404"). AC-4 and AC-5 share one view; the fonts move from
  `layout.tsx` to `src/lib/fonts.ts` so `global-error.tsx` (own `<html>`, `globals.css`) uses them.
- AC-6, AC-7: `MAINTENANCE_MODE` (optional string) in `src/env.js`; `proxy.ts` matches every path except files and
  `_next`, rewrites to `/maintenance` with status 503 and `Retry-After: 3600`, then runs today's `/admin` and
  `/account` cookie check. Prove in `next start` that the rewrite keeps 503; if not, answer the page from the proxy.
  `/maintenance` calls `notFound()` when the mode is off (AC-8). Tests stub the env, then import the proxy again.
