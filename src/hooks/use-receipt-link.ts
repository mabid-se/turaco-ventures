'use client'

import { useQuery } from '@tanstack/react-query'

import { expenseKey } from '@/hooks/use-expense'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'

/**
 * A link that opens an expense's receipt for 5 minutes (spec M9-09 AC-1, AC-3). It is asked for when the viewer opens,
 * forgotten when it closes (`gcTime: 0`), and not asked again while the photo is on the screen.
 */
export function useReceiptLink(expenseId: string) {
  const link = useQuery({
    queryKey: [...expenseKey(expenseId), 'receipt-link'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/expenses/{id}/receipt', { params: { path: { id: expenseId } } }),
      ),
    staleTime: Infinity,
    gcTime: 0,
  })
  useSignInOn([link.error])
  return {
    url: link.isFetching ? undefined : link.data?.url,
    /** Changes with every link, so a photo that failed starts again even if the address is the same. */
    askedAt: link.dataUpdatedAt,
    isGone: link.error instanceof ApiError && link.error.status === 404,
    isError: link.isError && !link.isFetching,
    retry: () => void link.refetch(),
  }
}
