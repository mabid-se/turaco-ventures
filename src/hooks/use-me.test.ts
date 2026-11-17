import { waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { sessionHandler } from '@/test/handlers/auth'
import { customerUser, sessionMeHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'
import { useMe } from './use-me'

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
