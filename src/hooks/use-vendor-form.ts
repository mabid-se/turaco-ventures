'use client'

import { useCreateVendor, useUpdateVendor, vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  createVendorBody,
  vendorChanges,
  vendorDefaults,
  vendorFieldOf,
  type VendorFormInput,
  vendorSchema,
} from '@/lib/vendor-form'
import type { VendorDetail } from '@/lib/vendors'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form'

/** Puts each API field error under its form field (spec M3-02 AC-10). */
function showFieldErrors(form: UseFormReturn<VendorFormInput>, error: unknown) {
  if (!(error instanceof ApiError)) return
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = vendorFieldOf(apiField)
    if (field) form.setError(field, { message })
  }
}

/** A failure line for the form's alert, unless every problem already shows under a field. */
const alertOf = (error: unknown) => {
  if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) return null
  return vendorFailureOf(error)
}

/** "Add vendor" (spec M3-02 AC-8): checked before sending, sent once; `onAdded` gets the new vendor. */
export function useNewVendorForm(onAdded: (vendor: VendorDetail) => void) {
  const create = useCreateVendor()
  const form = useForm<VendorFormInput>({ resolver: zodResolver(vendorSchema), defaultValues: vendorDefaults() })

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createVendorBody(values), {
      onSuccess: onAdded,
      onError: (error) => showFieldErrors(form, error),
    })
  })
  return { form, submit, isPending: create.isPending, failure: alertOf(create.error) }
}

/**
 * "Edit details" (spec M3-02 AC-10): starts from the saved vendor, knows whether anything changed, and sends only the
 * changed fields once. `onSaved` gets the vendor as the API answered it.
 */
export function useEditVendorForm(vendor: VendorDetail, onSaved: (vendor: VendorDetail) => void) {
  const update = useUpdateVendor(vendor.id)
  const saved = vendorDefaults(vendor)
  const form = useForm<VendorFormInput>({ resolver: zodResolver(vendorSchema), defaultValues: saved })
  const current = useWatch({ control: form.control }) as VendorFormInput
  const hasChanges = Object.keys(vendorChanges(saved, { ...saved, ...current })).length > 0

  const submit = form.handleSubmit((values) => {
    const body = vendorChanges(saved, values)
    if (update.isPending || Object.keys(body).length === 0) return
    update.mutate(body, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  const reset = () => {
    form.reset(saved)
    update.reset()
  }
  return { form, submit, reset, hasChanges, isPending: update.isPending, failure: alertOf(update.error) }
}
