---
name: api-client-sync
description: Sync and regenerate the typed API client from the backend openapi.json, and write hooks and MSW handlers for it. Use when the API changed or a screen needs data.
---

# API client sync

## When to use

The API repo exported a new openapi.json, or a spec needs an endpoint.

## Steps

1. Run `npm run generate:type` (copies ../turaco-ventures-api/openapi.json to openapi/openapi.json, then writes src/lib/api/generated/schema.d.ts and the zod schemas and endpoint list in src/types/schemas.ts; `API_REPO_DIR` points elsewhere). For API changes not yet exported, `npm run generate:local` reads http://localhost:4000/api/docs-json; run `generate:type` before committing so the types match the committed openapi.json.
2. If the endpoint you need is not in the generated types, stop and report it. Do not hand-write types or URLs.
3. Use the typed client from src/lib/api (openapi-fetch). The wrapper in src/lib/api maps API errors to one error type.
4. Write hooks in features/<name>/hooks: `use<Thing>Query` and `use<Thing>Mutation` using TanStack Query. Query keys come from one key factory per feature.
5. Add MSW handlers in src/test/handlers that mirror the real response shapes (data and meta for lists, the single error shape).
6. After a mutation, invalidate the related list query.

## Do not

- Edit files in src/lib/api/generated or src/types/schemas.ts (change scripts/openapi-zod-client/schemas.hbs and regenerate instead).
- Calculate totals that will be saved. Show what the API returns.
- Call fetch directly in components or views.

## Checklist before finishing

- Generated files regenerated, not edited
- Hook tests run against MSW and cover success, error and 401/403
- lint, typecheck and tests pass
