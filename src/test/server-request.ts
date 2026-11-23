/**
 * The incoming request for server pages under test (spec M2-01c). A page test replaces `next/headers` with this module
 * (`vi.mock('next/headers', () => import('@/test/server-request'))`) and sets the browser's cookie per test.
 */
let cookie = ''
let path = ''

export const SESSION_COOKIE = 'better-auth.session_token=abc.signed'

export const setRequestCookie = (value: string) => {
  cookie = value
}

/** The page path the proxy passes on in `x-turaco-path` (spec M2-03 AC-1); empty means no header. */
export const setRequestPath = (value: string) => {
  path = value
}

export const headers = async () => {
  const result = new Headers(cookie ? { cookie } : {})
  if (path) result.set('x-turaco-path', path)
  return result
}

/** The request's cookies by name, as `next/headers` `cookies()` reads them (only `get` is used). */
export const cookies = async () => {
  const pairs = cookie
    .split(';')
    .map((pair) => pair.trim().split('='))
    .filter(([name]) => name)
  return {
    get: (name: string) => {
      const found = pairs.find(([key]) => key === name)
      return found ? { name, value: found.slice(1).join('=') } : undefined
    },
  }
}

/** Where a server page's `redirect()` sends the person, or null when the page renders. */
export const redirectTarget = (page: Promise<unknown>) =>
  page.then(
    () => null,
    (error: { digest?: string }) => {
      if (!error.digest?.startsWith('NEXT_REDIRECT;')) throw error
      return error.digest.split(';')[2]
    },
  )
