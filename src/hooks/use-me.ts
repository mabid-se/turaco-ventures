'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { authClient } from '@/lib/auth-client'
import { useQuery } from '@tanstack/react-query'

export type Me = components['schemas']['MeResponseDto']

export const ME_QUERY_KEY = ['me'] as const
const ME_STALE_TIME = 5 * 60_000

/** The signed-in user through the rewrite, or null when signed out (401). Other failures throw. */
export async function fetchMe(): Promise<Me | null> {
  try {
    return await apiRequest(() => sessionApiClient.GET('/api/v1/me'))
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

/**
 * Better Auth's session first (200 `null` when signed out), then `GET /me` only with a session, so a signed-out visit
 * causes no 401 in the browser console or the API logs (spec M2-01 AC-9).
 */
export async function fetchMeIfSignedIn(): Promise<Me | null> {
  const { data, error } = await authClient.getSession()
  if (error) throw error
  return data ? fetchMe() : null
}

/**
 * The user for the public header (spec M2-01 AC-9). One call per visit (five-minute stale time); a failure is retried
 * once and then shows the signed-out header, so the public site keeps working when the API is down.
 */
export function useMe() {
  const query = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: fetchMeIfSignedIn,
    staleTime: ME_STALE_TIME,
    retry: (failureCount) => failureCount < 1,
    retryDelay: 300,
  })
  return { user: query.data ?? null, isLoading: query.isPending }
}
