# M7-02 Performance pass

Status: approved
Approved: December 12th, 2026 (owner, in chat: "1 a, 2 a, 3 a, 4 a, - approved").
Repo: web
Related spec: none (no API change); web `M1-07` (Lighthouse rule), `M4-07` (quote dialog), `M7-03` (error reports)
Drafted: December 12th, 2026; answered the same day: Q1 A, Q2 A, Q3 A, Q4 A. Numbers: `M7-02-performance-pass-notes.md`.

## Goal

Public pages open fast on a mid-range phone on a weak mobile network: smaller JavaScript, right-sized photos
and pages served from cache, with a build check so they stay that way.

## Non-goals

- Admin and account pages: measured only, not slimmed (staff use them on good connections).
- New motion or visual changes (M8). Changing the API, its photo storage or upload sizes.
- A paid Vercel plan, a CDN change or a new package.

## Acceptance criteria

- AC-1 Given the pass starts, then Lighthouse mobile scores and Core Web Vitals for `/`, `/trips`, one trip,
  one destination and `/request-quote` (Vercel preview), and each page's JavaScript size, are recorded in the notes.
- AC-2 Given the pass ends, when Lighthouse mobile runs on the same preview pages, then `/` and the trip page score
  performance 90+ and the other three 80+ (Q4 A).
- AC-3 Given AC-2, then on `/` and the trip page the largest photo shows within 2.5 s (LCP), the layout shifts
  less than 0.1 (CLS) and the main thread is blocked under 200 ms (TBT).
- AC-4 Given a production build, then every public page loads at most 1,150 KB of JavaScript before
  compression (Q1 A, raised, then lowered by M7-12); `/admin` and `/account` pages are listed but not limited.
- AC-5 Given AC-4, when a change pushes a public page over budget or makes it render per request instead of
  from cache, then the CI build check fails and names the page and its size.
- AC-6 Given any public page, then its code holds no admin-only library (the map, the text editor, the lead board
  drag-and-drop); the quick quote form's code loads only when the visitor opens the dialog.
- AC-7 Given a visitor opens "Request a quote" on a slow network, then the dialog opens at once with a loading
  state, and the form appears when ready; if it cannot load, "We could not open the form", "Try again" and WhatsApp.
- AC-8 Given a phone at 375 px, then each photo is fetched at a width close to its shown size; only the first large
  photo of a page loads at once with high priority, the others load when scrolled near.
- AC-9 Given the site's own photos in `public/images`, then none is over 500 KB or wider than 2560 px, and photos
  no page or mockup uses are removed.
- AC-10 Given a resized photo was served once, then the next visitor gets the stored copy for 31 days (Q2 A),
  as WebP (Q3 A), without a new resize.

## Affected modules

- The quote, booking and review dialogs load their form on open (AC-6, AC-7): `src/hooks/use-lazy-component.ts`,
  shared `FormLoadStatus`; the quote dialog's opening helpers move to `src/lib/quick-quote-opening.ts`.
- Root layout: only the query provider (`src/trpc/query-provider.tsx`); no screen calls tRPC from the browser yet.
- `next.config.ts`: image cache and formats (AC-10), Sentry without tracing and debug code. `public/images/web/` (AC-9).
- New build check under `scripts/` with its test, an npm script, and one CI step after `npm run build` (AC-4, AC-5).
- Photos whose `sizes` or loading order is wrong (AC-8), found by the AC-1 run.
- `docs/reference/deployment.md` (how to read the check), `docs/specs/M7-02-performance-pass-notes.md` (numbers).

## API contract

Not applicable: no endpoint is added or changed; pages keep the public calls they make today.

## Data and transaction behavior

- Page refresh times stay as built: home, trips and destinations every 60 s; hotels, transport, quote page 300 s.
- `/q/[token]`, `/account`, `/admin` and `/maintenance` stay per request (signed-in or private data).
- The quote form keeps its fields, double-submit protection and answers; only when its code loads changes.

## Authorization behavior

Not applicable: no route, menu or button changes who can see it.

## Error behavior

- AC-7 covers a form that fails to load. A failed photo keeps today's neutral block.
- The build check's failure (AC-5) is a CI error for developers, never seen by visitors.

## Observability behavior

- A failed form load (AC-7) reports once, as M7-03 AC-2. No new events, no personal data.
- No console errors on the five AC-1 pages.

## Decisions (owner, December 12th, 2026)

- Q1 A: at most 1,000 KB of JavaScript (before compression) per public page; the CI check fails above it.
  Raised to 1,250 KB (owner, December 13th, 2026, in chat: "raise to limit 1250 kb") because the build measured
  1,060 to 1,235 KB; `M7-12-smaller-public-bundles` cuts size and lowers it again.
- Q2 A: a resized photo is kept 31 days. Safe because every upload gets a new random address (API `uploads.service`).
- Q3 A: WebP only, as today, so each photo is resized once.
- Q4 A: 80+ on `/trips`, the destination page and `/request-quote`; 90+ stays for `/` and a trip page.
  M8-07 may raise it.

## Assumptions

- Lighthouse runs in Chrome DevTools or PageSpeed Insights on the preview, mobile preset; no new package.
- Sizes come from Next's own build report and `next analyze`; photos are shrunk once with `sharp`, which Next
  already installs.

## Test evidence

Plan:

| AC | Level | File | Test |
|---|---|---|---|
| AC-1, AC-2, AC-3 | Manual | notes file, Vercel preview | Lighthouse mobile before and after |
| AC-4, AC-5 | Unit | `scripts/check-bundles.test.ts` | over budget fails; per-request public page fails; admin ignored |
| AC-5 | CI | `.github/workflows/ci.yml` | build check runs after the build |
| AC-6 | Manual | `next analyze` | public routes hold no map, editor or board code |
| AC-7 | Hook, component | `use-lazy-component.test.ts`, `shared/FormLoadStatus.test.tsx`, the 3 dialogs' tests | loads on open; fails, retries, reports once; loading and error views |
| AC-8 | Manual | Playwright 375 px, network list | photo widths and loading order |
| AC-9 | Unit | `src/app/public-images.test.ts` | every photo at most 500 KB and 2560 px |
| AC-10 | Unit | `next.config.test.ts` | image cache time and formats |

Red (December 12th, 2026): the build check failed every public page (1,342 to 1,393 KB); `use-lazy-component`,
`FormLoadStatus` and `next.config` tests failed (missing module, no cache time); the photo test listed 4 photos.

Green: 376 files, 2,600 tests; lint, typecheck, format check and `npm run build` clean. Build check now: text pages
1,066 KB, lists and details 1,090 to 1,113 KB, `/contact` 1,166 KB, `/request-quote` 1,235 KB: still over 1,000
(see Open after the build). On `next start` at 375 px: photos fetched at 640 px or less, only the hero eager; on
`/privacy` the quote form's 168 KB loads on click. Lighthouse on a preview (AC-1 to AC-3) is the owner's.

## Implementation notes

- The quick quote form was in every public page: loading it on open saved 163 KB per page; the booking and review
  forms the same on hotel, transport, destination and trip pages (about 140 KB more there).
- Sentry's `bundleSizeOptimizations` (no tracing or debug code; M7-03 sends errors only) and the unused tRPC
  browser client saved 113 KB more per page.
- The 10 photos no page uses stay: content in the API may link to them (M1-01 Decision 2). Owner to confirm.

## Open after the build

- The 1,000 KB limit (Q1 A) was not reached: Next itself is about 600 KB, zod about 100 KB on every page, and on
  `/contact` and `/request-quote` the form is the page. Settled December 13th, 2026: limit 1,250 KB (Q1).
