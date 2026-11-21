/**
 * The incoming request for server pages under test (spec M2-01c). A page test replaces `next/headers` with this module
 * (`vi.mock('next/headers', () => import('@/test/server-request'))`) and sets the browser's cookie per test.
 */
let cookie = ''

export const SESSION_COOKIE = 'better-auth.session_token=abc.signed'

export const setRequestCookie = (value: string) => {
  cookie = value
}

export const headers = async () => new Headers(cookie ? { cookie } : {})

/** Where a server page's `redirect()` sends the person, or null when the page renders. */
export const redirectTarget = (page: Promise<unknown>) =>
  page.then(
    () => null,
    (error: { digest?: string }) => {
      if (!error.digest?.startsWith('NEXT_REDIRECT;')) throw error
      return error.digest.split(';')[2]
    },
  )
