'use client'

import { useQuoteRequest } from '@/hooks/use-quote-request'
import { getTurnstileMode, useTurnstile } from '@/hooks/use-turnstile'
import { PICKUP_CITIES, ROOM_TYPE_ANY, TURNSTILE_DUMMY_TOKEN } from '@/lib/constants'
import { TURNSTILE_FAILED } from '@/lib/contact-details'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { PHONE_COUNTRIES } from '@/lib/phone-countries'
import {
  type QuoteFormInput,
  type QuoteFormValues,
  type QuoteItem,
  quoteFormSchema,
  toQuoteRequest,
} from '@/lib/quote-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { type BaseSyntheticEvent, useState } from 'react'
import { type FieldPath, useForm } from 'react-hook-form'

// API field names → the dialog field that shows the message (spec M1-05 AC-10).
const FIELD_FOR = (kind: QuoteItem['kind']): Record<string, FieldPath<QuoteFormInput>> => ({
  travelStartDate: kind === 'hotel' ? 'checkIn' : 'startDate',
  travelEndDate: 'checkOut',
  days: 'days',
  'hotels.0.rooms': 'rooms',
  'hotels.0.roomTypeId': 'roomTypeId',
  'vehicles.0.vehicles': 'vehicles',
  startCity: 'pickup',
  ...{ adults: 'adults', children: 'childCount', name: 'name', phoneNumber: 'phoneNumber', countryCode: 'phoneNumber' },
  ...{ email: 'email', notes: 'notes', turnstileToken: 'turnstileToken', website: 'turnstileToken' },
})

const ITEM_DEFAULTS = {
  ...{ roomTypeId: ROOM_TYPE_ANY, rooms: '1', checkIn: '', checkOut: '' },
  ...{
    vehicles: '1',
    pickup: PICKUP_CITIES[0]!.value,
    otherCity: '',
    startDate: '',
    days: '3',
    adults: '2',
    childCount: '0',
  },
  notes: '',
}

export type { QuoteFormInput, QuoteItem }

export type QuoteOutcome = 'form' | 'sent' | 'duplicate'
export type QuoteNotice = 'rate-limited' | 'failed' | null

const itemId = (item: QuoteItem) => (item.kind === 'hotel' ? item.hotel.id : item.vehicle.id)

/**
 * One quote dialog per page (spec M1-05 AC-6 to AC-10): open it with a hotel or vehicle, send, and show what the API
 * answered. "Your details" stay while the visitor is on the page (Decision Q4); a new item, or the same item after
 * "Request sent", starts a new fill with the item fields and notes reset and a new submission key.
 */
export function useQuoteDialog({ siteKey, isProduction }: { siteKey?: string; isProduction: boolean }) {
  const turnstileMode = getTurnstileMode(siteKey, isProduction)
  const freshToken = turnstileMode === 'skipped' ? TURNSTILE_DUMMY_TOKEN : ''
  const [today] = useState(() => pakistanToday())
  const [item, setItem] = useState<QuoteItem | null>(null)
  const [isOpen, setOpen] = useState(false)
  const [outcome, setOutcome] = useState<QuoteOutcome>('form')
  const [notice, setNotice] = useState<QuoteNotice>(null)
  const form = useForm<QuoteFormInput, unknown, QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema(today)),
    defaultValues: {
      kind: 'hotel',
      ...ITEM_DEFAULTS,
      ...{ name: '', country: PHONE_COUNTRIES[0]?.value ?? 'pk', phoneNumber: '' },
      ...{ preferredContact: 'whatsapp', email: '', website: '', turnstileToken: freshToken },
    },
  })
  const turnstile = useTurnstile({
    siteKey,
    mode: turnstileMode,
    onToken: (token) =>
      form.setValue('turnstileToken', token ?? '', { shouldValidate: Boolean(token) && form.formState.isSubmitted }),
  })
  const request = useQuoteRequest()

  const open = (next: QuoteItem) => {
    if (!item || outcome === 'sent' || itemId(item) !== itemId(next)) {
      form.reset({ ...form.getValues(), ...ITEM_DEFAULTS, kind: next.kind, turnstileToken: freshToken })
      request.startNewFill()
    }
    setItem(next)
    setOutcome('form')
    setNotice(null)
    setOpen(true)
  }

  const showFieldErrors = (kind: QuoteItem['kind'], fieldErrors: Record<string, string>) => {
    const known = Object.entries(fieldErrors).filter(([field]) => FIELD_FOR(kind)[field])
    if (known.length === 0) return setNotice('failed')
    known.forEach(([field, message], index) => {
      const isCheck = field === 'turnstileToken' || field === 'website'
      form.setError(
        FIELD_FOR(kind)[field]!,
        { message: isCheck ? TURNSTILE_FAILED : message },
        { shouldFocus: index === 0 },
      )
    })
  }

  const send = async (values: QuoteFormValues) => {
    if (!item || turnstileMode === 'unavailable') return
    setNotice(null)
    const result = await request.send(toQuoteRequest(values, item))
    if (!result) return
    if (result.kind === 'sent') setOutcome('sent')
    if (result.kind === 'duplicate') setOutcome('duplicate')
    if (result.kind === 'rate-limited' || result.kind === 'failed') setNotice(result.kind)
    if (result.kind === 'invalid') showFieldErrors(item.kind, result.fieldErrors)
    // A token works once (API guide 5.7): the next send needs a fresh one.
    if (turnstileMode === 'widget') form.setValue('turnstileToken', '')
    turnstile.reset()
  }

  return {
    item,
    isOpen,
    close: () => setOpen(false),
    open,
    form,
    turnstile,
    today,
    outcome,
    notice,
    isSending: request.isSending,
    // handleSubmit runs on the submit event, not while rendering.
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(send)(event),
    changeDetails: () => setOutcome('form'),
  }
}

export type QuoteDialogState = ReturnType<typeof useQuoteDialog>
