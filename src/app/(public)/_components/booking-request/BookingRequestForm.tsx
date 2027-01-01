'use client'

import FreshLink from '@/app/_components/shared/FreshLink'
import DateField from '@/app/_components/shared/form/DateField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { useCreateBookingRequest } from '@/hooks/use-booking-requests'
import type { Me } from '@/hooks/use-me'
import { PROFILE_PAGE_LINK } from '@/lib/account'
import { ApiError } from '@/lib/api'
import { type BookingItem, DATE_LABELS } from '@/lib/booking-request'
import { bookingRequestSchema, type BookingRequestValues, toBookingRequestBody } from '@/lib/booking-request-form'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { displayPhone } from '@/lib/leads'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, type FieldPath, useForm, useWatch } from 'react-hook-form'

const WHATSAPP_TAIL = 'or message us on WhatsApp.'
/** The form-wide lines (spec M5-05 AC-5, error behavior); the values stay in the form. */
const ALERTS = {
  'too-many': `Too many requests. Please wait a minute and try again, ${WHATSAPP_TAIL}`,
  failed: `We could not reach the server. Please try again in a minute, ${WHATSAPP_TAIL}`,
} as const
type Alert = keyof typeof ALERTS | 'gone'
const FIELDS = new Set(['travelStartDate', 'travelEndDate', 'people', 'notes'])

/** Who we reply to (spec M5-05 AC-2): the name and phone, or the email when there is no phone (Q1 A). */
const ReplyLine = ({ user }: { user: Pick<Me, 'name' | 'phone' | 'email'> }) => {
  if (!user.phone) {
    return (
      <p className="text-sm text-muted-foreground">
        We reply by email to {user.email}.{' '}
        <FreshLink href={PROFILE_PAGE_LINK} className="font-semibold underline underline-offset-4">
          Add a phone in your profile
        </FreshLink>{' '}
        for a faster answer.
      </p>
    )
  }
  return (
    <p className="text-sm text-muted-foreground">
      We reply to <span className="font-semibold text-foreground">{user.name}</span> on{' '}
      <span className="font-semibold text-foreground tabular-nums select-text">{displayPhone(user.phone)}</span>.{' '}
      <FreshLink href={PROFILE_PAGE_LINK} className="font-semibold underline underline-offset-4">
        Change in your profile
      </FreshLink>
    </p>
  )
}

type BookingRequestFormProps = {
  item: BookingItem
  user: Pick<Me, 'name' | 'phone' | 'email'>
  onSent: () => void
  onDuplicate: () => void
}

/**
 * The booking dialog's form (spec M5-05 AC-2 to AC-5): dates named per kind, people and a note, who we reply to, then
 * "No payment now" and "Send request". A 409 hands over to the "already sent" view; other failures keep the values.
 */
const BookingRequestForm = ({ item, user, onSent, onDuplicate }: BookingRequestFormProps) => {
  const today = pakistanToday()
  const labels = DATE_LABELS[item.kind]
  const create = useCreateBookingRequest()
  const [alert, setAlert] = useState<Alert | null>(null)
  const form = useForm<BookingRequestValues>({
    resolver: zodResolver(bookingRequestSchema(today)),
    defaultValues: { travelStartDate: '', travelEndDate: '', people: 1, notes: '' },
  })
  const { errors } = form.formState
  const start = useWatch({ control: form.control, name: 'travelStartDate' })

  const send = form.handleSubmit(async (values) => {
    if (create.isPending) return
    setAlert(null)
    try {
      await create.mutateAsync(toBookingRequestBody(item, values))
      onSent()
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      if (status === 409) return onDuplicate()
      if (status === 429) return setAlert('too-many')
      if (status === 404) return setAlert('gone')
      const fieldErrors = error instanceof ApiError ? Object.entries(error.fieldErrors) : []
      const known = fieldErrors.filter(([field]) => FIELDS.has(field))
      if (status === 400 && known.length > 0) {
        return known.forEach(([field, message]) => form.setError(field as FieldPath<BookingRequestValues>, { message }))
      }
      setAlert('failed')
    }
  })

  const alertText =
    alert === 'gone' ? `This ${item.kind} is no longer available. Message us on WhatsApp.` : alert && ALERTS[alert]
  return (
    <form noValidate aria-label="Booking request" onSubmit={send} className="grid gap-5 px-4 py-5 sm:px-6">
      {alertText && <FormAlert>{alertText}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="travelStartDate"
          render={({ field }) => (
            <DateField
              label={labels.start}
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              min={today}
              error={errors.travelStartDate?.message}
              required
            />
          )}
        />
        <Controller
          control={form.control}
          name="travelEndDate"
          render={({ field }) => (
            <DateField
              label={labels.end}
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              min={start || today}
              month={start || undefined}
              error={errors.travelEndDate?.message}
            />
          )}
        />
      </div>
      <TextField
        label="People"
        type="number"
        inputMode="numeric"
        min={1}
        max={50}
        description="Everyone travelling, children too. Up to 50."
        error={errors.people?.message}
        {...form.register('people', { valueAsNumber: true })}
      />
      <TextareaField
        label="Anything we should know? (optional)"
        maxLength={1000}
        placeholder="Vegetarian meals, a child seat, a room near the stairs"
        error={errors.notes?.message}
        {...form.register('notes')}
      />
      <ReplyLine user={user} />
      <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">No payment now</p>
        <Button type="submit" size="lg" disabled={create.isPending}>
          {create.isPending ? 'Sending…' : 'Send request'}
        </Button>
      </div>
    </form>
  )
}

export default BookingRequestForm
