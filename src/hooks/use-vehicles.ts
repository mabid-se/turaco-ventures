'use client'

import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { type ContentQuery, useContentCreators, useContentList } from '@/hooks/use-content-list'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components, operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import { VEHICLE_CHIPS, type VehicleChanges, type VehicleDetail } from '@/lib/vehicles'

type CreateVehicle = components['schemas']['CreateVehicleDto']
type RateBody = components['schemas']['CreateVehicleRateDto']
type ListQuery = operations['listAdminVehicles']['parameters']['query']

/** Every vehicle query starts with this key, so one invalidation refreshes the lists, counts and pages. */
export const VEHICLES_QUERY_KEY = ['admin', 'vehicles'] as const
export const vehicleDetailKey = (id: string) => [...VEHICLES_QUERY_KEY, 'detail', id]

const fetchPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/vehicles', { params: { query: query as ListQuery } }))

/** The transport list (spec M3-05 AC-1, AC-2). */
export const useVehicleList = (initial: ContentListState<typeof VEHICLE_CHIPS>) =>
  useContentList({ queryKey: VEHICLES_QUERY_KEY, chips: VEHICLE_CHIPS, initial, fetchPage })

/** Who added a vehicle, for the list's "Added by" chip (spec M3-10). */
export const useVehicleCreators = () =>
  useContentCreators(VEHICLES_QUERY_KEY, () =>
    apiRequest(() => sessionApiClient.GET('/api/v1/admin/vehicles/creators')),
  )

/** The active vendors with the Transport type, for the Vendor picker (spec M3-05 AC-4). */
export function useVehicleVendors() {
  const vendors = useQuery({
    queryKey: ['admin', 'vendors', 'vehicle-options'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/vendors', {
          params: { query: { page: 1, pageSize: 50, type: ['transport'] } },
        }),
      ),
    select: (answer) => answer.data.map(({ id, name, code }) => ({ id, name, code })),
  })
  useSignInOn([vendors.error])
  return vendors
}

const refreshLists = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: [...VEHICLES_QUERY_KEY, 'list'] }),
    client.invalidateQueries({ queryKey: [...VEHICLES_QUERY_KEY, 'count'] }),
    client.invalidateQueries({ queryKey: [...VEHICLES_QUERY_KEY, 'creators'] }),
  ])

/** One vehicle with its photos and day rates (spec M3-05 AC-8). */
export function useVehicle(id: string) {
  const vehicle = useQuery({
    queryKey: vehicleDetailKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/vehicles/{id}', { params: { path: { id } } })),
  })
  useSignInOn([vehicle.error])
  return vehicle
}

/** "Add vehicle" (spec M3-05 AC-3): the answer becomes the new page's data, and the lists are asked again. */
export function useCreateVehicle() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateVehicle) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/vehicles', { body })),
    onSuccess: (vehicle) => {
      client.setQueryData(vehicleDetailKey(vehicle.id), vehicle)
      void refreshLists(client)
    },
  })
  useSignInOn([create.error])
  return create
}

/** Saves changed Details (spec M3-05 AC-4); the answer becomes the vehicle, and the lists are asked again. */
export function useUpdateVehicle(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: VehicleChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/vehicles/{id}', { params: { path: { id } }, body })),
    onSuccess: (vehicle: VehicleDetail) => {
      client.setQueryData(vehicleDetailKey(id), vehicle)
      void refreshLists(client)
    },
  })
  useSignInOn([update.error])
  return update
}

/** Archives a vehicle (spec M3-05 AC-9); its page is dropped, not asked again, and the lists are asked again. */
export function useArchiveVehicle(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/vehicles/{id}', { params: { path: { id } } })),
    onSuccess: () => {
      client.removeQueries({ queryKey: vehicleDetailKey(id) })
      void refreshLists(client)
    },
  })
  useSignInOn([archive.error])
  return archive
}

/** A day rate change: one at a time (M3-08), then the vehicle and the lists are asked again (spec M3-05 Data). */
function useRateChange<Input, Answer>(vehicleId: string, send: (input: Input) => Promise<Answer>) {
  const client = useQueryClient()
  const change = useMutation({
    mutationFn: send,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: vehicleDetailKey(vehicleId) })
      void refreshLists(client)
    },
  })
  useSignInOn([change.error])
  return change
}

/** "Add day rate" with no id, a rate's Edit with one (spec M3-05 AC-7). */
export const useSaveVehicleRate = (vehicleId: string) =>
  useRateChange(vehicleId, ({ rateId, body }: { rateId?: string; body: RateBody }) =>
    rateId
      ? apiRequest(() =>
          sessionApiClient.PATCH('/api/v1/admin/vehicle-rates/{id}', { params: { path: { id: rateId } }, body }),
        )
      : apiRequest(() =>
          sessionApiClient.POST('/api/v1/admin/vehicles/{id}/rates', { params: { path: { id: vehicleId } }, body }),
        ),
  )

/** A rate's Archive (spec M3-05 AC-7); the answer is not read. */
export const useArchiveVehicleRate = (vehicleId: string) =>
  useRateChange(vehicleId, async (rateId: string) => {
    await apiRequest(() =>
      sessionApiClient.DELETE('/api/v1/admin/vehicle-rates/{id}', { params: { path: { id: rateId } } }),
    )
  })
