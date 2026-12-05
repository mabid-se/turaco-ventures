'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form'

import { useCreateVehicle, useUpdateVehicle } from '@/hooks/use-vehicles'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  createVehicleBody,
  vehicleChanges,
  vehicleDefaults,
  type VehicleDetail,
  vehicleFieldOf,
  type VehicleFormInput,
  type VehicleFormValues,
  vehicleSchema,
} from '@/lib/vehicles'

export type VehicleForm = UseFormReturn<VehicleFormInput, unknown, VehicleFormValues>

/** Puts each API field error under its field (spec M3-05 Error behavior). */
function showFieldErrors(form: VehicleForm, error: unknown) {
  if (!(error instanceof ApiError)) return
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = vehicleFieldOf(apiField)
    if (field) form.setError(field, { message })
  }
}

/** A failure line for the form's alert, unless every problem already shows under a field. */
const alertOf = (error: unknown) => {
  if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) return null
  return vendorFailureOf(error)
}

const useVehicleForm = (defaultValues: VehicleFormInput): VehicleForm =>
  useForm<VehicleFormInput, unknown, VehicleFormValues>({ resolver: zodResolver(vehicleSchema), defaultValues })

/** "Add vehicle" (spec M3-05 AC-3): checked before sending, sent once; `onAdded` gets the new vehicle. */
export function useNewVehicleForm(onAdded: (vehicle: VehicleDetail) => void) {
  const create = useCreateVehicle()
  const form = useVehicleForm(vehicleDefaults())

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createVehicleBody(values), { onSuccess: onAdded, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, isPending: create.isPending, failure: alertOf(create.error) }
}

/** "Edit details" (spec M3-05 AC-4): sends only the changed fields once; `onSaved` gets the vehicle as answered. */
export function useEditVehicleForm(vehicle: VehicleDetail, onSaved: (vehicle: VehicleDetail) => void) {
  const update = useUpdateVehicle(vehicle.id)
  const saved: VehicleFormValues = { ...vehicleDefaults(vehicle), type: vehicle.type, capacity: vehicle.capacity }
  const form = useVehicleForm(vehicleDefaults(vehicle))
  const current = useWatch({ control: form.control })
  const checked = vehicleSchema.safeParse({ ...vehicleDefaults(vehicle), ...current })
  const hasChanges = !checked.success || Object.keys(vehicleChanges(saved, checked.data)).length > 0

  const submit = form.handleSubmit((values) => {
    const body = vehicleChanges(saved, values)
    if (update.isPending || Object.keys(body).length === 0) return
    update.mutate(body, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, hasChanges, isPending: update.isPending, failure: alertOf(update.error) }
}
