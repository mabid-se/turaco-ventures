'use client'

import { tripDetailKey } from '@/hooks/use-admin-trips'
import { hotelDetailKey } from '@/hooks/use-hotels'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import { useQuery } from '@tanstack/react-query'

/** The API's largest page: the pickers offer the first 50 of each, A to Z or by sort order, and search them. */
const FIRST_PAGE = { page: 1, pageSize: 50 }

/**
 * The builder's lists (spec M4-03 Q2 A): every trip, hotel and vehicle that is not archived, published or not. Without
 * `archived`, the admin lists answer the active items only.
 */
export function useQuotationPickers() {
  const trips = useQuery({
    queryKey: ['admin', 'trips', 'quotation-options'],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips', { params: { query: FIRST_PAGE } })),
    select: (page) => page.data,
  })
  const hotels = useQuery({
    queryKey: ['admin', 'hotels', 'quotation-options'],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/hotels', { params: { query: FIRST_PAGE } })),
    select: (page) => page.data,
  })
  const vehicles = useQuery({
    queryKey: ['admin', 'vehicles', 'quotation-options'],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/vehicles', { params: { query: FIRST_PAGE } })),
    select: (page) => page.data,
  })
  useSignInOn([trips.error, hotels.error, vehicles.error])
  return { trips: trips.data ?? [], hotels: hotels.data ?? [], vehicles: vehicles.data ?? [] }
}

export type QuotationPickers = ReturnType<typeof useQuotationPickers>

/** A picked trip with its departures; nothing is asked before a trip is picked. */
export function usePickedTrip(id: string) {
  const trip = useQuery({
    queryKey: tripDetailKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips/{id}', { params: { path: { id } } })),
    enabled: Boolean(id),
  })
  useSignInOn([trip.error])
  return trip.data ?? null
}

/** A picked hotel with its room types; nothing is asked before a hotel is picked. */
export function usePickedHotel(id: string) {
  const hotel = useQuery({
    queryKey: hotelDetailKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/hotels/{id}', { params: { path: { id } } })),
    enabled: Boolean(id),
  })
  useSignInOn([hotel.error])
  return hotel.data ?? null
}
