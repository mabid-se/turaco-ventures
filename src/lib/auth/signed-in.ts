import 'server-only'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { getCurrentUser } from '@/lib/api/me'
import {
  type AdminArea,
  canSee,
  CURRENT_PATH_HEADER,
  FORBIDDEN_PAGE_LINK,
  isStaff,
  landingPath,
  LOGIN_PAGE_LINK,
  PROFILE_PAGE_LINK,
  withNext,
} from '.'

/**
 * The signed-in user for an auth page (spec M2-01c), asked of the API so a stale cookie counts as signed out (AC-3).
 * If the API fails, the page shows as normal instead of the error page (AC-4, Q3); `getCurrentUser()` logs the status.
 */
export async function signedInUser() {
  try {
    return await getCurrentUser()
  } catch {
    return null
  }
}

/** Sends a signed-in person from an auth page to their landing page (spec M2-01c AC-1, AC-2). */
export async function redirectIfSignedIn(next: string | null) {
  const user = await signedInUser()
  if (user) redirect(landingPath(user.role, next))
}

/**
 * The signed-in user for an `/admin`, `/account` or `/403` render (spec M2-03). Signed out, or a cookie the API no
 * longer accepts, goes to `/login` with the page as `next` (AC-1); a role outside `area` goes to `/403` (AC-2, AC-7,
 * Q1 B), so the page never renders. An API failure throws, so the error page shows instead of a false sign-out.
 */
export async function requireUser(area?: AdminArea) {
  const user = await getCurrentUser()
  if (!user) redirect(withNext(LOGIN_PAGE_LINK, (await headers()).get(CURRENT_PATH_HEADER)))
  if (area && !canSee(user.role, area)) redirect(FORBIDDEN_PAGE_LINK)
  return user
}

/**
 * The signed-in customer for a customer-only account page (spec M5-01 AC-3). Staff have no customer data (the `/me`
 * routes answer 403 to them), so they go to their profile; signed out goes to `/login`, as `requireUser`.
 */
export async function requireCustomer() {
  const user = await requireUser()
  if (isStaff(user.role)) redirect(PROFILE_PAGE_LINK)
  return user
}
