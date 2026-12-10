import { act, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { sessionHandler } from '@/test/handlers/auth'
import { customerUser, pageUrl, sessionMeHandler } from '@/test/handlers/me'
import { quoteRequestBody as BODY } from '@/test/handlers/listings'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'
import { apiClient, sessionApiClient } from '@/lib/api'
import { useQuoteRequest } from './use-quote-request'
import { usePublicApi, useMe } from './use-me'

describe('useMe (spec M2-01 AC-9)', () => {
  it("reads the signed-in user from GET /me on the page's own origin", async () => {
    const me = sessionMeHandler(() => HttpResponse.json(customerUser))
    server.use(sessionHandler(true).handler, me.handler)

    const { result } = renderHookWithQuery(() => useMe())

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.user).toEqual(customerUser))
    expect(me.requests[0]?.url).toBe(`${window.location.origin}/api/v1/me`)
  })

  it('asks no further without a session, so a signed-out visit logs no 401', async () => {
    const session = sessionHandler(false)
    const me = sessionMeHandler()
    server.use(session.handler, me.handler)

    const { result } = renderHookWithQuery(() => useMe())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.user).toBeNull()
    expect(session.requests).toHaveLength(1)
    expect(me.requests).toHaveLength(0)
  })

  it('returns null on 401 without retrying', async () => {
    const me = sessionMeHandler()
    server.use(sessionHandler(true).handler, me.handler)

    const { result } = renderHookWithQuery(() => useMe())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.user).toBeNull()
    expect(me.requests).toHaveLength(1)
  })

  it('returns null when the API fails, after one retry', async () => {
    const me = sessionMeHandler(() => new HttpResponse(null, { status: 500 }))
    server.use(sessionHandler(true).handler, me.handler)

    const { result } = renderHookWithQuery(() => useMe())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.user).toBeNull()
    expect(me.requests).toHaveLength(2)
  })
})

describe('usePublicApi (spec M5-02 AC-8)', () => {
  it("sends a signed-in customer's public form through the page's origin, with the session", async () => {
    server.use(sessionHandler(true).handler, sessionMeHandler(() => HttpResponse.json(customerUser)).handler)
    const { result } = renderHookWithQuery(() => usePublicApi())

    expect(await result.current()).toBe(sessionApiClient)
  })

  it("lets useQuoteRequest send a signed-in customer's request through the page's origin", async () => {
    const sent: Request[] = []
    server.use(
      sessionHandler(true).handler,
      sessionMeHandler(() => HttpResponse.json(customerUser)).handler,
      http.post(pageUrl('/api/v1/public/quote-requests'), ({ request }) => {
        sent.push(request)
        return HttpResponse.json(
          { data: { leadId: '0e1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b', requestType: 'transport' } },
          { status: 201 },
        )
      }),
    )
    const { result } = renderHookWithQuery(() => useQuoteRequest())

    let outcome: Awaited<ReturnType<typeof result.current.send>> = null
    await act(async () => {
      outcome = await result.current.send(BODY)
    })

    expect(outcome).toEqual({ kind: 'sent', addOnNote: null })
    expect(sent).toHaveLength(1)
  })

  it('sends a guest straight to the API, as before', async () => {
    const { result } = renderHookWithQuery(() => usePublicApi())

    expect(await result.current()).toBe(apiClient)
  })

  it('sends as a guest when the session cannot be read', async () => {
    server.use(http.get(pageUrl('/api/auth/get-session'), () => HttpResponse.error()))
    const { result } = renderHookWithQuery(() => usePublicApi())

    expect(await result.current()).toBe(apiClient)
  })
})
