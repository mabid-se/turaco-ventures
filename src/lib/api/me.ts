import 'server-only'

import { getSessionCookie } from 'better-auth/cookies'
import { headers } from 'next/headers'
import { cache } from 'react'

import { apiClient } from './client'
import { ApiError } from './errors'
import type { components } from './generated/schema'
import { apiRequest } from './request'

/** The signed-in user from `GET /me`, with the role the layouts read (spec M2-00). */
export type CurrentUser = components['schemas']['MeResponseDto']
export type Role = CurrentUser['role']

/** Better Auth's cookies, with the `__Secure-` prefix it adds when the API's BETTER_AUTH_URL is https. */
const AUTH_COOKIE = /^(__Secure-)?better-auth\./

/** Only the Better Auth cookies of the incoming request; theme or analytics cookies never go to the API. */
function authCookies(requestHeaders: Headers): string {
  return (requestHeaders.get('cookie') ?? '')
    .split(';')
    .map((pair) => pair.trim())
    .filter((pair) => AUTH_COOKIE.test(pair))
    .join('; ')
}

/**
 * The signed-in user for these request headers (spec M2-00 AC-4 to AC-6). Server to server, so the API URL is called
 * directly with the session cookie forwarded. No session cookie or a 401 is "signed out" (null); any other failure
 * throws, so the route's error page shows instead of a false sign-out and a login redirect loop.
 */
export async function loadCurrentUser(requestHeaders: Headers): Promise<CurrentUser | null> {
  if (!getSessionCookie(requestHeaders)) return null
  try {
    return await apiRequest(() =>
      apiClient.GET('/api/v1/me', { headers: { cookie: authCookies(requestHeaders) }, cache: 'no-store' }),
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    const status = error instanceof ApiError ? error.status : 'unknown'
    console.error(`[api] getMe failed (status ${status})`)
    throw error
  }
}

/** The signed-in user for the current request, fetched once per server render. */
export const getCurrentUser = cache(async () => loadCurrentUser(await headers()))
