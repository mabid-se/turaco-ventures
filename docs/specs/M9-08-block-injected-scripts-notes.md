# M9-08 Block injected scripts: notes (web)

Drafted January 1st, 2027. Request: `docs/milestones/M9-owner-requests.md`, M9-08.

## Checked on January 1st, 2027

- The live home page sends no Content Security Policy and no framing rule.
- Next.js guide: `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`. A per-request code (nonce) works
  only on pages built for each request. Cached pages need `'unsafe-inline'` for Next's own inline scripts.
- From the last local build: the public pages are cached; `/admin`, `/account`, `/q/[token]`, `/403`, `/maintenance` and all
  sign-in pages are built for each request, so they can be strict.
- Next's hash option (`experimental.sri`) is experimental and does not cover scripts created while a page is built. Not proposed.

## Places that need care

- **Moving inside the app:** the browser keeps the rule of the page it first loaded. A Next link from `/` to `/login` and on to
  `/admin` would keep the normal level, so the step from public to strict must be a full page load (AC-4).
- **Theme script:** `next-themes` writes an inline script in the root layout. Reading the nonce there would make every page
  render per request (AC-8), so allow that script by its hash, or find another way that keeps the cache.
- **Static fallbacks:** `_not-found` and `_global-error` are built once and have no nonce. Check both under `/admin`.
- **Uploads** go by `PUT` to the presigned address, whose host ends in `r2.cloudflarestorage.com`. Photos and videos show from the two
  `r2.dev` hosts in `src/lib/photos.ts`; receipts from the private bucket's signed address. Confirm the real hosts in the browser.
- **Local previews** of picked photos use `blob:` addresses, and so do downloads.
- **Turnstile** needs its script and its frame (`challenges.cloudflare.com`).
- **Sentry** reports go through our own site (`tunnel: true`), so its host is not needed in the browser.
- **Styles:** Radix, sonner and Leaflet set inline styles, so styles keep `'unsafe-inline'`.
- **Development** needs `'unsafe-eval'` (React) and the dev server's socket.
- **Browser console messages today:** `use-contact-form.ts:101` and `use-quote-request.ts:53`. The others run on the server.

## The questions as asked

Answered January 1st, 2027: "keep suggestions approved", so A for all three.

**Q1. How strict should the public pages be?** Example: a visitor opens a trip page on a weak phone connection.
- A (recommended): Normal. Pages stay fast, served from cache. A script written into the page itself is not blocked there.
- B: Strict everywhere. Every visit builds the page again: slower, more Vercel usage, and it undoes the M7-02 speed work.

**Q2. Block from the first day, or only watch first?** Example: we forgot a service, and the map stops showing for staff.
- A (recommended): Block at once, after testing every service in AC-6 on the preview site. No reports.
- B: Watch for one week, with reports in Sentry, then block. Safer, but visitors' browser add-ons cause many false reports.

**Q3. Show a warning in the console?** Example: a scammer tells a customer on the phone to paste a code there.
- A (recommended): No. The console stays empty, as the milestone says.
- B: Yes, one line: "Stop. Do not paste anything here." Facebook does this. It would be the only exception to AC-9.
