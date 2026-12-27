'use client'

import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { saveFile } from '@/lib/utils'

export type MyPayment = components['schemas']['MyPaymentDto']

export const MY_PAYMENTS_KEY = ['me', 'payments'] as const
export const MY_PAYMENTS_PAGE_SIZE = 20

/** One page of the customer's payments, newest paid first (spec M5-04 AC-1, AC-6); amounts are the API's. */
export function useMyPayments(page: number) {
  const query = { page, pageSize: MY_PAYMENTS_PAGE_SIZE }
  const payments = useQuery({
    queryKey: [...MY_PAYMENTS_KEY, query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/me/payments', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  useSignInOn([payments.error])
  return payments
}

/** A receipt PDF (spec M5-04 AC-4): one request per press, saved as `RC-2026-0047.pdf`. */
export function useReceiptPdf(payment: Pick<MyPayment, 'id' | 'receiptNumber'>) {
  const download = useMutation({
    meta: { savesNothing: true },
    mutationFn: async () => {
      const pdf = await apiRequest(() =>
        sessionApiClient.GET('/api/v1/me/payments/{id}/receipt', {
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
