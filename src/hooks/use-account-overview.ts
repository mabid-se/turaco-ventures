'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { useQuery } from '@tanstack/react-query'

type Schemas = components['schemas']
export type MyItinerary = Schemas['ItineraryDto']
export type MyQuoteRow = Schemas['MyQuoteListItemDto']
export type MyBookingRequest = Schemas['BookingRequestDto']

/** The customer's lists (`/me/*`); the account pages share these keys, so a tab switch reuses the cache. */
export const MY_ITINERARIES_KEY = ['me', 'itineraries'] as const
export const MY_QUOTES_KEY = ['me', 'quotes'] as const
export const MY_BOOKING_REQUESTS_KEY = ['me', 'booking-requests'] as const

const FIRST = { page: 1, pageSize: 1 }
const PENDING = { status: 'pending' as const, page: 1, pageSize: 5 }

export type AccountOverview = {
  /** The soonest booked trip that has not started yet, or null (AC-5). */
  nextTrip: MyItinerary | null
  latestQuote: MyQuoteRow | null
  pendingRequests: MyBookingRequest[]
}

/**
 * The overview cards (spec M5-01 AC-5 to AC-10): no dashboard endpoint, so the first itinerary (upcoming first), the
 * newest quote and the pending requests. One status for all three: any failure shows the one error card.
 */
export function useAccountOverview() {
  const itineraries = useQuery({
    queryKey: [...MY_ITINERARIES_KEY, FIRST],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/itineraries', { params: { query: FIRST } })),
  })
  const quotes = useQuery({
    queryKey: [...MY_QUOTES_KEY, FIRST],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/quotes', { params: { query: FIRST } })),
  })
  const requests = useQuery({
    queryKey: [...MY_BOOKING_REQUESTS_KEY, PENDING],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/me/booking-requests', { params: { query: PENDING } })),
  })
  const all = [itineraries, quotes, requests]
  useSignInOn(all.map((query) => query.error))
  const retry = () => all.forEach((query) => void query.refetch())

  if (all.some((query) => query.isError)) return { status: 'error' as const, retry }
  if (!itineraries.data || !quotes.data || !requests.data) return { status: 'loading' as const, retry }

  const first = itineraries.data.data[0]
  const overview: AccountOverview = {
    nextTrip: first?.startDate && first.startDate >= pakistanToday() ? first : null,
    latestQuote: quotes.data.data[0] ?? null,
    pendingRequests: requests.data.data,
  }
  return { status: 'ready' as const, overview, retry }
}
