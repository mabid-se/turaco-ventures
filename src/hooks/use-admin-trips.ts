'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { type ContentQuery, useContentCreators, useContentList } from '@/hooks/use-content-list'
import { useItemByAddress } from '@/hooks/use-item-by-address'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components, operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import type { TripChanges } from '@/lib/trip-form'
import { TRIP_CHIPS, type TripDetail } from '@/lib/trips-admin'

type CreateTrip = components['schemas']['CreateTripDto']
type ListQuery = operations['listAdminTrips']['parameters']['query']

/** Every trip query starts with this key, so one invalidation refreshes the lists, counts and pages. */
export const TRIPS_QUERY_KEY = ['admin', 'trips'] as const
export const tripDetailKey = (id: string) => [...TRIPS_QUERY_KEY, 'detail', id]

const fetchPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips', { params: { query: query as ListQuery } }))

/** The trips list (spec M3-06 AC-1, AC-2). */
export const useTripList = (initial: ContentListState<typeof TRIP_CHIPS>) =>
  useContentList({ queryKey: TRIPS_QUERY_KEY, chips: TRIP_CHIPS, initial, fetchPage })

/** Who added a trip, for the list's "Added by" chip (spec M3-10). */
export const useTripCreators = () =>
  useContentCreators(TRIPS_QUERY_KEY, () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips/creators')))

/** The active destinations, published or not, for the Destinations picker (spec M3-06 AC-4; 50, the API's page). */
export function useTripDestinations() {
  const destinations = useQuery({
    queryKey: ['admin', 'destinations', 'trip-options'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/destinations', { params: { query: { page: 1, pageSize: 50 } } }),
      ),
    select: (answer) => answer.data.map(({ id, name, isPublished }) => ({ id, name, isPublished })),
  })
  useSignInOn([destinations.error])
  return destinations
}

/**
 * The leads inbox's Trip chip (spec M4-08 AC-9): the active trips A to Z, published or not (the API's first 50).
 * A failure is shown on the chip with "Try again"; the list still works.
 */
export function useTripOptions() {
  const trips = useQuery({
    queryKey: [...TRIPS_QUERY_KEY, 'lead-filter-options'],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips', { params: { query: { page: 1, pageSize: 50 } } })),
    select: (answer) =>
      answer.data.map(({ id, title }) => ({ id, title })).sort((a, b) => a.title.localeCompare(b.title)),
    staleTime: 5 * 60 * 1000,
  })
  return { trips: trips.data ?? [], failed: trips.isError, retry: () => void trips.refetch() }
}

/** One trip with its photos and departures (spec M3-06 AC-7). */
export function useTrip(address: string) {
  const trip = useItemByAddress({
    address,
    keyOf: tripDetailKey,
    fetchItem: (id) => apiRequest(() => sessionApiClient.GET('/api/v1/admin/trips/{id}', { params: { path: { id } } })),
    idOf: (item) => item.id,
    readableOf: (item) => item.slug,
  })
  useSignInOn([trip.error])
  return trip
}

/** "Add trip" (spec M3-06 AC-3): the answer becomes the new page's data, and the lists are asked again. */
export function useCreateTrip() {
  const client = useQueryClient()
  const create = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: (body: CreateTrip) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/trips', { body })),
    onSuccess: (trip) => {
      client.setQueryData(tripDetailKey(trip.id), trip)
    },
  })
  useSignInOn([create.error])
  return create
}

/** Saves changed Details (spec M3-06 AC-5); the answer becomes the trip, and the lists are asked again. */
export function useUpdateTrip(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: (body: TripChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/trips/{id}', { params: { path: { id } }, body })),
    onSuccess: (trip: TripDetail) => {
      client.setQueryData(tripDetailKey(id), trip)
    },
  })
  useSignInOn([update.error])
  return update
}

/** Archives a trip (spec M3-06 AC-9); its page is dropped, not asked again, and the lists are asked again. */
export function useArchiveTrip(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/trips/{id}', { params: { path: { id } } })),
    onSuccess: () => {
      client.removeQueries({ queryKey: tripDetailKey(id) })
    },
  })
  useSignInOn([archive.error])
  return archive
}
