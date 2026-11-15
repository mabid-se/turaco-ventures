import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { server } from '@/test/msw/server'
import { authClient } from './auth-client'

describe('authClient (spec M2-00 AC-2)', () => {
  it("reads the session from the page's own origin", async () => {
    const urls: string[] = []
    server.use(
      http.get('*/api/auth/get-session', ({ request }) => {
        urls.push(request.url)
        return HttpResponse.json(null)
      }),
    )

    await authClient.getSession()

    expect(urls).toEqual([`${window.location.origin}/api/auth/get-session`])
  })

  it('returns null when signed out', async () => {
    server.use(http.get(`${window.location.origin}/api/auth/get-session`, () => HttpResponse.json(null)))

    const { data, error } = await authClient.getSession()

    expect(data).toBeNull()
    expect(error).toBeNull()
  })
})
