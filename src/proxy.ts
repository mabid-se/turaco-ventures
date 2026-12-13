import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

import { CURRENT_PATH_HEADER } from '@/lib/auth'
import { MAINTENANCE_PAGE_LINK, MAINTENANCE_RETRY_AFTER_SECONDS } from '@/lib/constants'
import { isMaintenanceOn } from '@/lib/utils'

/** The signed-in areas the cookie check guards; `/administrator` is not one of them. */
const SIGNED_IN_AREA = /^\/(admin|account)(\/|$)/

/**
 * Runs before every page and API call (Next.js 16 renamed middleware.ts to proxy.ts).
 * 1. Maintenance (spec M7-04 AC-6, AC-7, Q2 A): with `MAINTENANCE_MODE=on`, every request, staff included, gets the
 *    maintenance page with 503 and a one-hour Retry-After, so search engines keep the site listed.
 * 2. Optimistic sign-in check for `/admin` and `/account` (spec M2-00 AC-7): it only looks for the Better Auth session
 *    cookie; the layouts check the user and role through `getCurrentUser()`, and the API is the real gatekeeper. With a
 *    cookie it passes the page path on, so a layout that finds the session stale can still send the person to
 *    `/login?next=` (spec M2-03 AC-1).
 */
export function proxy(request: NextRequest) {
  if (isMaintenanceOn()) {
    return NextResponse.rewrite(new URL(MAINTENANCE_PAGE_LINK, request.url), {
      status: 503,
      headers: { 'Retry-After': String(MAINTENANCE_RETRY_AFTER_SECONDS) },
    })
  }

  const { pathname, search } = request.nextUrl
  if (!SIGNED_IN_AREA.test(pathname)) return NextResponse.next()

  if (getSessionCookie(request)) {
    const headers = new Headers(request.headers)
    headers.set(CURRENT_PATH_HEADER, `${pathname}${search}`)
    return NextResponse.next({ request: { headers } })
  }

  const login = new URL('/login', request.url)
  login.searchParams.set('next', `${pathname}${search}`)
  return NextResponse.redirect(login)
}

// Every page and API call; never build files (`/_next/`) or public files (any path with a dot, such as /sw.js).
export const config = { matcher: ['/((?!_next/|.*\\..*).*)'] }
