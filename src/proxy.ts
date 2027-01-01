import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

import { PROXY_SECRET_MIN_LENGTH } from '@/env'
import { CURRENT_PATH_HEADER } from '@/lib/auth'
import { MAINTENANCE_PAGE_LINK, MAINTENANCE_RETRY_AFTER_SECONDS } from '@/lib/constants'
import { contentSecurityPolicy, isStrictPage } from '@/lib/content-security-policy'
import { isMaintenanceOn } from '@/lib/utils'
import { CONSENT_REGION_COUNTRIES, REGION_COOKIE } from '@/lib/visits'

/** The signed-in areas the cookie check guards; `/administrator` is not one of them. */
const SIGNED_IN_AREA = /^\/(admin|account)(\/|$)/
/** The calls the next.config rewrite passes to the API (`src/lib/api/rewrites.ts`). */
const API_CALL = /^\/api\/(auth|v1)(\/|$)/
const POLICY_HEADER = 'content-security-policy'
const isDevelopment = process.env.NODE_ENV === 'development'
/** The header contract of API spec M2-12. */
const CLIENT_IP_HEADER = 'x-turaco-client-ip'
const PROXY_SECRET_HEADER = 'x-turaco-proxy-secret'

/**
 * An API call goes on with the visitor's address and the secret shared with the API (spec M7-11), so sign-ins,
 * visits, rate limits and IP blocks see the visitor, not Render's own address. Vercel sets `x-real-ip` and
 * `x-forwarded-for` itself. Whatever the visitor sent in the two headers is dropped; without an address or a long
 * enough secret neither is sent, and the API falls back (AC-3, AC-4).
 */
function withClientAddress(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.delete(CLIENT_IP_HEADER)
  headers.delete(PROXY_SECRET_HEADER)
  const secret = process.env.WEB_PROXY_SECRET ?? ''
  const address = (request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0])?.trim()
  if (address && secret.length >= PROXY_SECRET_MIN_LENGTH) {
    headers.set(CLIENT_IP_HEADER, address)
    headers.set(PROXY_SECRET_HEADER, secret)
  }
  return NextResponse.next({ request: { headers } })
}

/**
 * Marks a visitor from the privacy choice countries with a small cookie the banner reads (spec M7-10 AC-1), and clears
 * the mark when they are elsewhere. Pages stay served from cache (M7-02): only this answer carries the cookie. Vercel
 * names the country; local development has none, so nobody is asked there.
 */
function withRegion(request: NextRequest, response: NextResponse) {
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase() ?? ''
  const inRegion = CONSENT_REGION_COUNTRIES.includes(country)
  const marked = request.cookies.has(REGION_COOKIE)
  const secure = request.nextUrl.protocol === 'https:'
  if (inRegion && !marked) response.cookies.set(REGION_COOKIE, '1', { path: '/', sameSite: 'lax', secure })
  if (!inRegion && marked) response.cookies.set(REGION_COOKIE, '', { path: '/', maxAge: 0 })
  return response
}

/**
 * The page's answer with its script rule (spec M9-08 AC-1). A strict page gets a new code per request; Next reads it
 * from the request's own header and puts it on our scripts. A public page's request stays as it is: it is cached (AC-8).
 */
function withScriptRule(request: NextRequest, headers = new Headers(request.headers)) {
  if (!isStrictPage(request.nextUrl.pathname)) {
    const response = NextResponse.next()
    response.headers.set(POLICY_HEADER, contentSecurityPolicy({ isDevelopment }))
    return response
  }
  const policy = contentSecurityPolicy({ nonce: btoa(crypto.randomUUID()), isDevelopment })
  headers.set(POLICY_HEADER, policy)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set(POLICY_HEADER, policy)
  return response
}

/**
 * Runs before every page and API call (Next.js 16 renamed middleware.ts to proxy.ts).
 * 1. Maintenance (spec M7-04 AC-6, AC-7, Q2 A): with `MAINTENANCE_MODE=on`, every request, staff included, gets the
 *    maintenance page with 503 and a one-hour Retry-After, so search engines keep the site listed.
 * 2. Optimistic sign-in check for `/admin` and `/account` (spec M2-00 AC-7): it only looks for the Better Auth session
 *    cookie; the layouts check the user and role through `getCurrentUser()`, and the API is the real gatekeeper. With a
 *    cookie it passes the page path on, so a layout that finds the session stale can still send the person to
 *    `/login?next=` (spec M2-03 AC-1).
 * 3. API calls carry the visitor's address to the API (spec M7-11).
 * 4. Pages mark a visitor the privacy choice asks (spec M7-10).
 * 5. Every page carries the rule of what the browser may run (spec M9-08).
 */
export function proxy(request: NextRequest) {
  if (isMaintenanceOn()) {
    return NextResponse.rewrite(new URL(MAINTENANCE_PAGE_LINK, request.url), {
      status: 503,
      headers: {
        'Retry-After': String(MAINTENANCE_RETRY_AFTER_SECONDS),
        [POLICY_HEADER]: contentSecurityPolicy({ isDevelopment }),
      },
    })
  }

  const { pathname, search } = request.nextUrl
  if (API_CALL.test(pathname)) return withClientAddress(request)
  if (!SIGNED_IN_AREA.test(pathname)) return withRegion(request, withScriptRule(request))

  if (getSessionCookie(request)) {
    const headers = new Headers(request.headers)
    headers.set(CURRENT_PATH_HEADER, `${pathname}${search}`)
    return withRegion(request, withScriptRule(request, headers))
  }

  const login = new URL('/login', request.url)
  login.searchParams.set('next', `${pathname}${search}`)
  return NextResponse.redirect(login)
}

// Every page and API call; never build files (`/_next/`) or public files (any path with a dot, such as /sw.js).
// The strict areas hold no files, so there a dot changes nothing (spec M9-08 AC-1).
export const config = { matcher: ['/((?!_next/|.*\\..*).*)', '/admin/:path*', '/account/:path*', '/q/:path*'] }
