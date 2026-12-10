'use client'

import { getTurnstileMode, useTurnstile } from '@/hooks/use-turnstile'
import { usePublicApi } from '@/hooks/use-me'
import { ApiError, apiRequest } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { TURNSTILE_DUMMY_TOKEN, WHATSAPP_LINK } from '@/lib/constants'
import { cityRule, contactDetailsShape, optionalText, phoneOf, TURNSTILE_FAILED } from '@/lib/contact-details'
import { PHONE_COUNTRIES } from '@/lib/phone-countries'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { type BaseSyntheticEvent, useRef, useState } from 'react'
import { type FieldPath, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

type ContactRequest = components['schemas']['CreateContactRequestDto']

/** The contact form's rules (spec M1-02 AC-5). The body sent to the API is typed by the generated client. */
export const contactFormSchema = z.object({
  ...contactDetailsShape,
  city: cityRule,
  message: optionalText(2000, 'Use at most 2,000 characters'),
})

export type ContactFormInput = z.input<typeof contactFormSchema>
export type ContactFormValues = z.output<typeof contactFormSchema>

/** The request body (spec M1-02 AC-6): the chosen country's code, and optional fields only when filled. */
export function toContactRequest(values: ContactFormValues): ContactRequest {
  const { email, city, message } = values
  return {
    turnstileToken: values.turnstileToken,
    website: values.website,
    name: values.name,
    ...phoneOf(values),
    preferredContact: values.preferredContact,
    ...(email && { email }),
    ...(city && { city }),
    ...(message && { message }),
  }
}

// API field names → the form field that shows the message (spec M1-02 AC-8).
const FIELD_FOR: Record<string, FieldPath<ContactFormInput>> = {
  name: 'name',
  phoneNumber: 'phoneNumber',
  countryCode: 'phoneNumber',
  email: 'email',
  city: 'city',
  message: 'message',
  turnstileToken: 'turnstileToken',
  website: 'turnstileToken',
}

export type SentTo = { preferredContact: ContactFormValues['preferredContact']; phone: string }
export type ContactNotice = 'rate-limited' | null

const showFailureToast = () =>
  toast.error('We could not send your message', {
    description: 'Your message is still on the page. Try again, or send it on WhatsApp.',
    action: { label: 'WhatsApp', onClick: () => window.open(WHATSAPP_LINK, '_blank', 'noopener') },
  })

/** The contact form (spec M1-02 AC-4 to AC-9): fields, Turnstile, one send at a time, thank-you and failures. */
export function useContactForm({ siteKey, isProduction }: { siteKey?: string; isProduction: boolean }) {
  const turnstileMode = getTurnstileMode(siteKey, isProduction)
  const [defaults] = useState<ContactFormInput>(() => ({
    name: '',
    country: PHONE_COUNTRIES[0]?.value ?? 'pk',
    phoneNumber: '',
    preferredContact: 'whatsapp',
    email: '',
    city: '',
    message: '',
    website: '',
    turnstileToken: turnstileMode === 'skipped' ? TURNSTILE_DUMMY_TOKEN : '',
  }))
  const form = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: defaults,
  })
  const turnstile = useTurnstile({
    siteKey,
    mode: turnstileMode,
    onToken: (token) =>
      form.setValue('turnstileToken', token ?? '', { shouldValidate: Boolean(token) && form.formState.isSubmitted }),
  })
  const [sentTo, setSentTo] = useState<SentTo | null>(null)
  const [notice, setNotice] = useState<ContactNotice>(null)
  const inFlight = useRef(false)
  const publicApi = usePublicApi()
  const mutation = useMutation({
    mutationFn: async (body: ContactRequest) => {
      const api = await publicApi()
      return apiRequest(() => api.POST('/api/v1/public/contact', { body }))
    },
  })

  const showFailure = (error: unknown) => {
    if (error instanceof ApiError && error.status === 429) return setNotice('rate-limited')
    const fieldErrors = error instanceof ApiError && error.status === 400 ? Object.entries(error.fieldErrors) : []
    const known = fieldErrors.filter(([field]) => FIELD_FOR[field])
    if (known.length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.error(`[api] createPublicContactLead failed (status ${error instanceof ApiError ? error.status : 0})`)
      }
      return showFailureToast()
    }
    known.forEach(([field, message], index) => {
      const target = FIELD_FOR[field] as FieldPath<ContactFormInput>
      form.setError(
        target,
        { message: field === 'turnstileToken' ? TURNSTILE_FAILED : message },
        { shouldFocus: index === 0 },
      )
    })
  }

  const send = async (values: ContactFormValues) => {
    if (inFlight.current || turnstileMode === 'unavailable') return
    inFlight.current = true
    setNotice(null)
    const body = toContactRequest(values)
    try {
      await mutation.mutateAsync(body)
      setSentTo({ preferredContact: values.preferredContact, phone: `${body.countryCode} ${body.phoneNumber}` })
      form.reset(defaults)
    } catch (error) {
      showFailure(error)
    } finally {
      inFlight.current = false
      // A token works once (guide 5.7): the next send needs a fresh one.
      if (turnstileMode === 'widget') form.setValue('turnstileToken', '')
      turnstile.reset()
    }
  }

  return {
    form,
    turnstile,
    sentTo,
    notice,
    isSending: mutation.isPending,
    // handleSubmit runs on the submit event, not while rendering.
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(send)(event),
    sendAnother: () => setSentTo(null),
  }
}
