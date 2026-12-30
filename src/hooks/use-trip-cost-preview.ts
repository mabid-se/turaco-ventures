'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { PREVIEW_PAUSE_MS } from '@/hooks/use-quotation-preview'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { type PricedVersion, pricedOf } from '@/lib/trip-cost-results'
import { type CostBody, costFieldOf } from '@/lib/trip-costs'

type PreviewRequest = { body: CostBody; keys: string[] }

/** The known fields of a 400, with the API's message for each. */
export const knownErrorsOf = (error: unknown) =>
  error instanceof ApiError && error.status === 400
    ? Object.entries(error.fieldErrors).flatMap(([name, message]) => {
        const field = costFieldOf(name)
        return field ? [{ field, message }] : []
      })
    : []

/**
 * The results while typing (AC-4): one `previewTripCost` once the changes pause; nothing for `null`. Each body has its
 * own query, so an older answer never replaces a newer one, and the last results stay while the next ones load or fail.
 */
export function useTripCostPreview(tripId: string, request: PreviewRequest | null) {
  const key = request && JSON.stringify(request)
  const [settledKey, setSettledKey] = useState<string | null>(null)
  const [last, setLast] = useState<PricedVersion | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setSettledKey(key), PREVIEW_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [key])

  const preview = useQuery({
    queryKey: ['admin', 'trip-costs', 'preview', tripId, settledKey],
    queryFn: async () => {
      const { body, keys } = JSON.parse(settledKey!) as PreviewRequest
      const answer = await apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/trip-costs/preview', { body: { ...body, tripId } }),
      )
      return pricedOf(answer, body, keys)
    },
    enabled: settledKey !== null,
    staleTime: Infinity,
    retry: false,
  })
  useSignInOn([preview.error])
  if (preview.data && preview.data !== last) setLast(preview.data)

  const isSettled = key === settledKey
  return {
    priced: (isSettled && preview.data) || last,
    isUpdating: !isSettled || preview.isFetching,
    errors: isSettled ? knownErrorsOf(preview.error) : [],
    hasFailed: isSettled && preview.isError,
    retry: () => void preview.refetch(),
  }
}
