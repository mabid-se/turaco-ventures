# M9-08 Block injected scripts

Status: implemented
Approved: January 1st, 2027 (owner, in chat)
Repo: web
Related spec: none (no API change)
Drafted: January 1st, 2027, from `docs/milestones/M9-owner-requests.md` (M9-08)

## Goal

If someone manages to slip a harmful script into our website, the visitor's browser refuses to run it.
Our own code prints nothing in the live site's console.

## Non-goals

- Switching off the browser console, or stopping what a person types there: no website can do this. The API already
  limits every signed-in person to what their role allows.
- Changing how descriptions from the text editor are cleaned: the API keeps doing that.
- Rules for styles (colors, sizes): only scripts, connections, photos, videos, frames and forms are covered.

## The rule

The website sends each page with a "Content Security Policy": a list, read by the browser, of what the page may load.

| Pages | Level | What the browser refuses |
| --- | --- | --- |
| Admin, My account, sign-in pages, shared quotations | Strict | Every script that is not ours, also one written into the page itself |
| Other public pages (home, trips, contact and so on) | Normal | Script files from other websites |

Both levels allow only these outside services:

| Service | Used for |
| --- | --- |
| Cloudflare Turnstile | The security check on the public forms |
| Our Cloudflare storage | Showing and uploading photos, videos and receipts |
| OpenStreetMap | The map in the admin forms |
| Google and other https sites | Profile photos (pictures only) |

## Acceptance criteria

- AC-1 Given any page of the live website, when it opens, then it carries the rule at the level in the table above.
- AC-2 Given any page, when a script file from a website not listed above is added to it, then the browser does not run it.
- AC-3 Given a strict page, when a script is written into the page itself (for example inside a description), then it does
  not run.
- AC-4 Given a visitor goes from a public page to a strict page by a link or button, then the strict level applies there too.
- AC-5 Given another website tries to show one of our pages inside its own page, then the browser refuses.
- AC-6 Given the services listed above, then each works as today: quote and contact forms, photo, video and receipt uploads,
  the map, profile photos, PDF and CSV downloads, and error reports.
- AC-7 Given light or dark mode, then a page opens in the right mode without a flash, as today.
- AC-8 Given a public page, then it is still served from cache and `npm run check:bundles` passes.
- AC-9 Given the live website, when a visitor uses any page or a form fails to send, then our own code prints nothing in the
  browser console. The form still shows its message.
- AC-10 Given a developer's computer (`npm run dev`), then the website works as before.

## Affected modules

- `src/proxy.ts` and `next.config.ts`: send the rule. A new file in `src/lib` holds the list of services.
- `src/app/layout.tsx`: the light and dark mode script. Links from public to strict pages (AC-4).
- `src/hooks/use-contact-form.ts` and `use-quote-request.ts`: their two console messages go (AC-9).
- `eslint.config.mjs`: a check that stops new console messages in browser code.
- `docs/reference/deployment.md`: how to add a new outside service. `docs/reference/full-test-flow.md` (both repos): one step.

## API contract

Not applicable: no endpoint is added or changed.

## Data and transaction behavior

Not applicable: no data is read or saved differently. Page refresh times stay as they are.

## Authorization behavior

Roles and sign-in do not change. The rule is an extra lock in the browser; the API stays the real gatekeeper.

## Error behavior

- A blocked script fails silently: the page keeps working and the visitor sees no message.
- If Turnstile cannot load, the form shows its existing message with the WhatsApp link.

## Observability behavior

- The browser itself still prints a line when it blocks something or a request fails. No website can hide those lines.
- Messages on the server (Vercel logs) stay, because we need them to find problems.
- Blocked scripts are not reported to us (Q2).

## Assumptions

- No other website needs to show our pages inside its own (AC-5).
- The Vercel toolbar on preview sites may stop showing. The live site does not have it.
- Opening a strict page from a public page may take slightly longer, because the browser loads it fresh (AC-4).
- Technical findings are in `M9-08-block-injected-scripts-notes.md`.

## Decisions

Owner, January 1st, 2027 (the questions are in the notes file):

- Q1 A: the other public pages get the normal level, so they stay fast and served from cache.
- Q2 A: the rule blocks from the first day, after every service in AC-6 is tested on the preview site. No reports.
- Q3 A: no warning text in the console.

## Test evidence

January 1st, 2027. 433 test files, 3,377 tests; lint, typecheck, format check, build and `npm run check:bundles` clean. The new
tests failed first (no rule sent, links stayed inside the app, console messages printed).

- **Browser, production build and real local API:** on 14 addresses a script file from another website never ran; a script
  written into the page ran on no strict page. Public pages came from cache. Another website could not frame `/` or
  `/login`. Light, dark and system mode were right at the first paint. Turnstile loaded; a wrong sign-in showed its message.
- **Browser, signed in, with a stand-in API (no test account on this computer):** dashboard, `/403`, My account, profile and both
  404 pages worked. A script inside a destination's description did not run. Map, text editor and photo upload worked, also
  with `npm run dev`. The storage address was a stand-in too.
- **Left for the preview site (owner):** real uploads and receipts, PDF and CSV downloads, and an error report in Sentry.

Found while building:

- `/403` is strict too: it shows the admin menu, and from a normal page its links would carry the normal level into admin.
- `/account` got its own "page not found" page: the shared one is built once, so its menu would not work at the strict level.
- zod tests whether it may build code from text, and the browser prints the refusal. It is switched off (AC-9).
- Links to strict pages are `FreshLink`. A plain `<a>` made every page's JavaScript 40 KB bigger.

Plan:

| AC | Level | File | Test |
| --- | --- | --- | --- |
| AC-1, AC-5, AC-10 | unit | `src/proxy.test.ts`, `next.config.test.ts` | level for each kind of page, no framing, developer mode |
| AC-2, AC-6 | unit | the service list's test | only the listed services are allowed |
| AC-4 | component | header, footer and account link tests | links to strict pages load them fresh |
| AC-9 | unit | the two form hooks' tests, ESLint test | nothing printed when sending fails |
| AC-2 to AC-7 | browser | production build, 375 and 1280 px | added scripts refused, every service tried |
| AC-8 | build | `npm run check:bundles` | public pages cached and within the limit |
