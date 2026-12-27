'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { type ReportRange, reportCsvName, reportSearch } from '@/lib/reports'
import { saveFile } from '@/lib/utils'

// The trip runs report (spec M6-06 Data and transaction behavior): read only, one key per range; the range is kept in
// the URL, replacing the history entry, so a link opens the same report.

/**
 * AC-2: the picker's value and the last whole range. A cleared picker keeps the report on screen; the report asks
 * again only once both days are set.
 */
export function useReportRange(initial: ReportRange) {
  const [value, setValue] = useState(initial)
  const [range, setRange] = useState(initial)
  const change = (next: ReportRange) => {
    setValue(next)
    if (!next.from || !next.to) return
    setRange(next)
    window.history.replaceState(null, '', `${window.location.pathname}${reportSearch(next)}`)
  }
  return { value, range, change }
}

/** AC-3 to AC-9: the report of the range; a 400 keeps the API's message ("The range can be at most 366 days"). */
export function useTripRunsReport(range: ReportRange) {
  const report = useQuery({
    queryKey: ['admin', 'reports', 'trip-runs', range],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/reports/trip-runs', { params: { query: range } })),
  })
  useSignInOn([report.error])
  const retry = () => void report.refetch()
  const { error } = report
  if (error instanceof ApiError && error.status === 400) return { status: 'refused' as const, message: error.message }
  if (report.isError) return { status: 'error' as const, retry }
  if (!report.data) return { status: 'loading' as const }
  return { status: 'ready' as const, report: report.data }
}

/** AC-10: the API's CSV of the range, one request per press, saved as `trip-runs-<from>-to-<to>.csv`. */
export function useTripRunsReportCsv() {
  const download = useMutation({
    meta: { savesNothing: true },
    mutationFn: async (range: ReportRange) => {
      const csv = await apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/reports/trip-runs.csv', { params: { query: range }, parseAs: 'blob' }),
      )
      saveFile(csv, reportCsvName(range))
    },
  })
  useSignInOn([download.error])
  return download
}
