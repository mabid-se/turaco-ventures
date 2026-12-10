'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form'

import { useCreateTripRun, useTripRunSources, useUpdateTripRun } from '@/hooks/use-trip-runs'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import {
  createTripRunBody,
  fillFromDeparture,
  fillFromQuotation,
  firstTripLine,
  type TripRun,
  tripRunChanges,
  tripRunDefaults,
  type TripRunFormInput,
  type TripRunFill,
  type TripRunFormValues,
  tripRunSchema,
} from '@/lib/trip-runs'

export type TripRunForm = UseFormReturn<TripRunFormInput, unknown, TripRunFormValues>

const FIELDS = Object.keys(tripRunDefaults()) as (keyof TripRunFormInput)[]
/** The API names the source ids; the form shows their errors on the pickers. */
const PICKER_OF: Record<string, keyof TripRunFormInput> = { quotationId: 'quotationId', departureId: 'departureId' }

/** Puts each API field error under its field (Error behavior); `true` when at least one found a field. */
function showFieldErrors(form: TripRunForm, error: unknown) {
  if (!(error instanceof ApiError)) return false
  const placed = Object.entries(error.fieldErrors).filter(([apiField, message]) => {
    const field = PICKER_OF[apiField] ?? FIELDS.find((name) => name === apiField)
    if (field) form.setError(field, { message })
    return Boolean(field)
  })
  return placed.length > 0
}

/** A failure line for the form's alert, unless every problem already shows under a field. */
const alertOf = (error: unknown) => {
  if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) return null
  return vendorFailureOf(error)
}

const useTripRunFormState = (defaultValues: TripRunFormInput): TripRunForm =>
  useForm<TripRunFormInput, unknown, TripRunFormValues>({ resolver: zodResolver(tripRunSchema), defaultValues })

/** "Edit trip run" (spec M6-01 AC-8): sends only the changed fields once; nothing changed closes without a request. */
export function useEditTripRunForm(run: TripRun, onSaved: (run: TripRun) => void) {
  const update = useUpdateTripRun(run.id)
  const form = useTripRunFormState(tripRunDefaults(run))

  const submit = form.handleSubmit((values) => {
    if (update.isPending) return
    const changes = tripRunChanges(run, values)
    if (Object.keys(changes).length === 0) return onSaved(run)
    update.mutate(changes, { onSuccess: onSaved, onError: (error) => showFieldErrors(form, error) })
  })
  return { form, submit, isPending: update.isPending, failure: alertOf(update.error), reset: update.reset }
}

/**
 * "Create trip run" (spec M6-01 AC-5, AC-6): checked, then sent once. A 409 about the quotation or the departure shows
 * under its picker (Q3 A: no link to the other run); field errors under their fields.
 */
export function useNewTripRunForm(onCreated: (run: TripRun) => void) {
  const create = useCreateTripRun()
  const form = useTripRunFormState({ ...tripRunDefaults(), source: 'quotation' })

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createTripRunBody(values), {
      onSuccess: onCreated,
      onError: (error) => {
        if (showFieldErrors(form, error) || !(error instanceof ApiError) || error.status !== 409) return
        const picker = values.source === 'quotation' ? 'quotationId' : 'departureId'
        form.setError(picker, { message: error.message }, { shouldFocus: true })
      },
    })
  })
  const isPickerConflict = create.error instanceof ApiError && create.error.status === 409
  return { form, submit, isPending: create.isPending, failure: isPickerConflict ? null : alertOf(create.error) }
}

type Sources = ReturnType<typeof useTripRunSources>
type Picked = { source: string; quotationId: string; tripId: string; departureId: string }

/** What the picked quotation or departure fills in, once everything it needs has loaded; `null` until then. */
function fillOf(picked: Picked, sources: Sources): { key: string; values: TripRunFill } | null {
  const { quotation, quotationTrip, trip } = sources
  if (picked.source === 'quotation' && quotation?.id === picked.quotationId) {
    const line = firstTripLine(quotation)
    if (line && quotationTrip?.id !== line.tripId) return null
    return { key: `quotation:${quotation.id}`, values: fillFromQuotation(quotation, line && quotationTrip) }
  }
  const departure = trip?.departures.find((item) => item.id === picked.departureId)
  if (picked.source !== 'departure' || !trip || trip.id !== picked.tripId || !departure) return null
  return { key: `departure:${departure.id}`, values: fillFromDeparture(departure, trip) }
}

/**
 * The New form's pickers and their fill (spec M6-01 AC-4, Q1 A, Q2 A): picking a quotation, or a trip and one of its
 * dates, fills the details once; later changes by hand are kept. `filled` names the source for the note.
 */
export function useTripRunFill(form: TripRunForm) {
  const [source, quotationId, tripId, departureId] = useWatch({
    control: form.control,
    name: ['source', 'quotationId', 'tripId', 'departureId'],
  })
  const sources = useTripRunSources({
    quotationId: source === 'quotation' ? quotationId : '',
    tripId: source === 'departure' ? tripId : '',
  })
  const fill = fillOf({ source, quotationId, tripId, departureId }, sources)
  const filledFor = useRef('')

  useEffect(() => {
    if (!fill || filledFor.current === fill.key) return
    filledFor.current = fill.key
    for (const [name, value] of Object.entries(fill.values)) {
      form.setValue(name as keyof TripRunFill, value, { shouldDirty: true })
      form.clearErrors(name as keyof TripRunFill)
    }
  }, [fill, form])

  return { source, sources, filled: fill?.key ?? null }
}
