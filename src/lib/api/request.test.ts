import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { apiUrl } from '@/test/handlers/api-url'
import { healthDownHandler, healthNetworkErrorHandler, healthyResponse } from '@/test/handlers/health'
import { server } from '@/test/msw/server'
import { apiClient } from './server-client'
import { ApiError, FALLBACK_MESSAGE, NETWORK_MESSAGE } from './errors'
import { apiRequest } from './request'

function getHealth() {
  return apiRequest(() => apiClient.GET('/api/v1/health'))
}

describe('apiRequest', () => {
  it('returns data for a successful response', async () => {
    await expect(getHealth()).resolves.toEqual(healthyResponse)
  })

  it('throws an ApiError with the API message for an error response', async () => {
    server.use(healthDownHandler)

    const error = await getHealth().catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind: 'http', status: 503, message: 'Service unavailable' })
  })

  it('throws the fallback message for a body that is not the standard shape', async () => {
    server.use(
      http.get(apiUrl('/api/v1/health'), () =>
        HttpResponse.html('<html><body>502 Bad Gateway</body></html>', { status: 502 }),
      ),
    )

    await expect(getHealth()).rejects.toMatchObject({ status: 502, message: FALLBACK_MESSAGE })
  })

  it('throws the fallback message for an empty error body', async () => {
    server.use(http.get(apiUrl('/api/v1/health'), () => new HttpResponse(null, { status: 500 })))

    await expect(getHealth()).rejects.toMatchObject({ status: 500, message: FALLBACK_MESSAGE })
  })

  it('keeps the request id, method and path pattern of a failed call (spec M7-03 AC-3, AC-5)', async () => {
    server.use(
      http.get(apiUrl('/api/v1/health'), () =>
        HttpResponse.json(
          { statusCode: 503, message: 'Service unavailable', errors: [] },
          { status: 503, headers: { 'x-request-id': 'req-123' } },
        ),
      ),
    )

    await expect(getHealth()).rejects.toMatchObject({
      requestId: 'req-123',
      route: 'GET /api/v1/health',
      fromApi: true,
    })
  })

  it('has no request id when the header is missing, and marks a body that is not the API shape (spec M7-03 AC-5)', async () => {
    server.use(http.get(apiUrl('/api/v1/health'), () => HttpResponse.html('<html>502</html>', { status: 502 })))

    const error = await getHealth().catch((caught: unknown) => caught)

    expect(error).toMatchObject({ requestId: undefined, route: 'GET /api/v1/health', fromApi: false })
  })

  it('maps a rejected fetch to a network error', async () => {
    server.use(healthNetworkErrorHandler)

    await expect(getHealth()).rejects.toMatchObject({
      kind: 'network',
      status: 0,
      message: NETWORK_MESSAGE,
    })
  })
})
