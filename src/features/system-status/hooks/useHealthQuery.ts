import { useQuery } from '@tanstack/react-query'

import { apiClient, apiRequest } from '@/lib/api'
import { healthKeys } from './healthKeys'

export function useHealthQuery() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: () => apiRequest(() => apiClient.GET('/api/v1/health')),
  })
}
