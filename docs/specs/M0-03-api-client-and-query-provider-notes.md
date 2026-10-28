# M0-03 API client and query provider - question and answer notes

Date: October 28th, 2026
Related spec: `docs/specs/M0-03-api-client-and-query-provider.spec.md`

## Q&A decisions

1. **Where `openapi.json` comes from (`npm run api:sync`)**
   - Question: `scripts/api-sync.mjs` copies from `../turaco-api`, but the sibling folder is `../turaco-ventures-api`, so the command fails today. Which path should it use?
   - Owner response: "why we've to copy the api-sync.mjs from turaco-ventures-api, shouldn't we create it on frontend using openapi fetch"
   - Simple answer: nothing is copied from the API repo except one data file. The script already lives in this repo. It copies `openapi.json`, the API's list of endpoints and their data shapes. `openapi-typescript` (`npm run api:generate`) turns that file into TypeScript types, and `openapi-fetch` uses those types when it makes requests.
   - Why copy a file and not read the live API (`http://localhost:4000/api/docs-json`):
     - the committed file is the reviewed version, and the API's CI checks that it matches the code (`npm run openapi:check`);
     - types can be generated without the API and its database running;
     - the web CI has no API repo next to it, so it uses the copy committed here.
   - Final decision (recommended): the default source becomes `../turaco-ventures-api/openapi.json`; an `API_REPO_DIR` variable can point somewhere else; a missing file stops the script with a message naming the path.

2. **Base URL and the `/api/v1` prefix**
   - Question: the generated paths already start with `/api/v1`, but `NEXT_PUBLIC_API_URL` ended in `/api/v1`, so requests would go to `/api/v1/api/v1/health`. Change the default to the origin only?
   - Owner response: "for now the base url should be http://localhost:4000/, yeah you can change the env.example and src/env.js but never ever touch the .env"
   - Final decision: the default is `http://localhost:4000` in `src/env.js` and `.env.example`. A trailing slash also works (`openapi-fetch` removes it). The agent never touches `.env`.
   - Owner action: if your local `.env` sets `NEXT_PUBLIC_API_URL` with `/api/v1` at the end, change it yourself to `http://localhost:4000`.

3. **Checking error responses with zod**
   - Question: the error shape is not a named schema in `openapi.json`. Is a zod check in `src/lib/api/errors.ts` acceptable?
   - Owner response: "explain it"
   - Simple answer: every API error has one shape, `{ statusCode, message, errors: [{ field, message }] }`. The API defines it only in its own code, so the generated client has no type for it. Some error responses do not come from the API at all: if the host or a proxy fails, it can return an HTML page. So the web treats every error body as unknown, checks it with a small zod schema, and uses it only if it matches; otherwise it shows a fallback message. This is a check of incoming data, not a hand-written API type.
   - Final decision (recommended): use the zod check. If the API later publishes a named `ErrorResponseDto`, the check is tied to the generated type and stays as a safety net.

4. **Keep `/status` in production?**
   - Question: keep the sample health page in production (hidden from search engines), or only in development?
   - Owner response: "not sure"
   - Simple answer: the API's own health check only proves the API is up. `/status` is the only page that proves the deployed website can reach the deployed API (correct base URL and CORS).
   - Final decision (recommended): keep it in production, `noindex, nofollow`, not linked from any menu. M0-08 can use it as the web deploy check.

5. **Error messages shown to users**
   - Question: are six web-written error messages (401, 403, 404, 429, 5xx, network) fine?
   - Owner response: "not sure"
   - Found in the API repo: API M0-04 (`src/common/errors/error-response.ts` and its notes) already decided that the API writes the error wording and the frontend only shows the API's `message` and `errors[]`.
   - Final decision (from the API decision): the web shows the API's message as it is and writes only two messages of its own, for cases with no API message:
     - network failure: "We could not reach the server. Check your connection and try again."
     - an error that is not in the API's format: "Something went wrong. Please try again."
   - Note: the API's default texts are short ("Unauthorized", "Too many requests"). Friendlier wording is changed in the API (`DEFAULT_MESSAGES`), not in the web.

