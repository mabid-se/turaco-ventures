import createClient from 'openapi-fetch'

import { PUBLIC_API_URL } from '@/lib/constants'
import type { paths } from './generated/schema'

type ApiClientOptions = {
  /** The API origin, without `/api/v1`: the generated paths already include it. */
  baseUrl: string
}

/** The method and path pattern of each answered call, so an error report names the endpoint (spec M7-03 AC-3). */
const routes = new WeakMap<Response, string>()

/** `GET /api/v1/admin/trips/{id}` for a response of the generated client, or undefined. */
export const routeOf = (response: Response) => routes.get(response)

export function createApiClient({ baseUrl }: ApiClientOptions) {
  const client = createClient<paths>({
    baseUrl,
    // Look up fetch on every call, so test interceptors and polyfills set up
    // after this module loads are still used.
    fetch: (request) => globalThis.fetch(request),
  })
  client.use({
    onResponse: ({ request, response, schemaPath }) => {
      routes.set(response, `${request.method} ${schemaPath}`)
    },
  })
  return client
}

export const apiClient = createApiClient({ baseUrl: PUBLIC_API_URL })

/**
 * Logged-in browser calls (spec M2-00 AC-3): `/api/v1/*` on the page's own origin, which Next.js rewrites to the API,
 * so the browser sends the session cookie. Browser only; server code uses `getCurrentUser()` or `apiClient`.
 */
export const sessionApiClient = createApiClient({
  baseUrl: typeof window === 'undefined' ? '' : window.location.origin,
})
