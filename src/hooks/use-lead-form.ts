'use client'

import { type LeadDetail, leadDetailQueryKey, type LeadUpdate, refreshLeadLists } from '@/hooks/use-lead-detail'
import { useTripDepartures } from '@/hooks/use-trip-departures'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { leadPageLink, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import {
  changedLeadFields,
  type LeadBody,
  leadBodyOf,
  leadFieldOf,
  leadFormDefaults,
  type LeadFormInput,
  leadFormSchema,
  leadFormValues,
} from '@/lib/lead-form'
import { findTrip, type QuoteOptions, tripChoice } from '@/lib/quote-page'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { type Resolver, useForm, type UseFormReturn, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

export type LeadForm = UseFormReturn<LeadFormInput>

const SAVE_FAILED = 'We could not save the lead'
const STILL_THERE = 'Your details are still in the form. Check your connection and try again.'

/** The form, its lists and the chosen trip's departures; choosing a trip fills its destination, days and city. */
function useLeadFields(options: QuoteOptions, initial: LeadFormInput) {
  const [today] = useState(() => pakistanToday())
  const form = useForm<LeadFormInput>({
    resolver: zodResolver(leadFormSchema(today, initial)) as unknown as Resolver<LeadFormInput>,
    defaultValues: initial,
  })
  const tripSlug = useWatch({ control: form.control, name: 'trip' })
  const departures = useTripDepartures(findTrip(options, tripSlug))

  const chooseTrip = (slug: string) => {
    form.setValue('departure', '')
    const trip = findTrip(options, slug)
    if (!trip) return
    const choice = tripChoice(trip, options.destinations)
    if (choice.destination) form.setValue('destination', choice.destination)
    form.setValue('days', choice.tripDays)
    form.setValue('startCity', choice.startCity)
    form.setValue('otherCity', choice.tripOtherCity)
  }
  return { form, today, options, departures, chooseTrip }
}

export type LeadFields = ReturnType<typeof useLeadFields>

/**
 * What a failed save shows (spec M4-02 AC-6, AC-10, Error behavior): field errors under their fields with focus on
 * the first, a 401 to sign in, a 403's message, a 404 to the not-found page, anything else a toast.
 */
function useSaveFailure(form: LeadForm, page: string, onGone?: () => void) {
  const router = useRouter()
  return (error: unknown) => {
    if (error instanceof ApiError && error.isUnauthorized) return router.replace(withNext(LOGIN_PAGE_LINK, page))
    if (error instanceof ApiError && error.isForbidden) return void toast.error(error.message)
    if (error instanceof ApiError && error.status === 404 && onGone) return onGone()
    const fields = error instanceof ApiError ? Object.entries(error.fieldErrors) : []
    const known = fields.flatMap(([apiField, message]) => {
      const field = leadFieldOf(apiField)
      return field ? [{ field, message }] : []
    })
    if (known.length === 0) return void toast.error(SAVE_FAILED, { description: STILL_THERE })
    for (const { field, message } of known) form.setError(field, { message })
    form.setFocus(known[0]!.field)
  }
}

type Me = { id: string; canAssign: boolean }

/** "Add lead" (spec M4-02 AC-4, AC-5): one `createLead` per fill, the same submission key on every retry. */
export function useNewLeadForm(options: QuoteOptions, me: Me) {
  const fields = useLeadFields(options, leadFormDefaults())
  const [submissionKey] = useState(() => crypto.randomUUID())
  const client = useQueryClient()
  const router = useRouter()
  const create = useMutation({
    mutationFn: (body: LeadBody) =>
      apiRequest(() => sessionApiClient.POST('/api/v1/admin/leads', { body: { ...body, submissionKey } })),
  })
  const onError = useSaveFailure(fields.form, '/admin/leads/new')

  const submit = fields.form.handleSubmit((values) => {
    if (create.isPending) return
    const assignee = me.canAssign && values.assignee ? { assignedToId: values.assignee } : {}
    create.mutate(
      { ...leadBodyOf(values, options), ...assignee },
      {
        onSuccess: (lead) => {
          refreshLeadLists(client)
          toast.success(`Lead ${lead.leadNumber} added`, { description: 'Opening its page.' })
          router.push(leadPageLink(lead.id))
        },
        onError,
      },
    )
  })
  return { ...fields, submit, isPending: create.isPending }
}

/** "Edit details" (spec M4-02 AC-8): the changed fields in one `updateLead`; nothing changed opens the lead page. */
export function useEditLeadForm(lead: LeadDetail, options: QuoteOptions) {
  const initial = leadFormValues(lead, options)
  const fields = useLeadFields(options, initial)
  const [isGone, setGone] = useState(false)
  const client = useQueryClient()
  const router = useRouter()
  const update = useMutation({
    mutationFn: (body: LeadUpdate) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/leads/{id}', { params: { path: { id: lead.id } }, body })),
  })
  const onError = useSaveFailure(fields.form, `${leadPageLink(lead.id)}/edit`, () => setGone(true))

  const submit = fields.form.handleSubmit((values) => {
    if (update.isPending) return
    const body = changedLeadFields(leadBodyOf(initial, options), leadBodyOf(values, options)) as LeadUpdate
    if (Object.keys(body).length === 0) return router.push(leadPageLink(lead.id))
    update.mutate(body, {
      onSuccess: (saved) => {
        client.setQueryData(leadDetailQueryKey(lead.id), saved)
        refreshLeadLists(client)
        toast.success('Lead updated', { description: "The change is in the lead's history." })
        router.push(leadPageLink(lead.id))
      },
      onError,
    })
  })
  return { ...fields, submit, isPending: update.isPending, isGone }
}
