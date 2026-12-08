'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { QUOTATIONS_QUERY_KEY, quotationKey } from '@/hooks/use-quotations'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { QuotationDetail } from '@/lib/quotation-builder'

/** Saves a file the browser holds under a name, through a short-lived object URL. */
function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * "Download PDF" (spec M4-04 AC-2, AC-3): the API draws the PDF; the client fetches it with the session cookie, so a
 * failure can be told, and saves it as `QT-2026-0014.pdf`. Nothing is kept in the browser.
 */
export function useQuotationPdf(quotation: Pick<QuotationDetail, 'id' | 'number'>) {
  const download = useMutation({
    mutationFn: async () => {
      const pdf = await apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/quotations/{id}/pdf', {
          params: { path: { id: quotation.id } },
          parseAs: 'blob',
        }),
      )
      saveFile(pdf, `${quotation.number}.pdf`)
    },
  })
  useSignInOn([download.error])
  return download
}

/**
 * "Create link" and "Make a new link" (spec M4-04 AC-4, AC-6): any earlier link stops working at once. The new link
 * goes on the loaded quotation, and the quotation is asked for again.
 */
export function useCreateShareLink(id: string) {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.POST('/api/v1/admin/quotations/{id}/share-link', { params: { path: { id } } })),
    onSuccess: ({ shareUrl }) => {
      client.setQueryData<QuotationDetail>(quotationKey(id), (quotation) => quotation && { ...quotation, shareUrl })
      void client.invalidateQueries({ queryKey: quotationKey(id) })
    },
  })
  useSignInOn([create.error])
  return create
}

export type TextLanguage = 'en' | 'ur'

/**
 * The WhatsApp message in one language (spec M4-05 AC-2, AC-3): asked for once while the dialog is open (`enabled` when
 * its tab is first shown) and dropped when the dialog closes, so the next opening gets the API's text afresh, with any
 * new link (AC-4, AC-8).
 */
export function useWhatsappText(id: string, lang: TextLanguage, enabled: boolean) {
  const text = useQuery({
    queryKey: [...QUOTATIONS_QUERY_KEY, 'whatsapp', id, lang],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/quotations/{id}/whatsapp-text', {
          params: { path: { id }, query: { lang } },
        }),
      ),
    select: (answer) => answer.text,
    enabled,
    staleTime: Infinity,
    gcTime: 0,
  })
  useSignInOn([text.error])
  return text
}
