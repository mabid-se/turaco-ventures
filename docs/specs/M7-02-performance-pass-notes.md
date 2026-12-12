# M7-02 Performance pass: notes

Research trail and numbers for `M7-02-performance-pass.spec.md`.

## What exists today (December 12th, 2026, from the last local production build)

- Public pages are cached as built: `/`, `/trips`, `/destinations` every 60 s; `/hotels`, `/transport`,
  `/request-quote`, `sitemap.xml` every 300 s; `/about`, `/contact`, `/privacy`, `/terms` static.
  `/q/[token]` and `/maintenance` are per request on purpose.
- The public layout reads no cookie or header, so it does not turn pages per request. The sign-in state in the
  header loads in the browser.
- First-load JavaScript before compression (`.next/diagnostics/route-bundle-stats.json`):

| Pages | KB |
|---|---|
| `/privacy`, `/terms`, `/about`, `/_not-found` | about 1,342 |
| `/request-quote`, `/contact`, `/destinations`, `/trips` | 1,343 to 1,361 |
| `/`, `/trips/[slug]`, `/hotels`, `/transport`, `/destinations/[slug]` | 1,372 to 1,393 |
| `/login` and the other sign-in pages | 1,415 to 1,430 |
| `/admin` pages | 1,488 to 1,728 |

- Even a text page carries about 1,340 KB, so most of it is the shared frame. Likely large parts: the quick
  quote dialog (form, validation, Turnstile, date picker) mounted in the public layout for every page, the
  Sentry browser SDK, TanStack Query, tRPC and the Better Auth client. `next analyze` confirms in the build step.
- The map (`leaflet`) and the text editor (`@mdxeditor/editor`) already load on demand in `/admin`.
- Photos: 40 files in `public/images/web`, 8.7 MB in all. The largest are `hero-hunza-2830.jpg` (1,020 KB),
  `slide-naran.jpg` (741 KB), `slide-valley.jpg` (717 KB), `trip-paye-lake.jpg` (535 KB).
- Every photo already goes through `next/image` with a `sizes` value; heroes use `fetchPriority="high"`.
- Next 16: `images.minimumCacheTTL` defaults to 4 hours; `next analyze` is the Turbopack bundle analyzer.

## Owner's answers (December 12th, 2026)

Asked with the draft; answered in chat "1 a, 2 a, 3 a, 4 a, - approved".

- Q1 A, 1,000 KB per public page: today about 1,340 KB even on `/privacy`; 700 KB (C) might need work outside
  the slice; recording only (B) would let it grow back.
- Q2 A, 31 days: the API names every upload `<purpose>/<year>/<random id>.<ext>` (`turaco-ventures-api`
  `src/uploads/uploads.service.ts`), so a replaced photo has a new address and never shows stale.
- Q3 A, WebP only: AVIF would resize each photo twice and use Vercel's free image limit twice as fast.
- Q4 A, 80+ on `/trips`, one destination and `/request-quote`; 90+ on `/` and one trip (M1-07). M8-07 may raise it.

## Lighthouse (AC-1), to fill in at the start of the build

| Page | Performance | LCP | CLS | TBT |
|---|---|---|---|---|
| `/` | | | | |
| `/trips` | | | | |
| one trip | | | | |
| one destination | | | | |
| `/request-quote` | | | | |
