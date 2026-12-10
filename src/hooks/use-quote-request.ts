'use client'

import { usePublicApi } from '@/hooks/use-me'
import { ApiError, apiRequest } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import type { QuoteRequestBody } from '@/lib/quote-form'
import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'

type QuoteRequest = components['schemas']['CreateQuoteRequestDto']

export type { QuoteRequestBody }

/** The API's answer as the forms show it (spec M1-05 AC-10). `invalid` carries the API's messages by field name. */
export type QuoteResult =
  | { kind: 'sent'; addOnNote: string | null }
  | { kind: 'duplicate' }
  | { kind: 'rate-limited' }
  | { kind: 'invalid'; fieldErrors: Record<string, string> }
  | { kind: 'failed' }

function toResult(error: unknown): QuoteResult {
  if (!(error instanceof ApiError)) return { kind: 'failed' }
  if (error.status === 409) return { kind: 'duplicate' }
  if (error.status === 429) return { kind: 'rate-limited' }
  if (error.status === 400 && Object.keys(error.fieldErrors).length > 0) {
    return { kind: 'invalid', fieldErrors: error.fieldErrors }
  }
  return { kind: 'failed' }
}

/**
 * Sends one quote request at a time to `POST /public/quote-requests` (spec M1-05 AC-9, AC-10; reused by M1-06). One
 * submission key per form fill, kept for every retry, so a retry after a dropped connection returns the API's first
 * answer instead of a second lead; `startNewFill()` makes the next one. `send` answers null while a send is in flight.
 */
export function useQuoteRequest() {
  const submissionKey = useRef<string>(null)
  const inFlight = useRef(false)
  const publicApi = usePublicApi()
  const mutation = useMutation({
    mutationFn: async (body: QuoteRequest) => {
      const api = await publicApi()
      return apiRequest(() => api.POST('/api/v1/public/quote-requests', { body }))
    },
  })

  const send = async (body: QuoteRequestBody): Promise<QuoteResult | null> => {
    if (inFlight.current) return null
    inFlight.current = true
    submissionKey.current ??= crypto.randomUUID()
    try {
      const { data } = await mutation.mutateAsync({ ...body, submissionKey: submissionKey.current })
      return { kind: 'sent', addOnNote: data.addOnNote ?? null }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error(`[api] createPublicQuoteRequest failed (status ${error instanceof ApiError ? error.status : 0})`)
      }
      return toResult(error)
    } finally {
      inFlight.current = false
    }
  }

  return {
    send,
    isSending: mutation.isPending,
    startNewFill: () => {
      submissionKey.current = null
    },
  }
}
