'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type Resolver, useForm, type UseFormReturn } from 'react-hook-form'

import { refreshPayments } from '@/hooks/use-payments'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import {
  createPaymentBody,
  type Payment,
  paymentDefaults,
  type PaymentFormInput,
  type PaymentFormValues,
  paymentFormValues,
  paymentSchema,
  updatePaymentBody,
} from '@/lib/payments'

// Record payment and Edit payment (spec M6-05 AC-5 to AC-7): checked at Save, sent once, the API's field errors under
// their fields and the rest in the dialog's alert.

export type PaymentForm = UseFormReturn<PaymentFormInput, unknown, PaymentFormValues>

/** The API's field names on the form; `paidAt` shows under the time. */
const FIELD_OF: Record<string, keyof PaymentFormInput> = {
  amount: 'amount',
  method: 'method',
  paidAt: 'time',
  reference: 'reference',
  note: 'note',
}
const OFFLINE = 'We could not reach the server. Please try again in a minute.'

/** The dialog's alert (Error behavior): none when every problem shows under a field; else the offline line or the API's. */
export function paymentFailureOf(error: unknown) {
  if (!(error instanceof ApiError) || error.isUnauthorized) return null
  if (Object.keys(error.fieldErrors).some((field) => field in FIELD_OF)) return null
  if (error.kind === 'network' || error.status >= 500) return OFFLINE
  return error.message
}

function showFieldErrors(form: PaymentForm, error: unknown) {
  if (!(error instanceof ApiError)) return
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = FIELD_OF[apiField]
    if (field) form.setError(field, { message })
  }
}

/** Checked against the clock at each Save, so "now" is never stale (AC-5). */
const resolver: Resolver<PaymentFormInput, unknown, PaymentFormValues> = (values, context, options) =>
  zodResolver(paymentSchema(new Date()))(values, context, options)

/** AC-5, AC-6: "Record payment", checked, then sent once; what was typed stays after a failure. */
export function useRecordPaymentForm(runId: string, onSaved: (payment: Payment) => void) {
  const client = useQueryClient()
  const form = useForm({ resolver, defaultValues: paymentDefaults() })
  const create = useMutation({
    mutationFn: (values: PaymentFormValues) =>
      apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/trip-runs/{id}/payments', {
          params: { path: { id: runId } },
          body: createPaymentBody(values),
        }),
      ),
    onSuccess: () => refreshPayments(client, runId),
  })
  useSignInOn([create.error])
  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(values, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, isPending: create.isPending, failure: paymentFailureOf(create.error) }
}

/** AC-7: "Save changes", sent once; the receipt number and run never change. */
export function useEditPaymentForm(runId: string, saved: Payment, onSaved: (payment: Payment) => void) {
  const client = useQueryClient()
  const form = useForm({ resolver, defaultValues: paymentFormValues(saved) })
  const update = useMutation({
    mutationFn: (values: PaymentFormValues) =>
      apiRequest(() =>
        sessionApiClient.PATCH('/api/v1/admin/payments/{id}', {
          params: { path: { id: saved.id } },
          body: updatePaymentBody(values, saved),
        }),
      ),
    onSuccess: () => refreshPayments(client, runId),
  })
  useSignInOn([update.error])
  const submit = form.handleSubmit((values) => {
    if (update.isPending) return
    update.mutate(values, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, isPending: update.isPending, failure: paymentFailureOf(update.error) }
}
