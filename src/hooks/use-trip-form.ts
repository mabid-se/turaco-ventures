'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form'

import { useCreateTrip, useUpdateTrip } from '@/hooks/use-admin-trips'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  createTripBody,
  tripChanges,
  tripDefaults,
  tripFieldOf,
  type TripFormInput,
  type TripFormValues,
  tripSchema,
} from '@/lib/trip-form'
import type { TripDetail } from '@/lib/trips-admin'

export type TripForm = UseFormReturn<TripFormInput, unknown, TripFormValues>

export const SLUG_TAKEN = 'This web address is already used by another trip'

/** Puts each API field error under its field; a 409 is the web address already taken (spec M3-06 Error behavior). */
function showFieldErrors(form: TripForm, error: unknown) {
  if (!(error instanceof ApiError)) return
  if (error.status === 409) form.setError('slug', { message: SLUG_TAKEN }, { shouldFocus: true })
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = tripFieldOf(apiField)
    if (field) form.setError(field, { message })
  }
}

/** A failure line for the form's alert, unless every problem already shows under a field. */
const alertOf = (error: unknown) => {
  if (error instanceof ApiError && (error.status === 409 || Object.keys(error.fieldErrors).length > 0)) return null
  return vendorFailureOf(error)
}

const useTripForm = (defaultValues: TripFormInput): TripForm =>
  useForm<TripFormInput, unknown, TripFormValues>({ resolver: zodResolver(tripSchema), defaultValues })

/** "Add trip" (spec M3-06 AC-3): checked before sending, sent once; `onAdded` gets the new trip. */
export function useNewTripForm(onAdded: (trip: TripDetail) => void) {
  const create = useCreateTrip()
  const form = useTripForm(tripDefaults())

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createTripBody(values), { onSuccess: onAdded, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, isPending: create.isPending, failure: alertOf(create.error) }
}

/** "Edit details" (spec M3-06 AC-5): sends only the changed fields once; `onSaved` gets the trip as answered. */
export function useEditTripForm(trip: TripDetail, onSaved: (trip: TripDetail) => void) {
  const update = useUpdateTrip(trip.id)
  const form = useTripForm(tripDefaults(trip))
  const saved: TripFormValues = {
    ...tripDefaults(trip),
    categories: tripDefaults(trip).categories as TripFormValues['categories'],
    type: trip.type,
    durationDays: trip.durationDays,
    basePrice: trip.basePrice,
  }
  const current = useWatch({ control: form.control })
  const checked = tripSchema.safeParse({ ...tripDefaults(trip), ...current })
  const hasChanges = !checked.success || Object.keys(tripChanges(saved, checked.data)).length > 0

  const submit = form.handleSubmit((values) => {
    const body = tripChanges(saved, values)
    if (update.isPending || Object.keys(body).length === 0) return
    update.mutate(body, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, hasChanges, isPending: update.isPending, failure: alertOf(update.error) }
}
