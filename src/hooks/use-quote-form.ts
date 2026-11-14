'use client'

import { useQuoteRequest } from '@/hooks/use-quote-request'
import { useTripDepartures } from '@/hooks/use-trip-departures'
import { getTurnstileMode, useTurnstile } from '@/hooks/use-turnstile'
import { ROOM_TYPE_ANY, TURNSTILE_DUMMY_TOKEN, WHATSAPP_LINK } from '@/lib/constants'
import { TURNSTILE_FAILED } from '@/lib/contact-details'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import * as page from '@/lib/quote-page'
import { toPageQuoteRequest } from '@/lib/quote-page-request'
import { apiFieldTarget, quotePageSchema, type QuotePageValues, stepOneFields } from '@/lib/quote-page-rules'
import { zodResolver } from '@hookform/resolvers/zod'
import { type BaseSyntheticEvent, useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

type Field = keyof page.QuotePageInput
/** Where focus goes after the next render: a step heading, the answer's heading, or a field with an error. */
export type QuoteFocus = 'step-1' | 'step-2' | 'outcome' | Field | null
export type QuoteAnswer = { kind: 'sent' | 'duplicate'; values: QuotePageValues; addOnNote: string | null }

type Options = { options: page.QuoteOptions; params: URLSearchParams | null; siteKey?: string; isProduction: boolean }

/**
 * The request-a-quote form (spec M1-06 AC-2 to AC-10): two steps, the link prefill, the chosen trip's departures, one
 * request per fill (useQuoteRequest keeps the submission key for retries) and the API's answers.
 */
export function useQuoteForm({ options, params, siteKey, isProduction }: Options) {
  const turnstileMode = getTurnstileMode(siteKey, isProduction)
  const freshToken = turnstileMode === 'skipped' ? TURNSTILE_DUMMY_TOKEN : ''
  const [today] = useState(() => pakistanToday())
  const [prefill] = useState(() => (params ? page.readQuotePrefill(params, options) : null))
  const pendingDate = useRef(prefill?.departureDate ?? null)
  const [isNoteDismissed, setNoteDismissed] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)
  const [answer, setAnswer] = useState<QuoteAnswer | null>(null)
  const [notice, setNotice] = useState<'rate-limited' | null>(null)
  const [focus, setFocus] = useState<QuoteFocus>(null)
  const form = useForm<page.QuotePageInput, unknown, QuotePageValues>({
    resolver: zodResolver(quotePageSchema(today)),
    defaultValues: { ...page.quotePageDefaults(freshToken), ...prefill?.values },
  })
  const [need, tripSlug] = useWatch({ control: form.control, name: ['need', 'trip'] })
  const trip = page.findTrip(options, tripSlug)
  const departures = useTripDepartures(trip)
  const turnstile = useTurnstile({
    siteKey,
    mode: turnstileMode,
    onToken: (token) =>
      form.setValue('turnstileToken', token ?? '', { shouldValidate: Boolean(token) && form.formState.isSubmitted }),
  })
  const request = useQuoteRequest()
  const isBlocked = need === 'transport' && !options.vehicles?.length

  // The link's departure date waits for the trip's departures (AC-4): the matching one, or the date as the start date.
  useEffect(() => {
    const date = pendingDate.current
    if (!date || departures.status === 'loading') return
    pendingDate.current = null
    const id = page.matchDeparture(departures.departures, date)
    if (id) form.setValue('departure', id)
    if (!id && date >= today) form.setValue('tripStart', date)
  }, [departures, today, form])

  // The unmatched link date, kept as the start date, until the visitor picks another trip or starts again.
  const isLinkTrip = !isNoteDismissed && departures.status === 'ready'
  const departureNote = isLinkTrip
    ? page.keptDateNote(prefill?.departureDate ?? null, departures.departures, today)
    : null

  const set = (values: Partial<page.QuotePageInput>) =>
    Object.entries(values).forEach(([field, value]) => form.setValue(field as Field, value as never))

  const showFieldErrors = (values: QuotePageValues, fieldErrors: Record<string, string>) => {
    const known = Object.entries(fieldErrors).flatMap(([apiField, message]) => {
      const target = apiFieldTarget(apiField, values)
      const isCheck = apiField === 'turnstileToken' || apiField === 'website'
      return target ? [{ target, message: isCheck ? TURNSTILE_FAILED : message }] : []
    })
    if (known.length === 0) return showFailure()
    known.forEach(({ target, message }) => form.setError(target, { message }))
    const firstOnStepOne = known.find(({ target }) => stepOneFields(values.need).includes(target))
    if (firstOnStepOne) setStep(1)
    setFocus((firstOnStepOne ?? known[0]!).target)
  }

  const send = async (values: QuotePageValues) => {
    if (turnstileMode === 'unavailable') return
    setNotice(null)
    const result = await request.send(toPageQuoteRequest(values, { options, departures: departures.departures }))
    if (!result) return
    if (result.kind === 'sent' || result.kind === 'duplicate') {
      setAnswer({ kind: result.kind, values, addOnNote: result.kind === 'sent' ? result.addOnNote : null })
      setFocus('outcome')
    }
    if (result.kind === 'rate-limited') setNotice('rate-limited')
    if (result.kind === 'failed') showFailure()
    if (result.kind === 'invalid') showFieldErrors(values, result.fieldErrors)
    // A token works once (API guide 5.7): the next send needs a fresh one.
    if (turnstileMode === 'widget') form.setValue('turnstileToken', '')
    turnstile.reset()
  }

  // handleSubmit runs on the submit event, not while rendering.
  const sendFill = (event?: BaseSyntheticEvent) => form.handleSubmit(send)(event)

  const showFailure = () =>
    toast.error('We could not send your request', {
      description: 'Your details are still on the page. Try again, or send them on WhatsApp.',
      action: { label: 'Try again', onClick: () => void sendFill() },
      cancel: { label: 'WhatsApp', onClick: () => window.open(WHATSAPP_LINK, '_blank', 'noopener') },
    })

  const continueToDetails = async () => {
    if (isBlocked || !(await form.trigger(stepOneFields(need), { shouldFocus: true }))) return
    setStep(2)
    setFocus('step-2')
  }

  return {
    form,
    options,
    today,
    step,
    answer,
    notice,
    focus,
    clearFocus: () => setFocus(null),
    turnstile,
    isSending: request.isSending,
    isBlocked,
    trip,
    departures,
    departureNote,
    // Enter in step 1 acts as "Continue" (AC-6); only step 2 sends.
    submit: (event?: BaseSyntheticEvent) => {
      if (step === 2) return sendFill(event)
      event?.preventDefault()
      return continueToDetails()
    },
    back: () => {
      setStep(1)
      setFocus('step-1')
    },
    chooseTrip: (slug: string) => {
      const chosen = page.findTrip(options, slug)
      setNoteDismissed(true)
      set({ departure: '', ...(chosen && page.tripChoice(chosen, options.destinations)) })
    },
    chooseDestination: (slug: string) => {
      const hotel = page.findHotel(options, form.getValues('hotel'))
      if (hotel && hotel.destination.slug !== slug) set({ hotel: '', roomTypeId: ROOM_TYPE_ANY })
    },
    changeDetails: () => {
      setAnswer(null)
      setStep(1)
      setFocus('step-1')
    },
    sendAnother: () => {
      form.reset(page.quotePageDefaults(freshToken))
      request.startNewFill()
      setAnswer(null)
      setNoteDismissed(true)
      setStep(1)
      setFocus('step-1')
    },
  }
}

export type QuoteFormState = ReturnType<typeof useQuoteForm>
