import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

import { CURRENT_PATH_HEADER } from '@/lib/auth'

/**
 * Optimistic sign-in check for `/admin` and `/account` (spec M2-00 AC-7; Next.js 16 renamed middleware.ts to proxy.ts).
 * It only looks for the Better Auth session cookie: the layouts check the user and role through `getCurrentUser()`,
 * and the API is the real gatekeeper. With a cookie it passes the page path on, so a layout that finds the session
 * stale can still send the person to `/login?next=` (spec M2-03 AC-1).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (getSessionCookie(request)) {
    const headers = new Headers(request.headers)
    headers.set(CURRENT_PATH_HEADER, `${pathname}${search}`)
    return NextResponse.next({ request: { headers } })
  }

  const login = new URL('/login', request.url)
  login.searchParams.set('next', `${pathname}${search}`)
  return NextResponse.redirect(login)
}

export const config = { matcher: ['/admin/:path*', '/account/:path*'] }
