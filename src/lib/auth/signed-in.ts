import 'server-only'

import { redirect } from 'next/navigation'

import { getCurrentUser } from '@/lib/api/me'
import { landingPath } from '.'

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
