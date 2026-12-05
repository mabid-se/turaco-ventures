'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  RATE_CLASH,
  rateBody,
  type RateBody,
  rateDefaults,
  type RateFormValues,
  rateSchema,
  type RateUnit,
  type SavedRate,
} from '@/lib/rates'

/**
 * How the shared rate dialog saves: the hotel or vehicle page sends the rate through its own mutation (with the API's
 * price key) and calls `onSaved` after a success; `reset` clears an old failure when the dialog closes.
 */
export type RateSave = {
  send: (body: RateBody, onSaved: () => void) => void
  isPending: boolean
  error: unknown
  reset: () => void
}

type RateFormOptions = {
  unit: RateUnit
  /** The rate to change, its price under `price`; none for "Add". */
  rate?: SavedRate & { price: number }
  /** The super admin sees and sends the cost price (decision 30). */
  showCost: boolean
  save: RateSave
  onSaved: () => void
}

/** The rate dialog's form (spec M3-04 AC-8, M3-05 AC-7); a 409 is a clash with another rate's dates. */
export function useRateForm({ unit, rate, showCost, save, onSaved }: RateFormOptions) {
  const form = useForm<RateFormValues>({ resolver: zodResolver(rateSchema(unit)), defaultValues: rateDefaults(rate) })

  const submit = form.handleSubmit((values) => {
    if (save.isPending) return
    save.send(rateBody(values, showCost), onSaved)
  })
  const isClash = save.error instanceof ApiError && save.error.status === 409
  return { form, submit, failure: isClash ? RATE_CLASH : vendorFailureOf(save.error) }
}
