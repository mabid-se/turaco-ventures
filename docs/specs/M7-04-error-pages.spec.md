# M7-04 Error pages

Status: approved
Approved: December 12th, 2026 (owner, in chat: "Approved"). Notes: `M7-04-error-pages-notes.md`.
Repo: web
Related spec: none (no API change); web `M7-03` (error reports), `M2-03` and `M2-08` (the 403 page)
Drafted: December 12th, 2026, together with `M7-05-maestro-critical-flows`. Owner's answers the same day: Q1 A, Q2 A.
Owner guide: `M7-04-error-pages-maintenance-guide.md` (switching maintenance on and off in Vercel).

## Goal

A visitor who opens a wrong link, hits a broken page or arrives during planned work sees a friendly Turaco page
with a way forward (home, trips, WhatsApp), never the bare Next.js page.

## Non-goals

- The 403 page: built in M2-03 and M2-08, it stays as it is.
- The page-level messages already built (unknown trip, destination, quote link): they stay.
- An automatic maintenance switch from the API's health check, or a countdown or "back at" time.
- New error reporting: the pages report as M7-03 AC-2 already does.

## Acceptance criteria

- AC-1 Given a visitor opens an unknown address such as `/trps`, then the page answers 404 with the site header
  and footer, the title "We could not find this page", and the links Home, "See our trips" and WhatsApp.
- AC-2 Given AC-1, then the tab title is "Page not found | Turaco Ventures" and the page is not indexed.
- AC-3 Given a signed-in staff member opens an unknown `/admin` address such as `/admin/hotel`, then the 404 shows
  inside the admin shell with "Back to dashboard"; the sidebar still works.
- AC-4 Given a page fails while loading (any route without its own error page), then the page shows
  "Something went wrong on our side", "Try again" (loads the page again), Home and WhatsApp.
- AC-5 Given the site's main layout itself fails, then a plain page with the AC-4 text and "Try again" shows,
  without the header and footer, in the brand colors and font.
- AC-6 Given `MAINTENANCE_MODE=on` is set in Vercel and redeployed (Q1 A), when anyone opens any page of the site, then they see
  "We are making a few improvements", the expected wording "Please check back soon", and the WhatsApp and phone links.
- AC-7 Given AC-6, then the page answers 503 with a `Retry-After` of one hour and is not indexed, so Google keeps
  the site's pages listed.
- AC-8 Given `MAINTENANCE_MODE` is `off` or not set (the default; local, tests and CI), then every page behaves as today.
- AC-9 Given every page above, at 375 and 1280 px in light and dark, then it matches the approved mockup
  (Mockup step) and passes the accessibility checks (one `h1`, focus visible, links named).
- AC-10 Given the CI smoke run, when the Maestro flow opens `/trps`, then it sees AC-1's title and goes Home.

## Affected modules

- New: root `not-found` and `global-error` pages; an `/admin` not-found page; the maintenance page.
- Changed: `src/app/error.tsx` (AC-4), `src/proxy.ts` (AC-6, AC-7), `src/env.js` and `.env.example` (the switch).
- Reused: `(public)/_components/MessageBand`, the admin shell, contact links from `src/lib/constants.ts`.
- Mockup `docs/design/mockups/m7-01-error-pages.html` (new); `docs/design/DESIGN.md` lists it.
- `docs/reference/deployment.md` points to the owner guide. Maestro: `.maestro/13_errors/`.

## API contract

Not applicable: no endpoint is called. The pages work when the API is down.

## Data and transaction behavior

Not applicable: no data is read, cached or saved. "Try again" only renders the page again.

## Authorization behavior

- AC-1, AC-4 to AC-6: everyone, signed in or not. AC-3: only inside `/admin`, where the layout already checks the role.
- During maintenance nobody gets past the page, staff included (Q2 A).

## Error behavior

- The pages are the error behavior. They need no API call, so they show even when the API is down.
- A failure inside a 404 or maintenance page falls back to AC-5.

## Observability behavior

- AC-4 and AC-5 report the error once, as M7-03 AC-2. A 404 and the maintenance page report nothing.
- No console errors on any of these pages.

## Mockup step

1. Before any code: `m7-01-error-pages.html` with four states (public 404, admin 404, something went wrong,
   maintenance) at 375 and 1280 px, light and dark, with skill `html-mockup`.
2. The owner approves it; then the TDD build starts. The final wording of the titles and lines is the mockup's.

## Assumptions

- AC-4 replaces "We could not reach the server" in `src/app/error.tsx`; the M2-03 test for it changes with it.

Mockup `m7-01-error-pages.html` drafted and approved December 12th, 2026 (owner: "mockup approved"). Checked at 375 and
1280 px, light and dark: no sideways scroll, no console errors; Tailwind rule tests pass on it.

## Decisions (owner, December 12th, 2026)

- Q1 A: a Vercel setting `MAINTENANCE_MODE=on` plus a redeploy (about two minutes); no new package.
  The steps are in the owner guide.
- Q2 A: everyone sees the page, staff included. Previews stay open, so the owner checks there.

## Test evidence

Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1, AC-2 | Component | `src/app/not-found.test.tsx` | shows title, links; metadata noindex |
| AC-3 | Component | `src/app/admin/not-found.test.tsx` | admin 404 with "Back to dashboard" |
| AC-4 | Component | `src/app/error.test.tsx` | shows text; Try again re-renders; reports once |
| AC-5 | Component | `src/app/global-error.test.tsx` | plain page with Try again; reports once |
| AC-6, AC-7, AC-8 | Unit | `src/proxy.test.ts` | on: 503, Retry-After, maintenance page; off: unchanged |
| AC-6 | Component | maintenance page test | shows text, WhatsApp and phone |
| AC-9 | Manual | skill `visual-check`, `accessibility-audit` | 375 and 1280 px, light and dark |
| AC-10 | E2E | `.maestro/13_errors/er01_not_found_smoke.yaml` | `/trps` shows 404 and goes Home |
