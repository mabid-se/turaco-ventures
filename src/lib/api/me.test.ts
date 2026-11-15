// @vitest-environment node
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { meHandler, meUnauthorized, salesUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { ApiError } from './errors'
import { loadCurrentUser } from './me'

const SESSION = 'better-auth.session_token=abc.signed'

function withCookie(cookie: string) {
  return new Headers({ cookie })
}

function answerMe(answer?: () => Response) {
  const me = meHandler(answer)
  server.use(me.handler)
  return me.requests
}

afterEach(() => vi.restoreAllMocks())

describe('loadCurrentUser when signed in (spec M2-00 AC-4)', () => {
  it('returns the user and role from GET /me', async () => {
    answerMe()

    const user = await loadCurrentUser(withCookie(SESSION))

    expect(user).toEqual(salesUser)
    expect(user?.role).toBe('sales')
  })

  it('forwards only the Better Auth cookies', async () => {
    const requests = answerMe()

    await loadCurrentUser(withCookie(`theme=dark; ${SESSION}; better-auth.session_data=cached; _ga=GA1.1`))

    expect(requests).toHaveLength(1)
    expect(requests[0]?.headers.get('cookie')).toBe(`${SESSION}; better-auth.session_data=cached`)
  })

  it('accepts the __Secure- cookie name', async () => {
    const requests = answerMe()

    const user = await loadCurrentUser(withCookie('__Secure-better-auth.session_token=abc.signed'))

    expect(user).toEqual(salesUser)
    expect(requests[0]?.headers.get('cookie')).toBe('__Secure-better-auth.session_token=abc.signed')
  })
})

describe('loadCurrentUser when signed out (spec M2-00 AC-5)', () => {
  it('returns null without a session cookie and calls nothing', async () => {
    const requests = answerMe()

    expect(await loadCurrentUser(withCookie('theme=dark; better-auth.session_data=cached'))).toBeNull()
    expect(await loadCurrentUser(new Headers())).toBeNull()
    expect(requests).toHaveLength(0)
  })

  it('returns null when the API answers 401', async () => {
    answerMe(meUnauthorized)

    expect(await loadCurrentUser(withCookie(SESSION))).toBeNull()
  })
})

describe('loadCurrentUser when the API fails (spec M2-00 AC-6)', () => {
  it('throws ApiError on 403 and 500', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const status of [403, 500]) {
      answerMe(() => HttpResponse.json({ statusCode: status, message: 'Failed', errors: [] }, { status }))

      await expect(loadCurrentUser(withCookie(SESSION))).rejects.toMatchObject({ name: 'ApiError', status })
    }
  })

  it('throws the network error when the API is unreachable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    answerMe(() => HttpResponse.error())

    const failure = loadCurrentUser(withCookie(SESSION))

    await expect(failure).rejects.toBeInstanceOf(ApiError)
    await expect(failure).rejects.toMatchObject({ kind: 'network', status: 0 })
  })

  it('logs the operation and status without personal data', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    answerMe(() => HttpResponse.json({ statusCode: 500, message: 'Failed', errors: [] }, { status: 500 }))

    await loadCurrentUser(withCookie(SESSION)).catch(() => undefined)

    expect(log).toHaveBeenCalledTimes(1)
    expect(log).toHaveBeenCalledWith('[api] getMe failed (status 500)')
  })
})
