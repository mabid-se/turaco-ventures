'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { ADMIN_PAGE_LINK, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export const ADMIN_DASHBOARD_QUERY_KEY = ['admin', 'dashboard'] as const
export const NEWEST_LEADS_QUERY_KEY = ['admin', 'leads', 'newest'] as const

const NEWEST_LEADS_SIZE = 5

/**
 * The dashboard's "New leads" and "Open quotations" counts (spec M4-08 AC-10) and five newest leads, both scoped to the person by the API (spec M2-04). One
 * status for the two, so either failure shows the one alert (AC-7), and a 401 sends the person to sign in again.
 * Stale data is asked again on mount and window focus (Q2 A, TanStack Query's defaults).
 */
export function useAdminDashboard() {
  const router = useRouter()
  const counts = useQuery({
    queryKey: ADMIN_DASHBOARD_QUERY_KEY,
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/dashboard')),
  })
  const leads = useQuery({
    queryKey: NEWEST_LEADS_QUERY_KEY,
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/leads', { params: { query: { page: 1, pageSize: NEWEST_LEADS_SIZE } } }),
      ),
  })

  const signedOut = [counts.error, leads.error].some((error) => error instanceof ApiError && error.isUnauthorized)
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, ADMIN_PAGE_LINK))
  }, [signedOut, router])

  const retry = () => {
    void counts.refetch()
    void leads.refetch()
  }

  if (counts.isError || leads.isError) return { status: 'error' as const, retry }
  if (!counts.data || !leads.data) return { status: 'loading' as const, retry }
  const { newLeads, openQuotations, upcomingTripRuns } = counts.data
  return { status: 'ready' as const, newLeads, openQuotations, upcomingTripRuns, leads: leads.data.data, retry }
}

/**
 * The "Upcoming trip runs" count alone (spec M6-01 AC-12), for the roles without leads: the same request and cache as
 * the counts above; a 401 sends the person to sign in again.
 */
export function useUpcomingTripRuns() {
  const router = useRouter()
  const counts = useQuery({
    queryKey: ADMIN_DASHBOARD_QUERY_KEY,
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/dashboard')),
    select: (answer) => answer.upcomingTripRuns,
  })
  const signedOut = counts.error instanceof ApiError && counts.error.isUnauthorized
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, ADMIN_PAGE_LINK))
  }, [signedOut, router])
  return counts
}
