'use client'

import { apiRequest, sessionApiClient } from '@/lib/api'
import { useQuery } from '@tanstack/react-query'

export const STAFF_OPTIONS_QUERY_KEY = ['admin', 'staff', 'options'] as const

/**
 * The people a lead can be assigned to, A to Z (API M2-13 AC-10), for the "Assigned to" chip and picker (spec M2-05
 * AC-5, AC-12). Asked only for the super admin and admins (`enabled`); sales never ask. A failure leaves the list
 * empty, so Me and Unassigned still work (Error behavior).
 */
export function useStaffOptions(enabled: boolean) {
  const options = useQuery({
    queryKey: STAFF_OPTIONS_QUERY_KEY,
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/staff/options')),
    enabled,
    staleTime: 5 * 60 * 1000,
  })
  return options.data?.data ?? []
}
