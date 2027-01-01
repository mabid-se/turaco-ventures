import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { salesUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { sessionApiClient } from './client'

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
