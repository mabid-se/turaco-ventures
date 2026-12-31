'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { get, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import { knownErrorsOf, useTripCostPreview } from '@/hooks/use-trip-cost-preview'
import { useSaveTripCost } from '@/hooks/use-trip-costs'
import { ApiError } from '@/lib/api'
import { pricedOf } from '@/lib/trip-cost-results'
import { versionSchema } from '@/lib/trip-cost-rules'
import {
  costBodyOf,
  costChangesOf,
  type CostField,
  type CostLineType,
  firstCostError,
  isSameVersion,
  newCostCity,
  newCostLine,
  type TripCost,
  type VersionInput,
} from '@/lib/trip-costs'

/** `ready`: the results belong to the form. Every other state keeps the last results and says why. */
export type ResultsState = 'ready' | 'updating' | 'unfinished' | 'invalid' | 'failed'

type Options = {
  tripId: string
  /** The saved version; without it the form makes a new one from `start`. */
  version?: TripCost
  start: () => VersionInput
  onSaved: () => void
}

/** One version's form (spec M9-01 AC-3 to AC-6): its lines and cities, the results beside it, and one Save. */
export function useTripCostForm({ tripId, version, start, onSaved }: Options) {
  const [initial] = useState(start)
  // The saved figures belong to the lines the form opened with, whatever order they are in now.
  const [savedPriced] = useState(
    () =>
      version &&
      pricedOf(
        version,
        version,
        initial.lines.map((line) => line.key),
      ),
  )
  const form = useForm<VersionInput>({
    resolver: zodResolver(versionSchema),
    defaultValues: initial,
    mode: 'onTouched',
    shouldFocusError: false,
  })
  const lines = useFieldArray({ control: form.control, name: 'lines', keyName: 'rowId' })
  const cities = useFieldArray({ control: form.control, name: 'cities', keyName: 'rowId' })
  const values = useWatch({ control: form.control }) as VersionInput
  const { errors, submitCount } = form.formState
  const save = useSaveTripCost(tripId)

  const isChanged = !isSameVersion(values, initial)
  const isFinished = versionSchema.safeParse(values).success
  const showsSaved = !isChanged && savedPriced !== undefined
  const request =
    showsSaved || !isFinished ? null : { body: costBodyOf(values), keys: values.lines.map((line) => line.key) }
  const preview = useTripCostPreview(tripId, request)

  const hasMarked = Object.keys(errors).length > 0
  const resultsState = (): ResultsState => {
    if (showsSaved) return 'ready'
    if (hasMarked) return 'invalid'
    if (!isFinished) return 'unfinished'
    if (preview.isUpdating) return 'updating'
    if (preview.errors.length > 0) return 'invalid'
    return preview.hasFailed ? 'failed' : 'ready'
  }

  const showFirstError = (marked: Record<string, unknown>) => {
    const field = firstCostError(marked)
    if (field) form.setFocus(field)
  }

  const submit = form.handleSubmit(async (sent) => {
    if (version && !isChanged) return onSaved()
    try {
      const saved = await save.mutateAsync(
        version ? { id: version.id, changes: costChangesOf(sent, initial) } : { body: costBodyOf(sent) },
      )
      toast.success('Version saved', { description: saved.name })
      onSaved()
    } catch (error) {
      if (error instanceof ApiError && error.isUnauthorized) return
      const known = knownErrorsOf(error)
      for (const { field, message } of known) form.setError(field, { message })
      if (known[0]) return form.setFocus(known[0].field)
      toast.error('We could not save the version', { description: 'Your numbers are still here. Please try again.' })
    }
  }, showFirstError)

  return {
    form,
    values,
    lines: lines.fields,
    cities: cities.fields,
    addLine: (type: CostLineType) => lines.append(newCostLine(type), { shouldFocus: false }),
    moveLine: lines.move,
    removeLine: lines.remove,
    addCity: () => cities.append(newCostCity()),
    removeCity: cities.remove,
    /** The form's own check or a save first, then the preview's. */
    errorOf: (field: CostField): string | undefined =>
      (get(errors, field) as { message?: string } | undefined)?.message ??
      preview.errors.find((error) => error.field === field)?.message,
    isMarked: submitCount > 0 && hasMarked,
    isNew: version === undefined,
    isChanged,
    isSaving: save.isPending,
    results: {
      priced: showsSaved ? savedPriced : (preview.priced ?? savedPriced ?? null),
      state: resultsState(),
      retry: preview.retry,
    },
    submit,
  }
}

export type TripCostForm = ReturnType<typeof useTripCostForm>