6. **Request id (`x-request-id`)**
   - Question: the API's CORS setup does not let the browser read `x-request-id`. Leave it out for now?
   - Owner response: "not sure"
   - Found in the API repo: the API adds `x-request-id` to every response (API M0-04), but `enableCors` in `src/common/setup-app.ts` does not list it in `exposedHeaders`, so the browser cannot read it from another origin.
   - Simple answer: the id is only useful once errors are reported to a tool such as Sentry, which comes in M7.
   - Final decision (recommended): not part of M0-03. Follow-up for M7, to be noted in `docs/PROGRESS.md`: the API adds `exposedHeaders: ["x-request-id"]` and the web attaches the id to error reports.

7. **How `openapi.json` is created, and one command for the types (revision 1)**
   - Owner question: "how the openapi.json file is created. I want it to be generated with command npm run generate:type", referring to another project whose `generate:type` reads a live schema URL with `openapi-zod-client`.
   - Simple answer: the API repo writes it. `npm run openapi:export` there builds the API, starts it in a mode that needs no database, reads the Swagger decorators on every controller and DTO, and writes `openapi.json`. The file is committed, and the API's CI (`npm run openapi:check`) fails if it no longer matches the code. The running API also serves the same document at `http://localhost:4000/api/docs-json`.
   - Why not `openapi-zod-client`: it needs three new packages (`openapi-zod-client`, `@zodios/core`, `axios`), writes zod 3 code while this repo uses zod 4, and would replace the `openapi-fetch` client.
   - Owner choice: "Both, like your project".
   - Final decision:
     - `npm run generate:type`: copies the API repo's committed `openapi.json` and generates the types (no running API needed; the normal command before committing).
     - `npm run generate:type-local`: generates the types from the running local API (`/api/docs-json`), to try API changes before they are exported and committed.
     - `api:sync` and `api:generate` are gone; the docs that named them now name `generate:type`.

8. **Why `schema.d.ts` shows fewer objects than the other project's `backend.ts`**
   - Owner question: "the generated schemas.d.ts file doesn't show the objects and schemas as in the referred project".
   - Simple answer, two reasons:
     - the API has one endpoint so far (`GET /api/v1/health`) and one DTO (`HealthResponseDto`), so that is all `openapi.json` holds; the error shape is written inline on the 503 response, not as a named schema. The file grows as the API adds M1 endpoints and DTOs and `npm run generate:type` runs again;
     - the tools differ: `openapi-zod-client` (`backend.ts`) writes runtime code (zod schemas, a `schemas` object and a Zodios client), while `openapi-typescript` writes TypeScript types only, nested under `components['schemas']['HealthResponseDto']`.
   - Options offered: named top-level types (`--root-types --root-types-no-schema-prefix`, no new packages), named types plus generated zod schemas (new dev dependency `@hey-api/openapi-ts`), or keep the default output.
   - Owner choice: "Keep as it is".
   - Final decision: the generator output stays the `openapi-typescript` default; code uses `components['schemas']['X']` (and `paths`) where a type is needed.

9. **Same format as `backend.ts`, in `src/types/schemas.ts`, with `npm run generate:local` (revision 2)**
   - Owner request: "please keep the same format of the generated file, it should be in /types/schemas.ts and generated with npm run generate:local command".
   - Finding: an exact copy is not possible. The Zodios client part of `backend.ts` (`makeApi`, `new Zodios`) comes from `@zodios/core`, which only works with zod 3; this app needs zod 4 (`better-auth` and t3-env depend on it).
   - Owner choices: "Schemas + endpoint list" and "Both commands, both files".
   - Final decision:
     - `src/types/schemas.ts` has the zod schemas (`const HealthResponseDto = z.object(...).strict().passthrough()`), `export const schemas = {...}` and `export const endpoints = [...]` (method, path, alias, response and error schemas), like `backend.ts` but without the Zodios import and client;
     - it is written by `openapi-zod-client@1.18.3` (new dev dependency, pinned) with the template `scripts/openapi-zod-client/schemas.hbs`;
     - `npm run generate:type` (committed `openapi.json`) and `npm run generate:local` (running local API, renamed from `generate:type-local`) each write `src/types/schemas.ts` and `src/lib/api/generated/schema.d.ts`;
     - requests still go through the `openapi-fetch` client, which needs `schema.d.ts` for its typed paths.

## Scope notes from the owner

- Never touch `.env`, and never read it, in either repo.
- The agent may read `D:\Professional\Personal\Turaco Ventures\turaco-ventures-api` but must not change its environment files.
