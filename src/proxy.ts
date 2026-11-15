import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Optimistic sign-in check for `/admin` and `/account` (spec M2-00 AC-7; Next.js 16 renamed middleware.ts to proxy.ts).
 * It only looks for the Better Auth session cookie: the layouts check the user and role through `getCurrentUser()`,
 * and the API is the real gatekeeper.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next()

  const { pathname, search } = request.nextUrl
  const login = new URL('/login', request.url)
  login.searchParams.set('next', `${pathname}${search}`)
  return NextResponse.redirect(login)
}

export const config = { matcher: ['/admin/:path*', '/account/:path*'] }
