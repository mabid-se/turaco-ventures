'use client'

import { type ContentQuery, useContentCreators, useContentList } from '@/hooks/use-content-list'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components, operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import type { DestinationChanges } from '@/lib/destination-form'
import { DESTINATION_CHIPS, type DestinationDetail } from '@/lib/destinations'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

type CreateDestination = components['schemas']['CreateDestinationDto']
type AttractionsBody = components['schemas']['ReplaceDestinationAttractionsDto']
type ListQuery = operations['listAdminDestinations']['parameters']['query']

/** Every destination query starts with this key, so one invalidation refreshes the lists, counts and pages. */
export const DESTINATIONS_QUERY_KEY = ['admin', 'destinations'] as const
export const destinationDetailKey = (id: string) => [...DESTINATIONS_QUERY_KEY, 'detail', id]

const fetchPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/destinations', { params: { query: query as ListQuery } }))

/** The destinations list (spec M3-03 AC-1 to AC-3). */
export const useDestinationList = (initial: ContentListState<typeof DESTINATION_CHIPS>) =>
  useContentList({ queryKey: DESTINATIONS_QUERY_KEY, chips: DESTINATION_CHIPS, initial, fetchPage })

/** Who added a destination, for the list's "Added by" chip (spec M3-10). */
export const useDestinationCreators = () =>
  useContentCreators(DESTINATIONS_QUERY_KEY, () =>
    apiRequest(() => sessionApiClient.GET('/api/v1/admin/destinations/creators')),
  )

const refreshLists = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: [...DESTINATIONS_QUERY_KEY, 'list'] }),
    client.invalidateQueries({ queryKey: [...DESTINATIONS_QUERY_KEY, 'count'] }),
    client.invalidateQueries({ queryKey: [...DESTINATIONS_QUERY_KEY, 'creators'] }),
  ])

/** One destination with its photos and attractions (spec M3-03 AC-11). */
export function useDestination(id: string) {
  const destination = useQuery({
    queryKey: destinationDetailKey(id),
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/destinations/{id}', { params: { path: { id } } })),
  })
  useSignInOn([destination.error])
  return destination
}

/** "Add destination" (spec M3-03 AC-4): the answer becomes the new page's data, and the lists are asked again. */
export function useCreateDestination() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateDestination) =>
      apiRequest(() => sessionApiClient.POST('/api/v1/admin/destinations', { body })),
    onSuccess: (destination) => {
      client.setQueryData(destinationDetailKey(destination.id), destination)
      void refreshLists(client)
    },
  })
  useSignInOn([create.error])
  return create
}

/** Saves changed Details (spec M3-03 AC-5); the answer becomes the destination, and the lists are asked again. */
export function useUpdateDestination(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: DestinationChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/destinations/{id}', { params: { path: { id } }, body })),
    onSuccess: (destination: DestinationDetail) => {
      client.setQueryData(destinationDetailKey(id), destination)
      void refreshLists(client)
    },
  })
  useSignInOn([update.error])
  return update
}

/** "Save attractions" (spec M3-03 AC-10): the whole list once; the answer replaces the page's attractions. */
export function useSaveAttractions(id: string) {
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: (body: AttractionsBody) =>
      apiRequest(() =>
        sessionApiClient.PUT('/api/v1/admin/destinations/{id}/attractions', { params: { path: { id } }, body }),
      ),
    onSuccess: ({ data }) =>
      client.setQueryData<DestinationDetail>(destinationDetailKey(id), (old) => old && { ...old, attractions: data }),
  })
  useSignInOn([save.error])
  return save
}

/** Archives a destination (spec M3-03 AC-12); its page is dropped, not asked again, and the lists are asked again. */
export function useArchiveDestination(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/destinations/{id}', { params: { path: { id } } })),
    onSuccess: () => {
      client.removeQueries({ queryKey: destinationDetailKey(id) })
      void refreshLists(client)
    },
  })
  useSignInOn([archive.error])
  return archive
}
