'use client'

import { apiRequest, sessionApiClient } from '@/lib/api'
import type { QuoteDeparture, QuoteTrip } from '@/lib/quote-page'
import { useQuery } from '@tanstack/react-query'

export type DeparturesStatus = 'none' | 'loading' | 'ready' | 'failed'

const NO_DEPARTURES: QuoteDeparture[] = []

/**
 * The chosen trip's departures for the quote form (spec M1-06 AC-4): loaded in the browser from the trip detail, only
 * for a `scheduled` or `both` trip, once per trip for the visit. `none` means the trip has no fixed dates to choose.
 */
export function useTripDepartures(trip: Pick<QuoteTrip, 'slug' | 'type'> | null) {
  const hasDates = trip !== null && trip.type !== 'flexible'
  const query = useQuery({
    queryKey: ['public-trip', trip?.slug],
    queryFn: async () => {
      const result = await apiRequest(() =>
        sessionApiClient.GET('/api/v1/public/trips/{slug}', { params: { path: { slug: trip!.slug } } }),
      )
      return result.data.departures
    },
    enabled: hasDates,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  })

  if (!hasDates) return { status: 'none' as DeparturesStatus, departures: NO_DEPARTURES }
  const status: DeparturesStatus = { pending: 'loading', error: 'failed', success: 'ready' }[
    query.status
  ] as DeparturesStatus
  return { status, departures: query.data ?? NO_DEPARTURES }
}
