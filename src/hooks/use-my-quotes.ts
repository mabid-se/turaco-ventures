'use client'

import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { MY_QUOTES_KEY } from '@/hooks/use-account-overview'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import { saveFile } from '@/lib/utils'

/** As the admin lists (spec M5-02 assumption). */
export const MY_QUOTES_PAGE_SIZE = 20

/**
 * One page of the customer's quotations, newest first (spec M5-02 AC-1, AC-3), under the overview's key. The earlier
 * page stays on screen while the next loads. Drafts and archived quotations never come (API M5-01).
 */
export function useMyQuotes(page: number) {
  const query = { page, pageSize: MY_QUOTES_PAGE_SIZE }
  const quotes = useQuery({
    queryKey: [...MY_QUOTES_KEY, query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/quotes', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  useSignInOn([quotes.error])
  return quotes
}

/** "Download PDF" (spec M5-02 AC-6): the API draws it; one request per press, saved as `QT-2026-0031.pdf`. */
export function useMyQuotePdf(id: string, number: string) {
  const download = useMutation({
    meta: { savesNothing: true },
    mutationFn: async () => {
      const pdf = await apiRequest(() =>
        sessionApiClient.GET('/api/v1/me/quotes/{id}/pdf', { params: { path: { id } }, parseAs: 'blob' }),
      )
      saveFile(pdf, `${number}.pdf`)
    },
  })
  useSignInOn([download.error])
  return download
}
