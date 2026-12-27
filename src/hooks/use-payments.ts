'use client'

import { keepPreviousData, type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { TextLanguage } from '@/hooks/use-quotation-share'
import { tripRunKey } from '@/hooks/use-trip-runs'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { type Payment, paymentListQuery } from '@/lib/payments'
import { saveFile } from '@/lib/utils'

// A trip run's payments (spec M6-05 Data and transaction behavior): one key per page; a record, an edit or an archive
// asks again for the run's payment pages and its Overview figures (spec M6-02). The forms are in use-payment-form.ts.

export const paymentsKey = (runId: string) => [...tripRunKey(runId), 'payments']

/** When a payment was already gone. */
function refreshPayments(client: QueryClient, runId: string) {
  void client.invalidateQueries({ queryKey: [...tripRunKey(runId), 'summary'] })
  void client.invalidateQueries({ queryKey: paymentsKey(runId) })
}

/** AC-2, AC-3: one page of the run's payments with its totals; the last page stays on screen while the next loads. */
export function useTripRunPayments(runId: string, page: number) {
  const query = paymentListQuery(page)
  const list = useQuery({
    queryKey: [...paymentsKey(runId), query],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/trip-runs/{id}/payments', { params: { path: { id: runId }, query } }),
      ),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])
  const retry = () => void list.refetch()
  if (list.error instanceof ApiError && list.error.status === 404) return { status: 'not-found' as const, retry }
  if (list.isError) return { status: 'error' as const, retry }
  if (!list.data) return { status: 'loading' as const, retry }
  return {
    status: 'ready' as const,
    page: list.data,
    isPaging: list.isPlaceholderData,
    /** Asked again after a save (AC-6 waits for the new totals). */
    isRefreshing: list.isFetching,
    retry,
  }
}

export type PaymentsState = ReturnType<typeof useTripRunPayments>

/** AC-8: "Archive payment"; the list and figures are asked again, also when it was already gone (404). */
export function useArchivePayment(runId: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: (id: string) =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/payments/{id}', { params: { path: { id } } })),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) refreshPayments(client, runId)
    },
  })
  useSignInOn([archive.error])
  return archive
}

/** AC-9: the API's receipt PDF, one request per press, saved as `RC-2026-0052.pdf`. */
export function usePaymentReceipt() {
  const download = useMutation({
    meta: { savesNothing: true },
    mutationFn: async (payment: Pick<Payment, 'id' | 'receiptNumber'>) => {
      const pdf = await apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/payments/{id}/receipt', {
          params: { path: { id: payment.id } },
          parseAs: 'blob',
        }),
      )
      saveFile(pdf, `${payment.receiptNumber}.pdf`)
    },
  })
  useSignInOn([download.error])
  return download
}

/** AC-10: the WhatsApp message in one language, asked for once while the dialog is open, dropped when it closes. */
export function usePaymentWhatsappText(id: string, lang: TextLanguage, enabled: boolean) {
  const text = useQuery({
    queryKey: ['admin', 'payments', 'whatsapp', id, lang],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/payments/{id}/whatsapp-text', {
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
