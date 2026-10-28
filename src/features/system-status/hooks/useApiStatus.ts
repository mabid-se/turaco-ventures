import type { ApiHealth } from '../types'
import { useHealthQuery } from './useHealthQuery'

/** View-model for the /status page. */
export function useApiStatus() {
  const { data, error, isPending, refetch } = useHealthQuery()

  const health: ApiHealth | null = data
    ? { status: data.status, database: data.database, checkedAt: data.timestamp }
    : null

  return {
    isLoading: isPending,
    health,
    errorMessage: error?.message ?? null,
    retry: () => {
      void refetch()
    },
  }
}
