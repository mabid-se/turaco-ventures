'use client'

import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'

import { tripDetailKey } from '@/hooks/use-admin-trips'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import type { DepartureChanges } from '@/lib/trip-content'
import type { TripDeparture, TripDetail } from '@/lib/trips-admin'

// The trip page's itinerary, inclusions and departure saves (spec M3-07). Each answer updates the trip in the cache.

type ItineraryRequest = components['schemas']['ReplaceTripDaysDto']
type InclusionsRequest = components['schemas']['ReplaceTripInclusionsDto']
type NewDeparture = components['schemas']['CreateDepartureDto']

const patchTrip = (client: QueryClient, id: string, change: (trip: TripDetail) => Partial<TripDetail>) =>
  client.setQueryData<TripDetail>(tripDetailKey(id), (old) => old && { ...old, ...change(old) })

/** "Save itinerary" (AC-2, AC-5): the whole list and the Day 0 switch in one `PUT`. */
export function useSaveItinerary(id: string) {
  const client = useQueryClient()
  const save = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: (body: ItineraryRequest) =>
      apiRequest(() => sessionApiClient.PUT('/api/v1/admin/trips/{id}/days', { params: { path: { id } }, body })),
    onSuccess: ({ data, startsNightBefore }) => patchTrip(client, id, () => ({ days: data, startsNightBefore })),
  })
  useSignInOn([save.error])
  return save
}

/** "Save inclusions" (AC-6): both lists in one `PUT`. */
export function useSaveInclusions(id: string) {
  const client = useQueryClient()
  const save = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: (body: InclusionsRequest) =>
      apiRequest(() => sessionApiClient.PUT('/api/v1/admin/trips/{id}/inclusions', { params: { path: { id } }, body })),
    onSuccess: ({ data }) => patchTrip(client, id, () => ({ inclusions: data })),
  })
  useSignInOn([save.error])
  return save
}

export type DepartureSave =
  { departureId: string; body: DepartureChanges } | { departureId?: never; body: NewDeparture }

const sendDeparture = (tripId: string, { departureId, body }: DepartureSave) =>
  departureId
    ? apiRequest(() =>
        sessionApiClient.PATCH('/api/v1/admin/departures/{id}', { params: { path: { id: departureId } }, body }),
      )
    : apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/trips/{id}/departures', {
          params: { path: { id: tripId } },
          body: body as NewDeparture,
        }),
      )

const withDeparture = (departures: readonly TripDeparture[], saved: TripDeparture) =>
  departures.some((item) => item.id === saved.id)
    ? departures.map((item) => (item.id === saved.id ? saved : item))
    : [...departures, saved]

/** "Save departure" (AC-8, AC-9): adds or changes one departure; the trips list's next departure is asked again. */
export function useSaveDeparture(tripId: string) {
  const client = useQueryClient()
  const save = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: (request: DepartureSave) => sendDeparture(tripId, request),
    onSuccess: (saved: TripDeparture) => {
      patchTrip(client, tripId, (trip) => ({ departures: withDeparture(trip.departures, saved) }))
    },
  })
  useSignInOn([save.error])
  return save
}
