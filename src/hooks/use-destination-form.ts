'use client'

import { useCreateDestination, useUpdateDestination } from '@/hooks/use-destinations'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  createDestinationBody,
  destinationChanges,
  destinationDefaults,
  destinationFieldOf,
  type DestinationFormInput,
  type DestinationFormValues,
  destinationSchema,
} from '@/lib/destination-form'
import type { DestinationDetail } from '@/lib/destinations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form'

export type DestinationForm = UseFormReturn<DestinationFormInput, unknown, DestinationFormValues>

export const SLUG_TAKEN = 'This web address is already used by another destination'

/** Puts each API field error under its field; a 409 is the web address already taken (spec M3-03 Error behavior). */
function showFieldErrors(form: DestinationForm, error: unknown) {
  if (!(error instanceof ApiError)) return
  if (error.status === 409) form.setError('slug', { message: SLUG_TAKEN }, { shouldFocus: true })
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = destinationFieldOf(apiField)
    if (field) form.setError(field, { message })
  }
}

/** A failure line for the form's alert, unless every problem already shows under a field. */
const alertOf = (error: unknown) => {
  if (error instanceof ApiError && (error.status === 409 || Object.keys(error.fieldErrors).length > 0)) return null
  return vendorFailureOf(error)
}

const useDestinationForm = (defaultValues: DestinationFormInput): DestinationForm =>
  useForm<DestinationFormInput, unknown, DestinationFormValues>({
    resolver: zodResolver(destinationSchema),
    defaultValues,
  })

/** "Add destination" (spec M3-03 AC-4): checked before sending, sent once; `onAdded` gets the new destination. */
export function useNewDestinationForm(onAdded: (destination: DestinationDetail) => void) {
  const create = useCreateDestination()
  const form = useDestinationForm(destinationDefaults())

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createDestinationBody(values), {
      onSuccess: onAdded,
      onError: (error) => showFieldErrors(form, error),
    })
  })
  return { form, submit, isPending: create.isPending, failure: alertOf(create.error) }
}

/**
 * "Edit details" (spec M3-03 AC-5): starts from the saved destination, knows whether anything changed, and sends only
 * the changed fields once. `onSaved` gets the destination as the API answered it.
 */
export function useEditDestinationForm(
  destination: DestinationDetail,
  onSaved: (destination: DestinationDetail) => void,
) {
  const update = useUpdateDestination(destination.id)
  const saved = destinationDefaults(destination) as DestinationFormValues
  const form = useDestinationForm(saved)
  const current = useWatch({ control: form.control }) as DestinationFormValues
  const hasChanges = Object.keys(destinationChanges(saved, { ...saved, ...current })).length > 0

  const submit = form.handleSubmit((values) => {
    const body = destinationChanges(saved, values)
    if (update.isPending || Object.keys(body).length === 0) return
    update.mutate(body, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, hasChanges, isPending: update.isPending, failure: alertOf(update.error) }
}
