'use client'

import { TRIP_RUNS_QUERY_KEY, tripRunKey } from '@/hooks/use-trip-runs'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { TripRun } from '@/lib/trip-runs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

const STAFF_OPTIONS_KEY = [...TRIP_RUNS_QUERY_KEY, 'staff-options']

/**
 * The active operations people who can be put on a run, A to Z (spec M6-09 AC-3, AC-7; every staff role after API
 * M6-01c). Asked only when needed (`enabled`): the picker once open, the list's Staff chip.
 */
export function useTripRunStaffOptions(enabled = true) {
  const options = useQuery({
    queryKey: STAFF_OPTIONS_KEY,
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/trip-runs/staff-options')),
    enabled,
    staleTime: 5 * 60 * 1000,
  })
  useSignInOn([options.error])
  return options
}

/**
 * "Save staff" (spec M6-09 AC-4): the whole list once. The run shows the answer at once; the lists, and the run's
 * figures and expenses (which a removed person may no longer read, AC-5), are asked again.
 */
export function useReplaceTripRunStaff(id: string) {
  const client = useQueryClient()
  const replace = useMutation({
    mutationFn: (userIds: string[]) =>
      apiRequest(() =>
        sessionApiClient.PUT('/api/v1/admin/trip-runs/{id}/staff', { params: { path: { id } }, body: { userIds } }),
      ),
    onSuccess: (run: TripRun) => {
      client.setQueryData(tripRunKey(run.id), run)
      void client.invalidateQueries({
        queryKey: TRIP_RUNS_QUERY_KEY,
        predicate: ({ queryKey }) => queryKey[2] !== 'staff-options' && (queryKey[2] !== run.id || queryKey.length > 3),
      })
    },
  })
  useSignInOn([replace.error])
  return replace
}
