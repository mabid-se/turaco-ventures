'use client'

import { useQuotationPickers } from '@/hooks/use-quotation-pickers'
import { type PreviewRequest, useQuotationPreview } from '@/hooks/use-quotation-preview'
import { ApiError } from '@/lib/api'
import type { Role } from '@/lib/auth'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { type BuilderField, builderFieldOf, linesPerService, savedLinesPerService } from '@/lib/quotation-answers'
import * as q from '@/lib/quotation-builder'
import { builderSchema, firstErrorField } from '@/lib/quotation-rules'
import { type BuilderStep, serviceOfField, stepOfField, stepperStepOf } from '@/lib/quotation-steps'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { type FieldErrors, get, useFieldArray, useForm, useWatch } from 'react-hook-form'

type Options = {
  initial: q.BuilderInput
  leadId: string
  /** The counts a new service starts with (Q4 A). */
  start: q.ServiceStart
  role: Role
  /** A saved draft: its totals show until something changes (AC-10). */
  saved?: q.QuotationDetail
}

export type BuilderTotals = {
  /** Subtotal, discount, total, the super admin's cost and margin, and the lines: all from the API. */
  answer:
    | (Pick<q.QuotationPreview, 'subtotal' | 'discount' | 'total' | 'costTotal' | 'margin'> & { items: q.PricedLine[] })
    | null
  linesByService: Record<number, q.PricedLine[]>
  /** The day the rates were looked up: the travel start date, else today (API M4-02). */
  rateDate: string
  isUpdating: boolean
  failure: 'invalid' | 'failed' | null
  retry: () => void
}

/**
 * The quotation builder's state (spec M4-03 AC-3 to AC-8): the form and its services, the open step (from 1024 px) or
 * stepper step (below), the open service, the live or saved totals, and the marked fields from the form, the preview
 * and a save. A marked field opens its step and service and takes the focus.
 */
export function useQuotationBuilder({ initial, leadId, start, role, saved }: Options) {
  const [today] = useState(() => pakistanToday())
  const form = useForm<q.BuilderInput>({
    resolver: zodResolver(builderSchema),
    defaultValues: initial,
    shouldFocusError: false,
  })
  const services = useFieldArray({ control: form.control, name: 'services' })
  const values = useWatch({ control: form.control }) as q.BuilderInput
  const { isDirty, errors, submitCount } = form.formState
  const [step, setStep] = useState<BuilderStep>('details')
  const [openService, setOpenService] = useState<number | null>(initial.services.length > 0 ? 0 : null)
  const [stepperIndex, setStepperIndex] = useState(0)
  const [focus, setFocus] = useState<{ field: BuilderField } | null>(null)
  const pickers = useQuotationPickers()

  const showsSaved = Boolean(saved) && !isDirty
  const priced = q.pricedServices(values.services)
  const request: PreviewRequest | null =
    showsSaved || priced.items.length === 0
      ? null
      : { body: q.quotationBodyOf(values, leadId), indexes: priced.indexes }
  const preview = useQuotationPreview(request)
  const previewErrors: Partial<Record<BuilderField, string>> = Object.fromEntries(
    Object.entries(preview.fieldErrors).flatMap(([apiField, message]) => {
      const field = builderFieldOf(apiField, priced.indexes)
      return field ? [[field, message]] : []
    }),
  )

  // A focus request runs once the step and service that hold the field are open.
  useEffect(() => {
    if (focus) form.setFocus(focus.field)
  }, [focus, form])

  const showField = (field: BuilderField) => {
    setStep(stepOfField(field))
    const service = serviceOfField(field)
    if (service !== null) setOpenService(service)
    setStepperIndex(stepperStepOf(field, form.getValues('services')))
    setFocus({ field })
  }

  const answer = preview.answer
  const totals: BuilderTotals =
    showsSaved && saved
      ? {
          answer: saved,
          linesByService: savedLinesPerService(saved.items),
          rateDate: saved.travelStartDate ?? today,
          isUpdating: false,
          failure: null,
          retry: preview.retry,
        }
      : {
          answer: answer?.preview ?? null,
          linesByService: answer
            ? linesPerService(answer.request.body.items, answer.request.indexes, answer.preview.items)
            : {},
          rateDate: answer?.request.body.travelStartDate ?? today,
          ...{ isUpdating: preview.isUpdating, failure: preview.failure, retry: preview.retry },
        }

  return {
    form,
    values,
    services: services.fields,
    today,
    pickers,
    totals,
    isDirty,
    canSeeCost: role === 'super_admin',
    step,
    setStep,
    openService,
    toggleService: (index: number) => setOpenService((open) => (open === index ? null : index)),
    stepperIndex,
    setStepperIndex,
    canAddService: services.fields.length < q.MAX_SERVICES,
    /** Adds a service, open, and gives its place. */
    addService: (kind: q.ServiceKind) => {
      services.append(q.newService(kind, start), { shouldFocus: false })
      setOpenService(services.fields.length)
      return services.fields.length
    },
    removeService: (index: number) => {
      services.remove(index)
      setOpenService(null)
    },
    /** The message under a field: the form's own check or a save first, then the preview's. */
    errorOf: (field: BuilderField): string | undefined =>
      (get(errors, field) as { message?: string } | undefined)?.message ?? previewErrors[field],
    showsMarkedFields: submitCount > 0 && Object.keys(errors).length > 0,
    showFirstError: (formErrors: FieldErrors<q.BuilderInput>) => {
      const field = firstErrorField(formErrors as Record<string, unknown>)
      if (field) showField(field)
    },
    /** The API's 400 on a save, each message under its field; false when it names no field the form knows. */
    showSaveErrors: (error: unknown) => {
      if (!(error instanceof ApiError) || error.status !== 400) return false
      const indexes = form.getValues('services').map((_, index) => index)
      const known = Object.entries(error.fieldErrors).flatMap(([apiField, message]) => {
        const field = builderFieldOf(apiField, indexes)
        return field ? [{ field, message }] : []
      })
      if (known.length === 0) return false
      for (const { field, message } of known) form.setError(field, { message })
      showField(known[0]!.field)
      return true
    },
  }
}

export type QuotationBuilderState = ReturnType<typeof useQuotationBuilder>
