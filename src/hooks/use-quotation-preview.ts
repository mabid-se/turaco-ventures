'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { QuotationBody, QuotationPreview } from '@/lib/quotation-builder'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

/** How long staff stop typing before the totals are asked for (spec M4-03 AC-6). */
export const PREVIEW_PAUSE_MS = 400

/** The preview body and, for each sent line, its service's place in the form. */
export type PreviewRequest = { body: QuotationBody; indexes: number[] }
export type PreviewAnswer = { preview: QuotationPreview; request: PreviewRequest }

/**
 * The live totals (spec M4-03 AC-6, AC-7): one `previewQuotation` once the changes pause, nothing while no service is
 * finished (`null`). Each body has its own query, so an older answer never replaces a newer one; the last answer stays
 * while the next one loads or fails. A 400 gives its field errors; any other failure can be asked again.
 */
export function useQuotationPreview(request: PreviewRequest | null) {
  const key = request ? JSON.stringify(request) : null
  const [settledKey, setSettledKey] = useState<string | null>(null)
  const [last, setLast] = useState<PreviewAnswer | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setSettledKey(key), PREVIEW_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [key])

  const preview = useQuery({
    queryKey: ['admin', 'quotations', 'preview', settledKey],
    queryFn: async (): Promise<PreviewAnswer> => {
      const sent = JSON.parse(settledKey!) as PreviewRequest
      const answer = await apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/quotations/preview', { body: sent.body }),
      )
      return { preview: answer, request: sent }
    },
    enabled: settledKey !== null,
    staleTime: Infinity,
    retry: false,
  })
  useSignInOn([preview.error])

  // The newest answer to arrive for the current body; earlier bodies' answers stay in their own queries.
  if (preview.data && preview.data !== last) setLast(preview.data)

  const error = preview.error instanceof ApiError ? preview.error : null
  const isInvalid = error?.status === 400 && Object.keys(error.fieldErrors).length > 0
  let failure: 'invalid' | 'failed' | null = null
  if (preview.isError) failure = isInvalid ? 'invalid' : 'failed'
  return {
    answer: key === null ? null : (preview.data ?? last),
    isUpdating: key !== null && (key !== settledKey || preview.isFetching),
    failure,
    fieldErrors: isInvalid ? error.fieldErrors : {},
    retry: () => void preview.refetch(),
  }
}

export type QuotationPreviewState = ReturnType<typeof useQuotationPreview>
