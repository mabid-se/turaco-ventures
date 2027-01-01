import 'server-only'

import { env } from '@/env'

import { createApiClient } from './client'

/** The website's server asks the API at its own address, which no browser file may hold (spec M9-09 AC-10). */
export const apiClient = createApiClient({ baseUrl: env.NEXT_PUBLIC_API_URL })
