# M0-03 API client and query provider

Status: implemented
Repo: web
Related spec: API M0-04-global-validation-errors-logging, API M0-05-swagger-and-openapi-export, API M0-06-health-endpoint
Approved: October 28th, 2026
Revision 1: October 28th, 2026 (owner): one command `npm run generate:type` replaces `api:sync` and `api:generate`; `npm run generate:type-local` reads the live local API.
Revision 2: October 28th, 2026 (owner): both commands also write zod schemas and an endpoint list to `src/types/schemas.ts` in the format of the owner's other project (`openapi-zod-client`, without the Zodios client, which needs zod 3); `generate:type-local` is renamed `generate:local`.

## Goal

Give every later slice one typed, tested path to the NestJS API: `npm run generate:type` produces the generated client from the API repo's committed `openapi.json` (`npm run generate:local` from the running local API), plus generated zod schemas and an endpoint list in `src/types/schemas.ts`, a small `openapi-fetch` wrapper in `src/lib/api` turns every failure into one `ApiError` that carries the API's own message, the existing TanStack Query provider gets the app's retry defaults, MSW is wired into the test setup, and one sample page proves the chain end to end by calling `GET /api/v1/health` through a hook.

## Non-goals

- Authentication headers, cookies for the API, 401 redirects to a login page and the 403 page (M2). This slice only classifies 401 and 403 in `ApiError`.
- A web-side catalog of error messages. The API owns the wording (API M0-04); the web only adds text when no API message exists (network failure, a body that is not the API's).
- Toasts, a global error boundary and the shared `EmptyState` / error components (M0-05). The sample page uses its own small error block that M0-05 can replace.
- Error tracking (Sentry), analytics and reading `x-request-id` in the browser (M7).
- Server-side data loading for public pages (M1 decides per page). The sample page fetches in the browser.
- Any change to the API repo, editing generated files by hand, touching `.env`, or new runtime dependencies (`openapi-fetch`, `openapi-typescript`, `msw` and `@tanstack/react-query` are already installed). One dev dependency is added: `openapi-zod-client@1.18.3`, pinned exactly (owner, revision 2). It is a generator only; its own zod 3, `axios` and `@zodios/core` stay inside the tool and are never imported by the app.
- A Zodios client like the one in the owner's other project: `@zodios/core` requires zod 3, while `better-auth` and `@t3-oss/env-nextjs` require zod 4. The app keeps the `openapi-fetch` client.
- Layout shells (M0-04); the sample page renders without header or footer.

## Acceptance criteria

AC-1 (generate from the committed contract)
Given the sibling API repo `../turaco-ventures-api` contains its committed `openapi.json`,
When `npm run generate:type` runs,
Then `openapi/openapi.json` in this repo is a byte-identical copy, and `src/lib/api/generated/schema.d.ts` and `src/types/schemas.ts` are written from it, both containing `HealthResponseDto` and the `/api/v1/health` operation; `API_REPO_DIR` overrides the folder; when the source file is missing the command exits with a non-zero code, a message naming the path it looked for, and no types are generated. Lint, format check and typecheck pass with both files committed.

AC-2 (generate from the live local API)
Given the API runs locally on port 4000,
When `npm run generate:local` runs,
Then `src/lib/api/generated/schema.d.ts` and `src/types/schemas.ts` are written from `http://localhost:4000/api/docs-json`, and for an unchanged API both are identical to the output of `npm run generate:type`; when the API is not running the command exits with a non-zero code.

AC-11 (zod schemas file)
Given `src/types/schemas.ts` generated from the current `openapi.json`,
When code imports it,
Then it imports only `zod` (no `@zodios/core`, no `axios`), exports `schemas` with every `components.schemas` entry as a zod schema (`schemas.HealthResponseDto`) and `endpoints` with the method, path, alias, response schema and error schemas of every operation; `schemas.HealthResponseDto` accepts the API's healthy response and rejects a body with a wrong field type. The file is generated only (excluded from ESLint, Prettier and coverage, listed with the other generated files in `AGENTS.MD`).

AC-3 (typed client and base URL)
Given `NEXT_PUBLIC_API_URL` is the API origin (default `http://localhost:4000`, a trailing slash allowed),
When code calls `apiClient.GET('/api/v1/health')`,
Then the request goes to `http://localhost:4000/api/v1/health` (never a doubled `/api/v1`), uses the generated `paths` types, and a path that is not in the generated client fails typecheck.

AC-4 (success unwrap)
Given the API answers 200 with a JSON body,
When `apiRequest()` runs the openapi-fetch call,
Then it returns the typed `data` unchanged.

AC-5 (API error mapping)
Given the API answers with the standard error shape `{ statusCode, message, errors: [{ field, message }] }`,
When the error mapper runs,
Then it returns an `ApiError` with `kind: "http"`, the HTTP `status`, the API's `message` unchanged and `fieldErrors` as a `{ [field]: message }` map, plus `isUnauthorized` (401) and `isForbidden` (403) flags.

AC-6 (unexpected and network failures)
Given a response whose body is not the standard shape (empty, HTML from a proxy or the host, invalid JSON) or a fetch that rejects (offline, DNS, CORS, API not running),
When the error mapper runs,
Then it still returns an `ApiError` (`kind: "http"` with the status and the web fallback message, or `kind: "network"` with status `0` and the network message from "UI copy"), never throws anything else and never exposes the raw body.

AC-7 (query defaults)
Given the shared `QueryClient` created in `src/trpc/query-client.ts`,
When a query fails,
Then it retries at most twice for `kind: "network"` and 5xx errors, does not retry 4xx errors, and mutations never retry; tRPC keeps working through the same client.

AC-8 (health hook)
Given MSW answers `GET /api/v1/health`,
When `useApiStatus()` runs inside a `QueryClientProvider`,
Then it returns a view-model with `isLoading` first, then `status`, `database` and `checkedAt` on success, or `errorMessage` and a `retry` handler on 503 or a network failure; the query key comes from one key factory (`healthKeys.all`).

AC-9 (status view)
Given plain props,
When `ApiStatusView` renders,
Then the loading state has `aria-busy="true"` and the text "Checking the API...", the healthy state shows "API: ok", "Database: up" and "Last checked: <formatDate(checkedAt)>", and the error state shows the error message and a "Try again" button that calls `onRetry`.

AC-10 (sample page)
Given the app runs and the API runs locally,
When a visitor opens `/status`,
Then the container renders the view with live data, the page has a title and `robots: noindex, nofollow` metadata, and it shows the healthy state (manual check, screenshot at 375 px and 1280 px).

## Affected modules

> Moved on November 1st, 2026 (M0-04 revision 1, sibling project structure): the hook is now `src/hooks/use-api-status.ts` (query, key and view-model in one file) and the page body `src/app/status/_components/ApiStatus.tsx`; the `features/system-status` files below no longer exist. Tests moved with them (`src/hooks/use-api-status.test.ts`, `src/app/status/_components/ApiStatus.test.tsx`, now with MSW).

- `package.json` scripts: `generate:type` (sync, then `openapi-typescript` and `openapi-zod-client` from `openapi/openapi.json`) and `generate:local` (the same two generators from `http://localhost:4000/api/docs-json`) replace `api:sync` and `api:generate`; dev dependency `openapi-zod-client@1.18.3`.
- `scripts/openapi-zod-client/schemas.hbs` and `scripts/openapi-zod-client/.prettierrc.json` (moved there in M0-14 so the generated file uses the repo style): the `openapi-zod-client` template, its default template without the Zodios import and client (`export const endpoints = [...] as const`).
- `src/types/schemas.ts`: generated, committed, never edited; ignored in `eslint.config.mjs`, `.prettierignore` and the coverage settings in `vitest.config.ts`.
- `scripts/api-sync.mjs`: default source `../turaco-ventures-api/openapi.json`, `API_REPO_DIR` override, clear error when the file is missing.
- Docs that name the commands: `AGENTS.MD`, `.claude/skills/api-client-sync/SKILL.md`, `docs/STANDARDS.md`, `docs/reference/tech-stack.md`, `docs/requirements-full.md`, `docs/milestones/README.md`, `docs/prompts/README.md`, `docs/SETUP-M0.md`. Older specs (M0-01) keep their history.
- `openapi/openapi.json`: copied, committed, already in `.prettierignore`.
- `src/lib/api/generated/schema.d.ts`: generated, committed, never edited.
- `src/env.js` and `.env.example`: `NEXT_PUBLIC_API_URL` default becomes `http://localhost:4000` (owner decision, October 28th, 2026). `.env` is not touched; if your local `.env` sets `NEXT_PUBLIC_API_URL` with `/api/v1`, change it yourself to `http://localhost:4000`.
- `src/lib/api/client.ts`: `createApiClient({ baseUrl, fetch })` and the `apiClient` singleton from `env.NEXT_PUBLIC_API_URL`.
- `src/lib/api/errors.ts`: `ApiError`, `toApiError()` (pure), the error-body guard, the two web fallback messages.
- `src/lib/api/request.ts`: `apiRequest()` (returns `data`, throws `ApiError`, catches fetch rejections).
- `src/lib/api/retry.ts`: `shouldRetryQuery(failureCount, error)` (pure).
- `src/lib/api/index.ts`: the public exports.
- `src/trpc/query-client.ts`: adds the retry defaults (single `QueryClient`; `TRPCReactProvider` in `src/app/layout.tsx` stays the one provider).
- `src/test/msw/server.ts`, `src/test/handlers/health.ts`, `src/test/handlers/index.ts`, `src/test/setup.ts` (start, reset, close; `onUnhandledRequest: "error"`), `src/test/render.tsx` (`createTestQueryClient()` with retries off, `renderWithQuery()`, `renderHookWithQuery()`).
- `src/features/system-status/hooks/healthKeys.ts`, `useHealthQuery.ts`, `useApiStatus.ts`.
- `src/features/system-status/views/ApiStatusView.tsx` and `src/features/system-status/types.ts` (`ApiHealth`, shared by the hook and the view so the logic layer never imports a view).
- `src/features/system-status/containers/ApiStatusContainer.tsx` (`"use client"`).
- `src/app/status/page.tsx` (server component with metadata).
- `docs/PROGRESS.md`.
- Mockup reference: none; the sample page is a technical page and uses the existing tokens only.

## API contract

Generated client operation used (from the API's committed `openapi.json`, OpenAPI 3.0.0, API M0-06):

| Operation | Method and path | Request | Responses |
| --- | --- | --- | --- |
| `HealthController_check` | `GET /api/v1/health` | none, public | `200` `HealthResponseDto { status: string, database: string, timestamp: string }` (timestamp is a UTC ISO instant); `503` standard error shape, message "Service unavailable" |

Error shape (API M0-04, `src/common/errors/error-response.ts` in the API): `{ statusCode: number, message: string, errors: { field: string, message: string }[] }`, produced by one exception filter for every route. Messages are written by the API and are safe to show (5xx and 429 always use a fixed message). In `openapi.json` the shape is not a named schema; the 503 response inlines it with `errors: object[]`. The web therefore reads every error body as `unknown` and checks it with a small zod guard in `src/lib/api/errors.ts` before using it. This is a runtime check of data that may not come from the API at all (a proxy or host error page), not a hand-written API type. When the API later publishes a named `ErrorResponseDto`, the guard is typed against the generated schema (`satisfies`), and the check stays.

## Data and transaction behavior

- Query key factory `healthKeys = { all: ["health"] as const }` in the feature's hooks folder.
- `useHealthQuery()` calls `apiRequest(() => apiClient.GET("/api/v1/health"))`, which throws the `ApiError` on failure, so TanStack Query sees it as `error`.
- Default `staleTime` stays 30 seconds (existing T3 default). `refetchOnWindowFocus` stays on. No polling.
- Retry defaults as in AC-7; tests use `createTestQueryClient()` with retries off so they stay fast and deterministic.
- No mutations, no URL state, no invalidation in this slice. Totals: not applicable.
- The QueryClient is a browser singleton and a new client per server request (existing `getQueryClient()` in `src/trpc/react.tsx`).

## Authorization behavior

- `/status` is public and needs no session; the health endpoint is public in the API.
- It is excluded from search engines with `robots: { index: false, follow: false }` and is not linked from any menu. It stays in production: it is the only page that proves the deployed web app can reach the deployed API (base URL and CORS), which the API's own health check cannot show, so M0-08 can use it as the web deploy smoke check.
- `ApiError` exposes `isUnauthorized` (401) and `isForbidden` (403) so M2 can add the login redirect and the 403 page in one place.

## Error behavior

| Case | `ApiError` | Shown on `/status` |
| --- | --- | --- |
| Loading | none | "Checking the API..." with `aria-busy="true"` |
| 200 | none | healthy state |
| 503 (database down) | `http`, 503, API message "Service unavailable" | error state with "Try again" |
| Any 4xx or 5xx with the standard body | `http`, status, API message, `fieldErrors` | error state (only 503 is reachable from health) |
| Body not the standard shape | `http`, status, fallback message | error state with "Try again" |
| Fetch rejects (offline, CORS, API not running) | `network`, status 0, network message | error state with "Try again" |

Empty state: not applicable (a single health resource, not a list).

## UI copy

The API's `message` is shown as it is. The web writes only these two messages, for cases where there is no API message:

| Case | Message |
| --- | --- |
| Body not the standard shape | "Something went wrong. Please try again." |
| Network failure | "We could not reach the server. Check your connection and try again." |

The API's default texts are short ("Unauthorized", "Too many requests", "Internal server error"). If you want friendlier wording, it changes in the API (`DEFAULT_MESSAGES`), not here.

## Observability behavior

- No error tracking or analytics yet (M7). The single place to report errors later is the `QueryCache` / `MutationCache` `onError` in `src/trpc/query-client.ts`; this slice adds no handler there.
- The mapper never logs and never keeps the raw response body, so no personal data reaches the console. Development logs from tRPC's `loggerLink` are unchanged.
- `x-request-id` is not read in this slice: the API returns it, but its CORS setup does not expose it, so the browser cannot read it cross-origin. Follow-up for M7, noted in `docs/PROGRESS.md`: the API adds `exposedHeaders: ["x-request-id"]` and the web attaches the id to error reports.

## Dependencies

- API M0-04, M0-05 and M0-06: done (API `docs/PROGRESS.md`), `openapi.json` committed in the API repo and drift-checked there (`npm run openapi:check`).
- For the manual AC-10 check: the API running locally on port 4000 with a reachable database and `http://localhost:3000` in its `CORS_ORIGINS`.
- No new npm packages.

## Open questions

None. Owner decision: base URL (question 2). Decided from the API repo: messages come from the API (API M0-04), `x-request-id` waits for M7. Agent recommendations the owner confirms by approving: the sync source path with `API_REPO_DIR`, the zod error-body guard, and keeping `/status` in production as noindex.

## Test evidence

Plan (before coding). Red and green results are added during the TDD loop.

| AC | Level | File | Test name |
| --- | --- | --- | --- |
| AC-1 | manual (command output) + typecheck | n/a (script, config); `src/lib/api/client.test.ts` uses the health path type | `npm run generate:type` copies and generates; `API_REPO_DIR` override; missing source prints the path, exits 1 and generates nothing |
| AC-2 | manual (command output) | n/a (script, config) | `npm run generate:local` with the API running matches `generate:type` for both files; with the API down it exits non-zero |
| AC-3 | unit (MSW) | `src/lib/api/client.test.ts` | `sends GET /api/v1/health to the configured origin`; `accepts a base URL with a trailing slash`; `// @ts-expect-error` on an unknown path |
| AC-4 | unit (MSW) | `src/lib/api/request.test.ts` | `returns data for a successful response` |
| AC-5 | unit | `src/lib/api/errors.test.ts` | `keeps the API message and maps field errors`; `flags 401 and 403` |
| AC-6 | unit | `src/lib/api/errors.test.ts`, `src/lib/api/request.test.ts` | `falls back for an empty, HTML or invalid JSON body`; `maps a rejected fetch to a network error` |
| AC-7 | unit | `src/lib/api/retry.test.ts`, `src/trpc/query-client.test.ts` | `retries network and 5xx errors at most twice`; `never retries 4xx`; `query client uses the retry rule and no mutation retries` |
| AC-8 | hook (MSW) | `src/features/system-status/hooks/useApiStatus.test.ts` | `returns loading then the healthy view-model`; `returns the API message and retry on 503`; `returns the network message on a network error`; `retry refetches` |
| AC-9 | view (RTL) | `src/features/system-status/views/ApiStatusView.test.tsx` | `shows the loading state`; `shows the healthy state with the formatted date`; `shows the error state and calls onRetry` |
| AC-11 | unit | `src/types/schemas.test.ts` | `exports a zod schema for every component schema`; `accepts the healthy response and rejects a wrong field type`; `lists every operation with its response and error schemas`; `imports only zod` |
| AC-10 | component + manual | `src/app/status/page.test.tsx`; Playwright MCP (skill `visual-check`) | `exports noindex metadata and renders the container`; screenshots at 375 px and 1280 px with the API running |

### Config steps, first run (before revision 1), October 28th, 2026

- `npm run api:sync` printed `Copied ..\turaco-ventures-api\openapi.json to openapi/openapi.json` (exit 0); `cmp` with the API file: identical.
- `API_REPO_DIR=../nope npm run api:sync` printed `openapi.json not found at D:\Professional\Personal\Turaco Ventures\nope\openapi.json` and exited 1; `API_REPO_DIR=../turaco-ventures-api` copied (exit 0).
- `npm run api:generate`: `openapi/openapi.json → src/lib/api/generated/schema.d.ts`; the file contains `"/api/v1/health"` and `HealthResponseDto`.

### Config steps, revision 1 (AC-1, AC-2), October 28th, 2026

- `npm run generate:type`: `Copied ..	uraco-ventures-apiopenapi.json to openapi/openapi.json`, then `openapi/openapi.json → src/lib/api/generated/schema.d.ts` (exit 0). `cmp`: `openapi/openapi.json` identical to the API file; `schema.d.ts` unchanged from the first run.
- `API_REPO_DIR=../nope npm run generate:type`: `openapi.json not found at D:ProfessionalPersonalTuraco Ventures
opeopenapi.json`, exit 1, and `schema.d.ts` was not rewritten (its timestamp stayed as set before the run).
- `npm run generate:type-local` with the local API running: `http://localhost:4000/api/docs-json → src/lib/api/generated/schema.d.ts` (exit 0); `cmp` with the `generate:type` output: identical.
- API not running: the same `openapi-typescript` command against an unused port (`http://localhost:4999/api/docs-json`) exited 1 and wrote no file. The running API was not stopped for this check.

### Revision 2 (AC-1, AC-2, AC-11), October 28th, 2026

- Trial before any change (`npx`, `package.json` untouched): the default `openapi-zod-client` template imports `@zodios/core`, whose peer range is `zod ^3.x`; `npm ls zod` shows `better-auth`, `@t3-oss/env-nextjs` and `@hookform/resolvers` on zod 4.6.7, so the Zodios client is left out. The schemas part typechecked and ran under zod 4 (`valid: true invalid: false`).
- `npm install -D -E openapi-zod-client@1.18.3`; the app's `zod` stays 4.6.7. `npm audit --omit=dev`: 4 moderate, all from `drizzle-kit` and present before. New dev-only finding: the tool's nested zod 3 (high, memory use on oversized collections).
- Red: `npx vitest run src/types`: `Cannot find module './schemas'`, `Test Files 1 failed (1)`.
- `npm run generate:type`: `openapi/openapi.json → src/lib/api/generated/schema.d.ts`, then `Done generating <src/types/schemas.ts> !` (exit 0).
- Green: `npx vitest run src/types`: `Test Files 1 passed (1)`, `Tests 4 passed (4)`.
- `npm run generate:local` with the local API running: both files written (exit 0); `cmp` with the `generate:type` output: both identical.
- Full run: `npm test`: `Test Files 18 passed (18)`, `Tests 88 passed (88)`. `npm run lint`: 0 problems. `npm run typecheck`: no errors. `npm run format:check`: clean after adding `scripts/openapi-zod-client/schemas.hbs` to `.prettierignore` (Prettier parses `.hbs` as Glimmer and rejects `../`).

### Red

- `npx vitest run src/lib/api src/trpc`: `Test Files 5 failed (5)`, each `Failed to resolve import "./errors"` / `"./client"` / `"@/lib/api/retry"` (modules not written yet).
- `npx vitest run src/features src/app/status`: `Test Files 3 failed (3)`, `Failed to resolve import "./ApiStatusView"` / `"./useApiStatus"` / `"./page"`.
- Wrapper check: with the `fetch: (request) => globalThis.fetch(request)` line removed from `client.ts`, 6 tests fail (`expected [] to deeply equal [ Array(1) ]`): openapi-fetch keeps the `fetch` it saw at import, before MSW starts, so the line stays.

### Green

- `npx vitest run src/lib/api src/trpc`: `Test Files 5 passed (5)`, `Tests 27 passed (27)`.
- `npx vitest run src/features src/app/status`: `Test Files 3 passed (3)`, `Tests 9 passed (9)`.
- Full run `npm test`: `Test Files 17 passed (17)`, `Tests 84 passed (84)`.
- `npm run lint`: no output (0 problems). `npm run typecheck`: no errors (the `@ts-expect-error` on the unknown path is used, so that path fails typecheck). `npm run format:check`: `All matched files use Prettier code style!`
- `npm run build`: compiled; `/status` is a static route.
- MSW v3 renamed `onUnhandledRequest` to `onUnhandledFrame`; with `'error'`, a throwaway test confirmed that a request with no handler rejects.

### Manual (AC-10), October 28th, 2026: pending the owner's `.env`

- The local API answered `GET http://localhost:4000/api/v1/health` with `{"status":"ok","database":"up",...}` and `Access-Control-Allow-Origin: http://localhost:3000`.
- `curl http://localhost:3000/status` (dev server): `<title>API status</title>`, `<meta name="robots" content="noindex, nofollow"/>`, the `API status` heading and "Checking the API...".
- The client bundle still held `http://localhost:4000/api/v1` from the local `.env`, so the browser called `/api/v1/api/v1/health` and got `404`. Owner action: set `NEXT_PUBLIC_API_URL=http://localhost:4000`.

### Manual (AC-10), October 29th, 2026: passed

- The owner updated `.env` (not read by the agent). API on port 4000: `GET /api/v1/health` returned `200 {"status":"ok","database":"up",...}`; with `Origin: http://localhost:3000` the response and the `OPTIONS` preflight carry `Access-Control-Allow-Origin: http://localhost:3000`.
- Headless Chrome on `http://localhost:3000/status` (dev server), after hydration: `<title>API status</title>`, `<meta name="robots" content="noindex, nofollow">`, heading "API status", then "API: ok", "Database: up", "Last checked: October 29th, 2026" (the healthy state, date through `formatDate`).
- Screenshots at 375 px and 1280 px, taken with headless Chrome over the DevTools protocol (`Emulation.setDeviceMetricsOverride`, because the Playwright MCP server was not connected and plain `--window-size` cannot go below about 500 px): healthy card at both widths; `document.documentElement.scrollWidth` equals the viewport (375 and 1280), so there is no horizontal overflow. The screenshots stay outside the repo.
- Same day: `npm run lint` 0 problems, `npm run typecheck` clean, `npm run format:check` clean, `npm test` `Tests 88 passed (88)`.
