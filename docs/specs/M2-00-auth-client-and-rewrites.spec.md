# M2-00 Auth client and rewrites

Status: implemented
Repo: web
Related spec: API M2-01 (Better Auth at `/api/auth/*`), API M2-05 (`GET /me`, `PATCH /me`); decision 23 (API decision 26)
Drafted: November 15th, 2026
Approved: November 15th, 2026 (owner; Q1 to Q6 answered, Q2 option A)
Implemented: November 16th, 2026. Carried (owner, November 16th, 2026): the production sign-in and the visitor's address check (AC-10, Q5) move to M2-01, where the login page replaces the PowerShell steps; the Google and Facebook redirect URIs move to M2-02.

## Goal

Make the API the only auth server: the browser talks to Better Auth and to logged-in `/api/v1/*` routes through the web's own domain (Next.js rewrites), so the API's session cookie is set on and sent to `turacoventures.vercel.app`; server code reads the signed-in user and role from `GET /me`; a Next.js proxy turns away requests to `/admin` and `/account` that carry no session cookie; and the web's own Better Auth server, Drizzle and SQLite are removed (decision 23).

## Non-goals

- No screens. Login, register, forgot and reset password, verify email and accept invite are M2-01; Google and Facebook buttons are M2-02.
- No role checks. The `/admin` and `/account` layouts, the 403 page and the role-aware sidebar are M2-03. The proxy here only checks that a session cookie exists.
- No global "401 sends the user to login" handler for client queries (M2-03, with the first logged-in screen).
- No client-side `useMe()` hook or `['me']` query yet; the first screen that needs the user in the browser adds it.
- No change to the public pages: their server loaders and browser calls (`apiClient` on `NEXT_PUBLIC_API_URL`) stay as they are.
- No API code change. The API's production `BETTER_AUTH_URL`, `render.yaml`, `auth-email-setup.md` and `oauth-setup.md` are updated in the API repo after this spec settles them (Open question Q1).
- Linking a quote request to a logged-in customer (milestone "Optional") is not part of this slice.

## Acceptance criteria

AC-1 Rewrites
Given `NEXT_PUBLIC_API_URL` is `https://turaco-api.onrender.com` (with or without a trailing slash)
When Next.js loads `next.config.ts`
Then `rewrites()` returns exactly two rules: `/api/auth/:path*` to `https://turaco-api.onrender.com/api/auth/:path*` and `/api/v1/:path*` to `https://turaco-api.onrender.com/api/v1/:path*`, and `/api/trpc/*` is not rewritten.

AC-2 Better Auth client on the web's origin
Given a page in the browser on the web origin and no session
When code calls `authClient.getSession()`
Then the request goes to `<web origin>/api/auth/get-session` (never to `NEXT_PUBLIC_API_URL`) and the result is `null`.

AC-3 Logged-in API client on the web's origin
Given a page in the browser on the web origin
When code calls `sessionApiClient.GET('/api/v1/me')`
Then the request goes to `<web origin>/api/v1/me` with same-origin credentials, so the browser sends the session cookie through the rewrite.

AC-4 Current user when signed in
Given an incoming request whose cookies hold a Better Auth session cookie (`better-auth.session_token` or `__Secure-better-auth.session_token`) and the API answers `GET /api/v1/me` with 200
When a server component calls `getCurrentUser()`
Then it calls `NEXT_PUBLIC_API_URL/api/v1/me` server to server, forwarding only the Better Auth cookies, and returns the `MeResponseDto` (id, name, email, role, isActive and the rest); two calls in one render make one request.

AC-5 Current user when signed out
Given an incoming request without a Better Auth session cookie
When `getCurrentUser()` runs
Then it returns `null` without calling the API.
And given a session cookie that the API rejects with 401 (expired, signed out elsewhere, or a deactivated account)
Then it also returns `null`.

