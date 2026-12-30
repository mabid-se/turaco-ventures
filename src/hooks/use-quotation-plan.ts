'use client'

import type { QuotationPickers } from '@/hooks/use-quotation-pickers'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { BuilderInput } from '@/lib/quotation-builder'
import { hasPlanContent, newDay, planFromTrip, type TripPlan } from '@/lib/quotation-plan'
import { tripLabel } from '@/lib/quote-page'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useFieldArray, type UseFormReturn } from 'react-hook-form'

type Trip = { id: string; title: string }
type CopyStatus = 'idle' | 'loading' | 'copied' | 'not-found' | 'failed'
type Question = { trip: Trip; plan: TripPlan | null }

/**
 * "Start from a trip" (spec M9-10 AC-2, AC-3): the trip of Services is offered first. A copy fills the form and saves
 * nothing. It asks before replacing a plan, also one typed while the trip was loading; a failure changes nothing.
 */
function usePlanCopy(form: UseFormReturn<BuilderInput>, values: BuilderInput, trips: QuotationPickers['trips']) {
  const client = useQueryClient()
  const [picked, setPicked] = useState<string | null>(null)
  const [answer, setAnswer] = useState<{ status: CopyStatus; title: string }>({ status: 'idle', title: '' })
  const [question, setQuestion] = useState<Question | null>(null)
  const [error, setError] = useState<unknown>(null)
  useSignInOn([error])

  const inServices = values.services.find((service) => service.tripId)?.tripId
  const first = trips.find((trip) => trip.id === inServices)
  const tripId = picked ?? first?.id ?? ''
  const listed = first ? [first, ...trips.filter((trip) => trip !== first)] : trips

  const fill = (trip: Trip, plan: TripPlan) => {
    const isChecked = form.formState.submitCount > 0
    for (const [field, value] of Object.entries(planFromTrip(plan))) {
      form.setValue(field as keyof BuilderInput, value, { shouldDirty: true, shouldValidate: isChecked })
    }
    setAnswer({ status: 'copied', title: trip.title })
  }

  const load = async (trip: Trip, mayReplace: boolean) => {
    setAnswer({ status: 'loading', title: trip.title })
    try {
      const plan = await client.fetchQuery({
        queryKey: ['admin', 'trips', 'quotation-plan', trip.id],
        queryFn: () =>
          apiRequest(() =>
            sessionApiClient.GET('/api/v1/admin/trips/{id}/quotation-plan', { params: { path: { id: trip.id } } }),
          ),
        staleTime: 0,
      })
      if (mayReplace || !hasPlanContent(form.getValues())) return fill(trip, plan)
      setAnswer({ status: 'idle', title: '' })
      setQuestion({ trip, plan })
    } catch (failure) {
      setError(failure)
      const isMissing = failure instanceof ApiError && failure.status === 404
      setAnswer({ status: isMissing ? 'not-found' : 'failed', title: trip.title })
    }
  }

  return {
    options: listed.map((trip) => ({ value: trip.id, label: tripLabel(trip) })),
    tripId,
    pick: (id: string) => {
      setPicked(id)
      setAnswer((old) => (old.status === 'loading' ? old : { status: 'idle', title: '' }))
    },
    ...answer,
    copy: () => {
      const trip = trips.find((one) => one.id === tripId)
      if (!trip) return
      if (hasPlanContent(form.getValues())) setQuestion({ trip, plan: null })
      else void load(trip, false)
    },
    /** The trip that waits for "Replace the plan?", or null. */
    replacing: question?.trip.title ?? null,
    cancelReplace: () => setQuestion(null),
    replace: () => {
      if (!question) return
      setQuestion(null)
      if (question.plan) fill(question.trip, question.plan)
      else void load(question.trip, true)
    },
  }
}

/** The plan of the quotation builder (spec M9-10): its days, one open at a time, and "Start from a trip". */
export function useQuotationPlan(
  form: UseFormReturn<BuilderInput>,
  values: BuilderInput,
  trips: QuotationPickers['trips'],
) {
  const days = useFieldArray({ control: form.control, name: 'days' })
  const [openDay, setOpenDay] = useState<number | null>(null)
  const copy = usePlanCopy(form, values, trips)

  return {
    copy,
    days: days.fields,
    openDay,
    setOpenDay,
    addDay: () => {
      days.append(newDay(), { shouldFocus: false })
      setOpenDay(days.fields.length)
    },
    moveDay: (from: number, to: number) => {
      days.move(from, to)
      setOpenDay(to)
    },
    removeDay: (index: number) => {
      days.remove(index)
      setOpenDay(null)
    },
  }
}
