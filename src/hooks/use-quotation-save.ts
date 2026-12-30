'use client'

import type { LeadDetail } from '@/hooks/use-lead-detail'
import { type QuotationBuilderState, useQuotationBuilder } from '@/hooks/use-quotation-builder'
import { useCreateQuotation, useUpdateQuotation } from '@/hooks/use-quotations'
import { ApiError } from '@/lib/api'
import { quotationPageLink, type Role } from '@/lib/auth'
import {
  type BuilderInput,
  builderFromLead,
  builderFromQuotation,
  changesOf,
  DEFAULT_START,
  type QuotationDetail,
  quotationBodyOf,
  serviceStartOf,
} from '@/lib/quotation-builder'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

/** A lead in these statuses becomes Quoted with its first quotation (API M4-03 AC-4). */
const MOVES_TO_QUOTED: readonly LeadDetail['status'][] = ['new', 'in_discussion']

/**
 * What a failed save shows (spec M4-03 Error behavior): field errors under their fields, a 409 with Reload, a 413 (spec M9-10), the API's
 * message for a 403 or 404, and for anything else a toast that keeps the form. A 401 goes to sign in (useSignInOn).
 */
function showSaveFailure(builder: QuotationBuilderState, error: unknown, reload?: () => void) {
  if (error instanceof ApiError && error.isUnauthorized) return
  if (builder.showSaveErrors(error)) return
  if (error instanceof ApiError && error.status === 409 && reload) {
    toast.error('Only a draft quotation can be changed', { action: { label: 'Reload', onClick: reload } })
    return
  }
  if (error instanceof ApiError && (error.status === 404 || error.isForbidden)) {
    toast.error(error.message)
    return
  }
  if (error instanceof ApiError && error.status === 413) {
    toast.error('Request is too large', {
      description: 'Your changes are still here. Make the details of the days shorter, then save again.',
    })
    return
  }
  toast.error('We could not save the quotation', {
    description: 'Your changes are still here. Check your connection and try again.',
  })
}

/** A new quotation from its lead (spec M4-03 AC-2, AC-9): one `createQuotation`, then the draft's page. */
export function useNewQuotation(lead: LeadDetail, role: Role) {
  const [initial] = useState(() => builderFromLead(lead, pakistanToday()))
  const builder = useQuotationBuilder({ initial, leadId: lead.id, start: serviceStartOf(lead), role })
  const create = useCreateQuotation()
  const router = useRouter()

  const save = async (values: BuilderInput) => {
    try {
      const quotation = await create.mutateAsync(quotationBodyOf(values, lead.id))
      const quoted = MOVES_TO_QUOTED.includes(lead.status) ? { description: `${lead.leadNumber} is now Quoted.` } : {}
      toast.success(`Quotation ${quotation.number} created`, quoted)
      router.push(quotationPageLink(quotation.id))
    } catch (error) {
      showSaveFailure(builder, error)
    }
  }

  return {
    ...builder,
    submit: builder.form.handleSubmit(save, builder.showFirstError),
    // Off from the click until the draft's page opens, so a second click cannot make a second quotation.
    isSaving: create.isPending || create.isSuccess,
    canSave: true,
  }
}

/**
 * A draft (spec M4-03 AC-10): "Save draft" stays off until something changes and sends only what changed; the
 * answer becomes the form's new starting point.
 */
export function useEditQuotation(quotation: QuotationDetail, lead: LeadDetail | null, role: Role, reload: () => void) {
  const [initial] = useState(() => builderFromQuotation(quotation))
  const start = lead ? serviceStartOf(lead) : DEFAULT_START
  const builder = useQuotationBuilder({ initial, leadId: quotation.lead.id, start, role, saved: quotation })
  const update = useUpdateQuotation(quotation.id)

  const save = async (values: BuilderInput) => {
    const before = builder.form.formState.defaultValues as BuilderInput
    try {
      const saved = await update.mutateAsync(changesOf(values, before))
      builder.form.reset(builderFromQuotation(saved))
      toast.success(`${saved.number} saved`)
    } catch (error) {
      showSaveFailure(builder, error, reload)
    }
  }

  return {
    ...builder,
    submit: builder.form.handleSubmit(save, builder.showFirstError),
    isSaving: update.isPending,
    canSave: builder.isDirty,
  }
}

export type QuotationForm = ReturnType<typeof useNewQuotation>
