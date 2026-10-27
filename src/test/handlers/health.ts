import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'

const healthUrl = apiUrl('/api/v1/health')

export const healthyResponse = {
  status: 'ok',
  database: 'up',
  timestamp: '2026-10-28T09:30:00.000Z',
} satisfies components['schemas']['HealthResponseDto']

export const healthHandlers = [http.get(healthUrl, () => HttpResponse.json(healthyResponse))]

/** The API's 503 when the database probe fails (standard error shape). */
export const healthDownHandler = http.get(healthUrl, () =>
  HttpResponse.json({ statusCode: 503, message: 'Service unavailable', errors: [] }, { status: 503 }),
)

/** The fetch rejects, as it does offline or when the API is not running. */
export const healthNetworkErrorHandler = http.get(healthUrl, () => HttpResponse.error())
