'use client'

import { useQuoteRequest } from '@/hooks/use-quote-request'
import { useTripDepartures } from '@/hooks/use-trip-departures'
import { getTurnstileMode, useTurnstile } from '@/hooks/use-turnstile'
import { TURNSTILE_DUMMY_TOKEN, WHATSAPP_LINK } from '@/lib/constants'
import { TURNSTILE_FAILED } from '@/lib/contact-details'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import * as quick from '@/lib/quick-quote'
import { toQuickQuoteRequest } from '@/lib/quick-quote-request'
import { findTrip, type QuoteOptions } from '@/lib/quote-page'
import { zodResolver } from '@hookform/resolvers/zod'
import { type BaseSyntheticEvent, useEffect, useRef, useState } from 'react'
import { type FieldErrors, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

type Field = keyof quick.QuickQuoteInput
type Step = quick.QuickQuoteStep
/** Where focus goes after the next render: the open step's (or the answer's) heading, or a field with an error. */
export type QuickQuoteFocus = 'heading' | Field | null
export type QuickQuoteAnswer = { kind: 'sent' | 'duplicate'; values: quick.QuickQuoteValues }

type Options = { options: QuoteOptions; opening: quick.QuickQuoteOpening; siteKey?: string; isProduction: boolean }

const STEPS: Step[] = [1, 2, 3, 4]

/**
 * The quick quote (spec M4-07 AC-1 to AC-7): four steps, "Next" checks the open one, the opening's item and departure,
 * one request per fill (useQuoteRequest keeps the submission key for retries) and the API's answers.
 */
export function useQuickQuote({ options, opening, siteKey, isProduction }: Options) {
  const turnstileMode = getTurnstileMode(siteKey, isProduction)
  const freshToken = turnstileMode === 'skipped' ? TURNSTILE_DUMMY_TOKEN : ''
  const [today] = useState(() => pakistanToday())
  const [start] = useState(() => quick.openingValues(opening, options))
  const pendingDate = useRef(start.departureDate)
  const [step, setStep] = useState<Step>(1)
  const [furthest, setFurthest] = useState<Step>(1)
  const [answer, setAnswer] = useState<QuickQuoteAnswer | null>(null)
  const [notice, setNotice] = useState<'rate-limited' | null>(null)
  const [focus, setFocus] = useState<QuickQuoteFocus>(null)
  const form = useForm<quick.QuickQuoteInput, unknown, quick.QuickQuoteValues>({
    resolver: zodResolver(quick.quickQuoteSchema(today)),
    defaultValues: { ...quick.quickQuoteDefaults(freshToken), ...start.values },
  })
  const [need, tripSlug] = useWatch({ control: form.control, name: ['need', 'trip'] })
  const trip = need === 'trip' ? findTrip(options, tripSlug) : null
  const departures = useTripDepartures(trip)
  const hasDepartures = departures.status === 'ready' && quick.openDepartures(departures.departures).length > 0
  const turnstile = useTurnstile({
    siteKey,
    mode: turnstileMode,
    onToken: (token) =>
      form.setValue('turnstileToken', token ?? '', { shouldValidate: Boolean(token) && form.formState.isSubmitted }),
  })
  const request = useQuoteRequest()

  // The rules ask for a departure only while the trip has dates to choose.
  useEffect(() => {
    if (form.getValues('hasDepartures') !== hasDepartures) form.setValue('hasDepartures', hasDepartures)
  }, [hasDepartures, form])

  // A departure from the link or the trip page waits for the trip's dates: the matching one, else its own date.
  useEffect(() => {
    const date = pendingDate.current
    if (!date || departures.status === 'loading') return
    pendingDate.current = null
    const id = quick.matchDeparture(departures.departures, date)
    if (id) return form.setValue('departure', id)
    if (date < today) return
    if (departures.status === 'ready' && hasDepartures) form.setValue('departure', quick.OWN_DATES)
    form.setValue('date', date)
  }, [departures, hasDepartures, today, form])

  const goTo = (next: Step) => {
    setStep(next)
    setFurthest((reached) => (next > reached ? next : reached))
    setFocus('heading')
  }

  const showFailure = () =>
    toast.error('We could not send your request', {
      description: 'Your details are still here. Try again, or send them on WhatsApp.',
      action: { label: 'Try again', onClick: () => void sendFill() },
      cancel: { label: 'WhatsApp', onClick: () => window.open(WHATSAPP_LINK, '_blank', 'noopener') },
    })

  /** Marks a field and opens its step (AC-7). */
  const showOn = (field: Field) => {
    setStep(quick.stepOf(field))
    setFocus(field)
  }

  const showFieldErrors = (values: quick.QuickQuoteValues, fieldErrors: Record<string, string>) => {
    const known = Object.entries(fieldErrors).flatMap(([apiField, message]) => {
      const target = quick.apiFieldTarget(apiField, values)
      const isCheck = apiField === 'turnstileToken' || apiField === 'website'
      return target ? [{ target, message: isCheck ? TURNSTILE_FAILED : message }] : []
    })
    if (known.length === 0) return showFailure()
    known.forEach(({ target, message }) => form.setError(target, { message }))
    showOn(known[0]!.target)
  }

  const send = async (values: quick.QuickQuoteValues) => {
    if (turnstileMode === 'unavailable') return
    setNotice(null)
    const context = { options, departures: departures.departures }
    const result = await request.send(toQuickQuoteRequest(values, context))
    if (!result) return
    if (result.kind === 'sent' || result.kind === 'duplicate') {
      setAnswer({ kind: result.kind, values })
      setFocus('heading')
    }
    if (result.kind === 'rate-limited') setNotice('rate-limited')
    if (result.kind === 'failed') showFailure()
    if (result.kind === 'invalid') showFieldErrors(values, result.fieldErrors)
    // A token works once (API guide 5.7): the next send needs a fresh one.
    if (turnstileMode === 'widget') form.setValue('turnstileToken', '')
    turnstile.reset()
  }

  // A field changed on an earlier step may break a later one: open the first step with an error.
  const showFirstError = (errors: FieldErrors<quick.QuickQuoteInput>) => {
    const first = STEPS.flatMap((item) => quick.STEP_FIELDS[item]).find((field) => errors[field])
    if (first) showOn(first)
  }

  // handleSubmit runs on the submit event, not while rendering.
  const sendFill = (event?: BaseSyntheticEvent) => form.handleSubmit(send, showFirstError)(event)

  const next = async () => {
    if (!(await form.trigger(quick.STEP_FIELDS[step], { shouldFocus: true }))) return
    goTo((step + 1) as Step)
  }

  return {
    form,
    options,
    today,
    step,
    furthest,
    answer,
    notice,
    focus,
    clearFocus: () => setFocus(null),
    turnstile,
    isSending: request.isSending,
    trip,
    departures,
    hasDepartures,
    goTo,
    // Enter on steps 1 to 3 acts as "Next"; only step 4 sends.
    submit: (event?: BaseSyntheticEvent) => {
      if (step === 4) return sendFill(event)
      event?.preventDefault()
      return next()
    },
    back: () => goTo((step - 1) as Step),
    changeDetails: () => {
      setAnswer(null)
      goTo(1)
    },
    sendAnother: () => {
      form.reset(quick.quickQuoteDefaults(freshToken))
      request.startNewFill()
      setAnswer(null)
      setStep(1)
      setFurthest(1)
      setFocus('heading')
    },
  }
}

export type QuickQuoteState = ReturnType<typeof useQuickQuote>
