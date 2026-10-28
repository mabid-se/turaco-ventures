import createClient from 'openapi-fetch'

import { env } from '@/env'
import type { paths } from './generated/schema'

type ApiClientOptions = {
  /** The API origin, without `/api/v1`: the generated paths already include it. */
  baseUrl: string
}

export function createApiClient({ baseUrl }: ApiClientOptions) {
  return createClient<paths>({
    baseUrl,
    // Look up fetch on every call, so test interceptors and polyfills set up
    // after this module loads are still used.
    fetch: (request) => globalThis.fetch(request),
  })
}

export const apiClient = createApiClient({ baseUrl: env.NEXT_PUBLIC_API_URL })
