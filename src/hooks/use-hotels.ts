'use client'

import { type ContentQuery, useContentCreators, useContentList } from '@/hooks/use-content-list'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components, operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import type { HotelChanges, RoomTypeBody } from '@/lib/hotel-form'
import { HOTEL_CHIPS, type HotelDetail } from '@/lib/hotels'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

type CreateHotel = components['schemas']['CreateHotelDto']
type ListQuery = operations['listAdminHotels']['parameters']['query']
type RateBody = components['schemas']['CreateHotelRateDto']

/** Every hotel query starts with this key, so one invalidation refreshes the lists, counts and pages. */
export const HOTELS_QUERY_KEY = ['admin', 'hotels'] as const
export const hotelDetailKey = (id: string) => [...HOTELS_QUERY_KEY, 'detail', id]

const fetchPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/hotels', { params: { query: query as ListQuery } }))

/** The hotels list (spec M3-04 AC-1, AC-2). */
export const useHotelList = (initial: ContentListState<typeof HOTEL_CHIPS>) =>
  useContentList({ queryKey: HOTELS_QUERY_KEY, chips: HOTEL_CHIPS, initial, fetchPage })

/** Who added a hotel, for the list's "Added by" chip (spec M3-10). */
export const useHotelCreators = () =>
  useContentCreators(HOTELS_QUERY_KEY, () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/hotels/creators')))

/** The active destinations, published or not, for the Destination chip and picker (50 at most, the API's page). */
export function useHotelDestinations() {
  const destinations = useQuery({
    queryKey: ['admin', 'destinations', 'hotel-options'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/destinations', { params: { query: { page: 1, pageSize: 50 } } }),
      ),
    select: (answer) => answer.data.map(({ id, name, isPublished }) => ({ id, name, isPublished })),
  })
  useSignInOn([destinations.error])
  return destinations
}

/** The active vendors with the Hotel type, for the Vendor picker (spec M3-04 AC-4). */
export function useHotelVendors() {
  const vendors = useQuery({
    queryKey: ['admin', 'vendors', 'hotel-options'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/vendors', {
          params: { query: { page: 1, pageSize: 50, type: ['hotel'] } },
        }),
      ),
    select: (answer) => answer.data.map(({ id, name, code }) => ({ id, name, code })),
  })
  useSignInOn([vendors.error])
  return vendors
}

const refreshLists = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: [...HOTELS_QUERY_KEY, 'list'] }),
    client.invalidateQueries({ queryKey: [...HOTELS_QUERY_KEY, 'count'] }),
    client.invalidateQueries({ queryKey: [...HOTELS_QUERY_KEY, 'creators'] }),
  ])

/** One hotel with its photos, room types and rates (spec M3-04 AC-10). */
export function useHotel(id: string) {
  const hotel = useQuery({
    queryKey: hotelDetailKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/hotels/{id}', { params: { path: { id } } })),
  })
  useSignInOn([hotel.error])
  return hotel
}

/** "Add hotel" (spec M3-04 AC-3): the answer becomes the new page's data, and the lists are asked again. */
export function useCreateHotel() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateHotel) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/hotels', { body })),
    onSuccess: (hotel) => {
      client.setQueryData(hotelDetailKey(hotel.id), hotel)
      void refreshLists(client)
    },
  })
  useSignInOn([create.error])
  return create
}

/** Saves changed Details (spec M3-04 AC-4); the answer becomes the hotel, and the lists are asked again. */
export function useUpdateHotel(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: HotelChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/hotels/{id}', { params: { path: { id } }, body })),
    onSuccess: (hotel: HotelDetail) => {
      client.setQueryData(hotelDetailKey(id), hotel)
      void refreshLists(client)
    },
  })
  useSignInOn([update.error])
  return update
}

/** Archives a hotel (spec M3-04 AC-11); its page is dropped, not asked again, and the lists are asked again. */
export function useArchiveHotel(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/hotels/{id}', { params: { path: { id } } })),
    onSuccess: () => {
      client.removeQueries({ queryKey: hotelDetailKey(id) })
      void refreshLists(client)
    },
  })
  useSignInOn([archive.error])
  return archive
}

/** A room type or rate change: one row at a time (M3-08), then the hotel and the lists are asked again. */
function useRoomChange<Input, Answer>(hotelId: string, send: (input: Input) => Promise<Answer>) {
  const client = useQueryClient()
  const change = useMutation({
    mutationFn: send,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: hotelDetailKey(hotelId) })
      void refreshLists(client)
    },
  })
  useSignInOn([change.error])
  return change
}

type RoomTypeSave = { roomTypeId?: string; body: RoomTypeBody }

/** "Add room type" with no id, "Rename or change guests" with one (spec M3-04 AC-7). */
export const useSaveRoomType = (hotelId: string) =>
  useRoomChange(hotelId, ({ roomTypeId, body }: RoomTypeSave) =>
    roomTypeId
      ? apiRequest(() =>
          sessionApiClient.PATCH('/api/v1/admin/room-types/{id}', { params: { path: { id: roomTypeId } }, body }),
        )
      : apiRequest(() =>
          sessionApiClient.POST('/api/v1/admin/hotels/{id}/room-types', { params: { path: { id: hotelId } }, body }),
        ),
  )

type RateSave = { roomTypeId: string; rateId?: string; body: RateBody }

/** "Add rate" on a room type, or a rate's Edit with its id (spec M3-04 AC-8). */
export const useSaveRate = (hotelId: string) =>
  useRoomChange(hotelId, ({ roomTypeId, rateId, body }: RateSave) =>
    rateId
      ? apiRequest(() =>
          sessionApiClient.PATCH('/api/v1/admin/hotel-rates/{id}', { params: { path: { id: rateId } }, body }),
        )
      : apiRequest(() =>
          sessionApiClient.POST('/api/v1/admin/room-types/{id}/rates', { params: { path: { id: roomTypeId } }, body }),
        ),
  )

/** "Archive room type" (its rates go too) or a rate's Archive (spec M3-04 AC-9); the answer is not read. */
export const useArchiveRoomItem = (hotelId: string) =>
  useRoomChange(hotelId, async ({ kind, id }: { kind: 'room-type' | 'rate'; id: string }) => {
    const options = { params: { path: { id } } }
    if (kind === 'room-type') await apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/room-types/{id}', options))
    else await apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/hotel-rates/{id}', options))
  })
