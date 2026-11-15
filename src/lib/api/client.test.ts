import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { healthyResponse } from '@/test/handlers/health'
import { salesUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { apiClient, createApiClient, sessionApiClient } from './client'

function captureHealthRequests(origin: string) {
  const urls: string[] = []
  server.use(
    http.get(`${origin}/api/v1/health`, ({ request }) => {
      urls.push(request.url)
      return HttpResponse.json(healthyResponse)
    }),
  )
  return urls
}

describe('apiClient', () => {
  it('sends GET /api/v1/health to the configured origin', async () => {
    const urls = captureHealthRequests('http://localhost:4000')

    const { data } = await apiClient.GET('/api/v1/health')

    expect(urls).toEqual(['http://localhost:4000/api/v1/health'])
    expect(data).toEqual(healthyResponse)
  })

  it('accepts a base URL with a trailing slash', async () => {
    const urls = captureHealthRequests('https://api.example.test')
    const client = createApiClient({ baseUrl: 'https://api.example.test/' })

    await client.GET('/api/v1/health')

    expect(urls).toEqual(['https://api.example.test/api/v1/health'])
  })

  it('rejects paths that are not in the generated client at compile time', () => {
    // @ts-expect-error the path is not in the generated client; typecheck fails if it ever is
    const callUnknownPath = () => apiClient.GET('/api/v1/not-a-route')

    expect(callUnknownPath).toBeTypeOf('function')
  })
})

describe('sessionApiClient (spec M2-00 AC-3)', () => {
  it("calls /api/v1 on the page's own origin with same-origin credentials", async () => {
    const requests: Request[] = []
    server.use(
      http.get('*/api/v1/me', ({ request }) => {
        requests.push(request)
        return HttpResponse.json(salesUser)
      }),
    )

    const { data } = await sessionApiClient.GET('/api/v1/me')

    expect(requests.map((request) => request.url)).toEqual([`${window.location.origin}/api/v1/me`])
    expect(requests[0]?.credentials).toBe('same-origin')
    expect(data).toEqual(salesUser)
  })
})
