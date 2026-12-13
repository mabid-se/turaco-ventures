# M7-03 Error tracking and analytics: notes

Research trail for `M7-03-error-tracking-and-analytics.spec.md` (December 12th, 2026). Not part of the spec.

## What exists today

- `src/app/error.tsx` logs nothing ("the server already logged the status"); route boundaries exist for
  destinations, trips and `/q/[token]`. There is no `global-error.tsx` (a root layout crash); M7-04 owns the 500 page.
- M0-03 named the `QueryCache` / `MutationCache` `onError` in `src/trpc/query-client.ts` as the one place to
  report query and mutation errors. It has no handler yet.
- `ApiError` (`src/lib/api/errors.ts`) keeps kind, status, message and field errors; never the raw body.
- Analytics was deferred to this slice by M1-01 to M3-09; the only named event is `quote_request_sent` (M1-06 Q4,
  M4-07). The privacy page still says "no analytics or advertising trackers", and the M7-08 draft text in
  `docs/reference/privacy-policy-drafts.md` says "We use no outside analytics or advertising trackers".

## Request id

- The API sets `x-request-id` on every response (its `request-id.middleware`).
- `sessionApiClient` calls `/api/v1` on the page's own origin (Next rewrite), so the browser can read the header now.
- `apiClient` calls `NEXT_PUBLIC_API_URL` directly. In the browser that is cross-origin, so the header is hidden
  until the API adds `exposedHeaders: ["x-request-id"]` (API milestone M7, slice `M7-04-monitoring-and-error-tracking`).
  On the server the header is always readable.

## Privacy points behind AC-6

- Query strings can hold personal data: staff search by phone (M2-15), reset-password `?token=`.
- `/q/<token>` is a secret share link (M4-04); the token must not reach Sentry.
- Sentry stores the sender's IP unless the project setting "Prevent Storing of IP Addresses" is on; the deployment
  guide will tell the owner to turn it on.

## Analytics options (Q2)

- Vercel Web Analytics: cookieless page views. Vercel's docs list custom events for paid plans only; confirm then.
- Plausible: paid cloud or self-hosted. Umami: free cloud tier or self-hosted. Both are another outside service.
- The visitor log (M7-08) already covers first page, referrer and campaign tags for ad traffic.
- Quote requests are stored by the API as website leads, so their count already exists without a browser event.

## To verify before the build

- Read `node_modules/next/dist/docs/` for `instrumentation.ts`, `instrumentation-client.ts` and `onRequestError`
  in this Next version, and the current `@sentry/nextjs` setup (tunnel route, source maps) through Context7.