AC-6 Current user when the API fails
Given a session cookie and an API answer of 403, 5xx, or no answer at all
When `getCurrentUser()` runs
Then it throws the `ApiError` (so the route's error page shows instead of a false "signed out" and a login redirect loop) and logs `[api] getMe failed (status <n>)` once, without the cookie, token, email or any other personal data.

AC-7 Proxy cookie check
Given a request to `/admin`, `/admin/leads?status=new`, `/account` or `/account/profile` without a Better Auth session cookie
When the proxy (`src/proxy.ts`) runs
Then it answers with a redirect to `/login?next=<the path and query, URL-encoded>`.
And given the same request with a session cookie under either name, it lets the request through unchanged.
And it does not run for public pages, `/login`, `/api/*`, `/_next/*` or static files.

AC-8 Local auth server, Drizzle and SQLite removed
Given the repository after this slice
When the checks run
Then `src/server/better-auth`, `src/server/db`, `src/app/api/auth/[...all]` and `drizzle.config.ts` are gone; `package.json` has no `db:*` scripts and no `drizzle-orm`, `drizzle-kit` or `@libsql/client` (Q3); `src/env.js` and `.env.example` no longer declare `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` or `DATABASE_URL`; the tRPC context carries only the request headers (no `db`, no `session`, no `protectedProcedure`); and lint, format check, typecheck, tests and `npm run build` pass, with no Better Auth "default secret" message in the build log.

AC-9 Documentation
Given the slice is done
When the owner reads the docs
Then `docs/reference/deployment.md` lists the web's variables without the three removed ones and explains the rewrites, the production `BETTER_AUTH_URL` decision (Q1) and the preview limits (Q2); AGENTS.md's stack line no longer mentions Drizzle/SQLite; and `docs/PROGRESS.md` lists the API follow-up (Render `BETTER_AUTH_URL`, `CORS_ORIGINS`, the Google and Facebook redirect URIs, the client IP check of Q5).

AC-10 End to end against the local API (manual)
Given the local API runs with `BETTER_AUTH_URL=http://localhost:3000` and `CORS_ORIGINS` holding `http://localhost:3000`, and `npm run dev` runs the web
When the owner (or the agent) signs in a verified test user with `curl` on `http://localhost:3000/api/auth/sign-in/email` (with an `Origin: http://localhost:3000` header), then calls `http://localhost:3000/api/v1/me` with the returned cookie, then opens `http://localhost:3000/admin` without a cookie
Then sign-in answers 200 with a `Set-Cookie` for `localhost:3000` (no `Domain` of the API), `/api/v1/me` answers 200 with the user's role, `/admin` redirects to `/login?next=%2Fadmin`, and the API log shows the caller's address rather than only the web server's (Q5). After the API's production change, the same check runs once against `https://turacoventures.vercel.app` (cookie `__Secure-better-auth.session_token`).

## Affected modules

New:

- `src/proxy.ts`: the Next.js 16 proxy (the milestone's `middleware.ts`; Next.js 16 renamed the file convention to `proxy.ts`, `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`). Uses `getSessionCookie()` from `better-auth/cookies` (already installed), so both cookie names are handled. `config.matcher`: `/admin/:path*`, `/account/:path*`.
- `src/lib/auth-client.ts`: `authClient = createAuthClient()` from `better-auth/react`, with no `baseURL`, so it always uses the page's own origin (also on Vercel previews). Replaces `src/server/better-auth/client.ts`. The ESLint rule that keeps `better-auth/react` out of `_components/shared` stays.
- `src/lib/api/me.ts` (`import 'server-only'`): `loadCurrentUser(headers)` (pure, testable with MSW) and `getCurrentUser = cache(async () => loadCurrentUser(await headers()))`; exports the `CurrentUser` and `Role` types taken from the generated schema (`components['schemas']['MeResponseDto']`), not written by hand.

Changed:

- `next.config.ts`: `async rewrites()` from `apiRewrites(env.NEXT_PUBLIC_API_URL)`.
- `src/lib/api/rewrites.ts` (new, no imports): `apiRewrites(apiUrl)`, loaded by `next.config.ts` (implementation note 1: not `utils.ts`).
- `src/lib/api/client.ts` and `src/lib/api/index.ts`: `sessionApiClient = createApiClient({ baseUrl: '' })` for logged-in browser calls through the rewrite; `apiClient` stays for public and server calls. (`me.ts` is not exported from the index, so client code cannot import it.)
- `src/server/api/trpc.ts`: context without Better Auth and the database.
- `src/env.js`, `src/env.test.ts`, `.env.example`: the three variables leave.
- `package.json`, `package-lock.json`: `db:generate`, `db:migrate`, `db:push`, `db:studio` and the three packages leave (Q3).
- `.gitignore`: the four `/db.sqlite*` lines leave (implementation note 2).
- `vitest.config.mts`: `server-only` resolves to its `empty.js` in tests (implementation note 3).
- `eslint.config.mjs`: shared components may not import `@/lib/auth-client` either.
- `src/server/api/routers/health.test.ts`: the caller's context is only the headers.
- `src/test/handlers/me.ts`: the `GET /me` fixture (`salesUser`) and handlers.
- Docs: `docs/reference/deployment.md`, `AGENTS.md` (stack line), `docs/PROGRESS.md`, and the "Decisions and known issues" lines about `DATABASE_URL`, `db:push` and `BETTER_AUTH_SECRET`.

Removed: `src/server/better-auth/` (four files), `src/server/db/` (two files), `src/app/api/auth/[...all]/route.ts`, `drizzle.config.ts`.

Not touched: `.env` (the owner removes the three variables from the local file), `src/lib/api/generated`, `src/types/schemas.ts`, mockups, public pages.

## API contract

Generated client operations (no hand-written types):

- `getMe`: `GET /api/v1/me`, cookie auth (`better-auth-session`). 200 `MeResponseDto` `{ id, name, email, emailVerified, image | null, phone | null, role: 'super_admin' | 'sales' | 'operations' | 'accounts' | 'customer', isActive, createdAt }`. 401 "Please sign in to continue" (signed out or deactivated); 403 error shape `{ statusCode, message, errors }`.

Better Auth routes (native Better Auth responses, not in the business `openapi.json`; reached through `authClient`, documented in `turaco-ventures-api/docs/reference/auth-endpoints.md`): in this slice only `GET /api/auth/get-session` is called (AC-2) and `POST /api/auth/sign-in/email` in the manual check (AC-10). Cookie names: `better-auth.session_token`, with the `__Secure-` prefix when the API's `BETTER_AUTH_URL` is https.

## Data and transaction behavior

- Rewrites are path rules only; the API is still the single source of auth and business data. The web keeps no user, session or token.
- `getCurrentUser()` is cached per server render with React `cache`; nothing is cached across requests (`cache: 'no-store'` on the `/me` call).
- No TanStack Query keys, invalidation, URL state or form submissions in this slice. Sign-in and sign-out flows that must refresh the server-rendered user (`router.refresh()`) arrive with M2-01.
- No totals or money.

## Authorization behavior

- The proxy is an optimistic check only (Next.js guidance: not a full session or role check). A missing cookie redirects to `/login?next=...`; a present but invalid cookie passes and is caught by the M2-03 layouts through `getCurrentUser()` and, in the end, by the API.
- `/admin` and `/account` have no pages yet, so after this slice a signed-out visit lands on `/login` (404 until M2-01) and a signed-in visit gets the 404 page. Both routes are already disallowed in `robots.txt` (M1-07).
- `next` holds only the request's own path and query (always starting with `/`); M2-01's login page must still accept only a same-origin relative path before redirecting to it.
- Roles: no menu or button changes here. The UI never decides access by itself; the API refuses (401/403).

## Error behavior

- `getCurrentUser()`: no cookie or 401 is "signed out" (`null`); 403, 5xx and network failure throw `ApiError` so the nearest `error.tsx` shows (AC-6).
- `authClient` and `sessionApiClient` errors are returned to the caller; the screens in M2-01 onward show them (inline errors, toast, 429 notice).
- Through the rewrite the browser sees the API's real status codes and bodies; Next.js adds nothing. If the API is asleep (Render free plan cold start, up to about a minute), the first auth call is slow but not an error; a rewrite that times out reaches the caller as a failed request (network error message).
- Proxy: no error states; it only redirects or passes.

## Observability behavior

- One log line on a failed `/me` call: operation and status only (AC-6), the same shape as the public loaders (`[api] <operation> failed (status <n>)`).
- Never log cookies, session tokens, verification or reset tokens, emails or phone numbers; the proxy logs nothing.
- No analytics events. Error tracking is not set up yet (M7).

## Mockup reference

Not applicable: no screens in this slice.

## Dependencies

- Removes `drizzle-orm`, `drizzle-kit` and `@libsql/client` (approved, Q3). Adds nothing; `better-auth` stays for the client and `better-auth/cookies`, `server-only` is already installed.
- API: M2-01 and M2-05 are built; `openapi/openapi.json` already holds `getMe`. API follow-up after approval: production `BETTER_AUTH_URL`, `CORS_ORIGINS`, provider redirect URIs (Q1, Q2), client IP behind the rewrite (Q5).

## Assumptions

- The API's Better Auth sets the session cookie without a `Domain` attribute, so a `Set-Cookie` that comes back through the rewrite belongs to the web's host (checked in AC-10).
- Vercel external rewrites pass the browser's `Cookie`, `Origin` and `Set-Cookie` headers through unchanged.
- Server-to-server calls from Vercel to Render need no rewrite: `SameSite` only limits what a browser sends, so `getCurrentUser()` calls `NEXT_PUBLIC_API_URL` directly and forwards the cookie itself.
- Forwarding only the Better Auth cookies (names starting with `better-auth.` or `__Secure-better-auth.`) is enough for `/me`, and keeps other cookies (theme, analytics later) away from the API.

## Decisions (owner, November 15th, 2026)

- Q1. Production `BETTER_AUTH_URL` (API, Render) becomes the web origin `https://turacoventures.vercel.app` (no trailing slash: Better Auth compares origins exactly). The Google and Facebook redirect URIs become `https://turacoventures.vercel.app/api/auth/callback/google` and `https://turacoventures.vercel.app/api/auth/callback/facebook`; verification and reset links in emails open on the website's domain. Locally the API uses `BETTER_AUTH_URL=http://localhost:3000` the same way. The API repo updates `render.yaml`, `CORS_ORIGINS`, `docs/reference/auth-email-setup.md` and `docs/reference/oauth-setup.md`.
- Q3. Remove `drizzle-orm`, `drizzle-kit` and `@libsql/client`. Checked November 15th, 2026: only `src/server/better-auth/config.ts` and `src/server/db/*` (both removed here) import them; `better-auth` lists `drizzle-orm` and `drizzle-kit` as optional peers for its Drizzle adapter only, which the web no longer uses; nothing else depends on them.
- Q4. The return parameter is `next` (`/login?next=%2Fadmin%2Fleads`).
- Q5. AC-10 checks the client IP behind the rewrite; if the API sees only Vercel's address, an API follow-up fixes it (the web does not change).
- Q6. Rewrite all of `/api/v1/*`; public pages keep calling the API directly.

- Q2. Option A: auth on Vercel preview URLs stays limited. Previews are for looking at screens; email and password sign-in works there only if that preview's URL is added to the API's `CORS_ORIGINS` by hand, and social login and email links always return to the production site. Auth is tested on `localhost` and in production. `docs/reference/deployment.md` records this limit (AC-9).

## Open questions

None. All answered on November 15th, 2026 (see Decisions).

## Implementation notes (November 15th, 2026)

1. `apiRewrites` lives in its own file `src/lib/api/rewrites.ts` (16 lines, no imports), not `src/lib/utils.ts` as first planned: the first `npm run build` failed with "Failed to load next.config.ts ... Cannot find module './src/lib/constants'" because Next's config loader cannot resolve the `@/` value imports of `utils.ts`. `src/lib/constants.ts` was tried next, but it is at the 200-line limit (`max-lines` reported 208).
2. `.gitignore` keeps the `/db.sqlite*` lines: an old 57 KB `db.sqlite` from October 22nd, 2026 is still in the working copy, and without the lines it would show as a new file that a `git add .` could commit. The owner deleted the file and removed the three variables from the local `.env` on November 16th, 2026; the lines were dropped the same day.
3. `server-only` throws whenever it is imported outside a React Server build, and Vitest is not one; `vitest.config.mts` points it at the package's own `empty.js`, so the real guard still works in Next.js builds.
4. Better Auth's client keeps the `fetch` it sees when the module loads, before MSW patches it. Like `createApiClient`, `authClient` looks `fetch` up on every call (`fetchOptions.customFetchImpl`); browser behaviour is unchanged.
5. `npm uninstall` removed 105 lockfile entries (Drizzle, libsql, esbuild-kit and their platform builds) and changed no other package's version (compared with the committed `package-lock.json`).
6. React `cache` (one `/me` call per render, AC-4) only caches inside a server render, so it is not unit tested; `loadCurrentUser(headers)` carries all the tested logic.

## Test evidence

Plan:

| AC    | Level                                | File                                                                  | Test name                                                                                                                                                                                                |
| ----- | ------------------------------------ | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1  | Unit (Vitest, node)                  | `src/lib/api/rewrites.test.ts`                                             | `rewrites /api/auth and /api/v1 to the API origin`, `drops a trailing slash from the API origin`, `does not rewrite /api/trpc`                                                                           |
| AC-2  | Unit (Vitest, jsdom + MSW)           | `src/lib/auth-client.test.ts`                                         | `reads the session from the page's own origin`, `returns null when signed out`                                                                                                                          |
| AC-3  | Unit (Vitest, jsdom + MSW)           | `src/lib/api/client.test.ts`                                          | `sessionApiClient calls /api/v1 on the page's own origin`                                                                                                                                                |
| AC-4  | Unit (Vitest, node + MSW)            | `src/lib/api/me.test.ts`                                              | `returns the user and role from GET /me`, `forwards only the Better Auth cookies`, `accepts the __Secure- cookie name`                                                                                    |
| AC-5  | Unit (Vitest, node + MSW)            | `src/lib/api/me.test.ts`                                              | `returns null without a session cookie and calls nothing`, `returns null when the API answers 401`                                                                                                       |
| AC-6  | Unit (Vitest, node + MSW)            | `src/lib/api/me.test.ts`                                              | `throws ApiError on 403 and 500`, `throws the network error when the API is unreachable`, `logs the operation and status without personal data`                                                         |
| AC-7  | Unit (Vitest, node)                  | `src/proxy.test.ts`                                                   | `redirects /admin without a cookie to /login with next`, `keeps the query in next`, `lets a request with either cookie name through`, `matches /admin and /account only` (`unstable_doesMiddlewareMatch`) |
| AC-8  | Unit + repo checks                   | `src/env.test.ts`, `src/server/api/routers/health.test.ts`            | `no longer declares the Better Auth or database variables`, health router still answers; lint, format check, typecheck, test, build (log searched for "default secret")                                  |
| AC-9  | Review                               | `docs/reference/deployment.md`, `AGENTS.md`, `docs/PROGRESS.md`       | Owner reads the changes                                                                                                                                                                                  |
| AC-10 | Manual (curl and browser, local API) | Recorded here                                                         | Sign-in through the rewrite, cookie host, `/me` with role, `/admin` redirect, client IP in the API log; once more in production after the API change                                                    |

Red (November 15th, 2026; each new module first as a stub, so the tests failed on behaviour, not on an import):

```
AC-1  src/lib/utils.test.ts (stub returning [])
 FAIL apiRewrites > rewrites /api/auth and /api/v1 to the API origin   AssertionError: expected [] to deeply equal [ { …(2) }, …(1) ]
 FAIL apiRewrites > drops a trailing slash from the API origin         AssertionError: expected [] to deeply equal [ …(2) ]
      Tests  2 failed | 27 passed (29)
AC-2  src/lib/auth-client.test.ts (stub with baseURL http://stub.invalid)
 FAIL authClient > reads the session from the page's own origin        TypeError: fetch failed (getaddrinfo ENOTFOUND stub.invalid)
 FAIL authClient > returns null when signed out                        TypeError: fetch failed (getaddrinfo ENOTFOUND stub.invalid)
      Tests  2 failed (2)
AC-3  src/lib/api/client.test.ts (stub on NEXT_PUBLIC_API_URL)
 FAIL sessionApiClient > calls /api/v1 on the page's own origin ...    AssertionError: expected [ 'http://localhost:4000/api/v1/me' ] to deeply equal [ 'http://localhost:3000/api/v1/me' ]
      Tests  1 failed | 3 passed (4)
AC-4 to AC-6  src/lib/api/me.test.ts (stub returning null)
 FAIL returns the user and role from GET /me                           AssertionError: expected null to deeply equal { …(9) }
 FAIL forwards only the Better Auth cookies                            AssertionError: expected [] to have a length of 1 but got +0
 FAIL accepts the __Secure- cookie name                                AssertionError: expected null to deeply equal { …(9) }
 FAIL throws ApiError on 403 and 500                                   AssertionError: promise resolved "null" instead of rejecting
 FAIL throws the network error when the API is unreachable             AssertionError: promise resolved "null" instead of rejecting
 FAIL logs the operation and status without personal data              AssertionError: expected "error" to be called 1 times, but got 0 times
      Tests  6 failed | 2 passed (8)
AC-7  src/proxy.test.ts (stub: NextResponse.next(), matcher ['/stub'])
 FAIL redirects /admin and /account without a cookie to /login with next   AssertionError: expected 200 to be 307
 FAIL keeps the query in next                                              TypeError: Invalid URL
 FAIL matches /admin and /account only                                     AssertionError: /admin: expected false to be true
      Tests  3 failed | 1 passed (4)
AC-8  src/env.test.ts
 FAIL auth lives in the API > no longer declares the Better Auth or database variables
      AssertionError: src/env.js declares BETTER_AUTH_SECRET: expected 'import { createEnv } ...' not to contain 'BETTER_AUTH_SECRET'
      Tests  1 failed | 4 passed (5)
```

The tests that passed against a stub are guards: `does not rewrite /api/trpc` (AC-1), the two signed-out cases of AC-5 (the stub returned `null`) and `lets a request with either cookie name through` (AC-7, the stub let everything through).

Green (November 15th, 2026):

```
src/lib/api/rewrites.test.ts                        Tests  3 passed (3)
src/lib/auth-client.test.ts                         Tests  2 passed (2)
src/lib/api/client.test.ts                          Tests  4 passed (4)
src/lib/api/me.test.ts                              Tests  8 passed (8)
src/proxy.test.ts                                   Tests  4 passed (4)
src/env.test.ts                                     Tests  5 passed (5)
npm test            Test Files  131 passed (131)   Tests  706 passed (706)   (687 before; 19 new)
npm run lint        clean (eslint . --max-warnings=0)
npm run typecheck   clean
npm run format:check  All matched files use Prettier code style!
npm run build       exit 0; "ƒ Proxy (Middleware)" listed; "default secret" found 0 times in the log
```

AC-9: `docs/reference/deployment.md` (new section "Sign-in through the website's domain (M2)", the variables note, the custom domain steps, known limits), `AGENTS.MD` (stack line), `docs/PROGRESS.md` (Done entry, the API follow-up under Next, the old SQLite and secret notes). Waiting for the owner to read them.

AC-10, partly run (November 15th, 2026, `npm run dev`). Correction (November 16th, 2026): the local `.env` had `NEXT_PUBLIC_API_URL` on the Render API, so these requests went through the rewrite to production (`x-render-origin-server: Render` on `/api/v1/health` through port 3000), not to the local API. They prove the rewrite and the proxy, not a local sign-in:

```
GET  /admin                       307 -> /login?next=%2Fadmin
GET  /admin/leads?status=new      307 -> /login?next=%2Fadmin%2Fleads%3Fstatus%3Dnew
GET  /admin (cookie present)      404   (passes the proxy; no page until M2-03)
GET  /api/auth/ok                 200 {"ok":true}            (rewrite to the API)
GET  /api/auth/get-session        200 null
GET  /api/v1/me                   401 {"statusCode":401,"message":"Please sign in to continue","errors":[]}
GET  /api/v1/health               200 {"status":"ok","database":"up",...}
POST /api/auth/sign-in/email      401 {"message":"Invalid email or password","code":"INVALID_EMAIL_OR_PASSWORD"}
     (unknown user, Origin: http://localhost:3000: the production API refused the credentials, not the origin)
GET  /                            200
```

Found on November 16th, 2026: the owner's verified local account signed in on port 4000 (200) but not through port 3000 (401 `INVALID_EMAIL_OR_PASSWORD`), because port 3000 rewrote to Render, whose database does not hold that account. Fix: the owner sets `NEXT_PUBLIC_API_URL=http://localhost:4000` in the local `.env` and restarts `npm run dev`; no code change.

AC-10 local, passed (November 16th, 2026; owner, Windows PowerShell, local `.env` on `http://localhost:4000`, local API running):

```
POST http://localhost:3000/api/auth/sign-in/email (verified account, Origin http://localhost:3000)   200
Cookie saved: better-auth.session_token   Domain localhost   Path /   (the web's host, no API Domain)
Saved value equals the Set-Cookie value                                                            True
GET  http://localhost:3000/api/v1/me with that session                                              200 {"id":"08a3bd7e-...","emailVerified":true,"role":"customer","isActive":true,...}
GET  http://localhost:3000/api/v1/me without a session                                              401
GET  http://localhost:3000/admin without a session                                                  307 Location: /login?next=%2Fadmin
GET  http://localhost:3000/admin with the session                                                   404 (passes the proxy; no page until M2-03)
```

PowerShell note: Windows PowerShell's `Invoke-WebRequest` drops a hand-written `Cookie` header (it always uses its own cookie container), so `/me` with `-Headers @{ Cookie = ... }` answered 401 on both ports; with `-WebSession` it answered 200. Not a web or API fault.

AC-10 production, partly run (November 16th, 2026; after the merge, Vercel deploy and the Render change `BETTER_AUTH_URL=https://turacoventures.vercel.app`; no live account used):

```
GET https://turacoventures.vercel.app/api/auth/ok            200 {"ok":true}   X-Render-Origin-Server: Render
GET https://turacoventures.vercel.app/api/auth/get-session   200 null (also in the owner's browser)
GET https://turacoventures.vercel.app/api/v1/me              401
GET https://turacoventures.vercel.app/admin                  307 -> https://turacoventures.vercel.app/login?next=%2Fadmin
```

Vercel had no `DATABASE_URL` to delete (owner).

Carried to M2-01 (owner, November 16th, 2026; signing in from PowerShell is awkward, the login page makes it one step): a production sign-in on `https://turacoventures.vercel.app` (expect `__Secure-better-auth.session_token` on that host and the user with the role from `/api/v1/me`), and the visitor's address check (Q5: the newest `session` row's `ip_address` equals the owner's public address; production only, because the local Next.js proxy sends no `x-forwarded-for`). Carried to M2-02: the Google and Facebook redirect URIs on the web origin.
