import { useQuery } from '@tanstack/react-query'

import { apiRequest, sessionApiClient } from '@/lib/api'

export const HEALTH_QUERY_KEY = ['health'] as const

/** API health for the /status page (spec M0-03): loading, the health facts, or the error message, plus retry. */
export function useApiStatus() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: HEALTH_QUERY_KEY,
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/health')),
  })

  return {
    isLoading: isPending,
    health: data ? { status: data.status, database: data.database, checkedAt: data.timestamp } : null,
    errorMessage: error?.message ?? null,
    retry: () => {
      void refetch()
    },
  }
}
