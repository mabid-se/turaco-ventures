import { healthKeys } from '@/features/system-status/hooks/healthKeys'
import { apiClient, apiRequest } from '@/lib/api'
import { useQuery } from '@tanstack/react-query'

export function useHealthQuery() {
  return useQuery({ queryKey: healthKeys.all, queryFn: () => apiRequest(() => apiClient.GET('/api/v1/health')) })
}
