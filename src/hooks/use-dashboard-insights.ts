'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { ADMIN_PAGE_LINK, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { insightsSearch, type InsightsPeriod, isPeriodTooLong, parseInsightsPeriod } from '@/lib/insights'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export const INSIGHTS_QUERY_KEY = ['admin', 'dashboard', 'insights'] as const

const insightsQuery = (period: InsightsPeriod | null, enabled = true) => ({
  queryKey: [...INSIGHTS_QUERY_KEY, period?.from ?? '', period?.to ?? ''],
  queryFn: () =>
    apiRequest(() => sessionApiClient.GET('/api/v1/admin/dashboard/insights', { params: { query: period ?? {} } })),
  enabled,
})

const isStatus = (error: unknown, status: number) => error instanceof ApiError && error.status === status

/**
 * The dashboard insights (spec M4-08 AC-2, AC-7, AC-8): one query per period, kept in the address (`from`, `to`; none
 * is this month). A period over 24 months is refused before asking; an API 400 shows the last good numbers.
 * A 401 sends the person to sign in again.
 */
export function useDashboardInsights(initial: InsightsPeriod | null) {
  const router = useRouter()
  const [state, setState] = useState({ period: initial, good: initial, tooLong: false })
  const { period, good } = state

  useEffect(() => {
    const restore = () => {
      const next = parseInsightsPeriod(new URLSearchParams(window.location.search))
      setState({ period: next, good: next, tooLong: false })
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const asked = useQuery(insightsQuery(period))
  const badPeriod = isStatus(asked.error, 400)
  const fallback = useQuery(insightsQuery(good, badPeriod))
  const shown = badPeriod ? fallback : asked

  const signedOut = isStatus(asked.error, 401)
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, ADMIN_PAGE_LINK))
  }, [signedOut, router])

  const choose = (next: InsightsPeriod | null) => {
    if (next && isPeriodTooLong(next)) return setState({ ...state, tooLong: true })
    setState({ period: next, good: asked.data ? period : good, tooLong: false })
    window.history.pushState(null, '', `${window.location.pathname}${insightsSearch(next)}`)
  }
  const retry = () => void shown.refetch()
  const periodError = state.tooLong || badPeriod

  if (isStatus(shown.error, 403)) return { status: 'forbidden' as const, period, periodError, choose, retry }
  if (shown.isError) return { status: 'error' as const, period, periodError, choose, retry }
  if (!shown.data) return { status: 'loading' as const, period, periodError, choose, retry }
  return { status: 'ready' as const, answer: shown.data, period, periodError, choose, retry }
}

export type DashboardInsights = ReturnType<typeof useDashboardInsights>
