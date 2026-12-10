'use client'

import { useQuery } from '@tanstack/react-query'

import { MY_ITINERARIES_KEY } from '@/hooks/use-account-overview'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'

/** Every booked trip with all its days, in one call (spec M5-03 assumption: at most 50). */
const ALL = { page: 1, pageSize: 50 }

/**
 * The customer's booked trips (spec M5-03 AC-1, AC-4), under the overview's key; the API orders them (upcoming, past,
 * undated) and each holds its whole plan, so opening one needs no second call.
 */
export function useMyTrips() {
  const trips = useQuery({
    queryKey: [...MY_ITINERARIES_KEY, ALL],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/itineraries', { params: { query: ALL } })),
  })
  useSignInOn([trips.error])
  return trips
}
