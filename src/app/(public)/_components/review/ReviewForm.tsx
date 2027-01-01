'use client'

import FreshLink from '@/app/_components/shared/FreshLink'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { type MyReview, useSaveReview, useTripChoices } from '@/hooks/use-my-reviews'
import { MY_REVIEWS_PAGE_LINK, PROFILE_PAGE_LINK } from '@/lib/account'
import { ApiError } from '@/lib/api'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { formatMonth } from '@/lib/format/formatMonth'
import { publicName, recentMonths } from '@/lib/review'
import { type ReviewInput, reviewSchema, type ReviewValues } from '@/lib/review-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, type FieldPath, useForm } from 'react-hook-form'

import StarRatingField from './StarRatingField'

export type ReviewUser = { name: string; city: string | null }
export type FixedTrip = { id: string; title: string }
type Alert = { line: string; toMyReviews?: boolean }

/** The send button while idle and busy (spec M5-07 AC-6, AC-8). */
const BUTTON_LABELS = {
  send: { idle: 'Send review', busy: 'Sending…' },
  save: { idle: 'Save review', busy: 'Saving…' },
}
const FAILED = 'We could not reach the server. Please try again in a minute.'
const FIELDS = new Set(['rating', 'text', 'tripId', 'travelMonth'])

/** The line for a refused or failed send (spec M5-07 Error behavior). */
const alertFor = (status: number, editing: boolean, aboutTrip: boolean): Alert => {
  if (status === 409 && editing) return { line: 'Published reviews cannot be changed' }
  if (status === 409 && aboutTrip) return { line: 'You have already reviewed this trip', toMyReviews: true }
  if (status === 409) return { line: 'You have already posted a general review', toMyReviews: true }
  if (status === 404 && !editing)
    return { line: 'Trip not found. It is no longer on the website: pick another trip, or none.' }
  if (status === 429) return { line: 'Too many reviews today. Please try again tomorrow.' }
  return { line: FAILED }
}

/** "Hunza & Attabad Lake in winter" with "The trip cannot be changed." (edit), or the trip page's trip. */
const LockedTrip = ({ title, note }: { title: string; note?: string }) => (
  <div className="grid gap-1 rounded-xl bg-muted p-3">
    <span className="text-sm text-muted-foreground">Trip</span>
    <span className="font-semibold">{title}</span>
    {note && <span className="text-sm text-muted-foreground">{note}</span>}
  </div>
)

type ReviewFormProps = { user: ReviewUser; trip?: FixedTrip; review?: MyReview; onDone: () => void }

/**
 * The review form (spec M5-07 AC-4 to AC-8, AC-10): the trip (a choice, the trip page's, or locked when editing),
 * the stars, the text and the month, then "Shown as". One request per press; failures keep the values.
 */
const ReviewForm = ({ user, trip, review, onDone }: ReviewFormProps) => {
  const editing = Boolean(review)
  const choosing = !review && !trip
  const save = useSaveReview(review?.id)
  const choices = useTripChoices(choosing)
  const [alert, setAlert] = useState<Alert | null>(null)
  const form = useForm<ReviewInput, unknown, ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: review?.rating ?? 0,
      text: review?.text ?? '',
      tripId: trip?.id ?? '',
      travelMonth: review?.travelMonth ?? '',
    },
  })
  const { errors } = form.formState
  const months = [...new Set([...recentMonths(pakistanToday()), ...(review?.travelMonth ? [review.travelMonth] : [])])]
  const monthOptions = [
    { value: '', label: 'Not sure' },
    ...months.map((month) => ({ value: month, label: formatMonth(month) })),
  ]
  const tripOptions = [{ value: '', label: 'No trip: a review of Turaco Ventures' }, ...(choices.data ?? [])]

  const send = form.handleSubmit(async ({ rating, text, tripId, travelMonth }) => {
    if (save.isPending) return
    setAlert(null)
    const body = editing
      ? { rating, text, travelMonth: travelMonth || null }
      : { rating, text, ...(tripId && { tripId }), ...(travelMonth && { travelMonth }) }
    try {
      await save.mutateAsync(body)
      onDone()
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      const known =
        error instanceof ApiError ? Object.entries(error.fieldErrors).filter(([field]) => FIELDS.has(field)) : []
      if (status === 400 && known.length > 0) {
        return known.forEach(([field, message]) => form.setError(field as FieldPath<ReviewInput>, { message }))
      }
      setAlert(alertFor(status, editing, Boolean(tripId)))
    }
  })

  const shown = `Shown as ${publicName(user.name, user.city)}`
  const shownAs = shown.endsWith('.') ? shown : `${shown}.`
  const labels = BUTTON_LABELS[editing ? 'save' : 'send']
  const lockedTitle = review && (review.trip?.title ?? 'Turaco Ventures in general')
  return (
    <form noValidate aria-label="Review" onSubmit={send} className="grid gap-5 px-4 py-5 sm:px-6">
      {alert && (
        <FormAlert>
          {alert.line}
          {alert.toMyReviews && (
            <>
              {' '}
              <FreshLink href={MY_REVIEWS_PAGE_LINK} className="font-semibold underline underline-offset-4">
                See My reviews
              </FreshLink>
            </>
          )}
        </FormAlert>
      )}
      {lockedTitle && <LockedTrip title={lockedTitle} note="The trip cannot be changed." />}
      {!review && trip && <LockedTrip title={trip.title} />}
      {choosing && (
        <Controller
          control={form.control}
          name="tripId"
          render={({ field }) => (
            <ComboboxField
              label="Trip (optional)"
              options={tripOptions}
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
            />
          )}
        />
      )}
      <Controller
        control={form.control}
        name="rating"
        render={({ field }) => (
          <StarRatingField value={field.value} onChange={field.onChange} error={errors.rating?.message} />
        )}
      />
      <TextareaField label="Your review" maxLength={1000} error={errors.text?.message} {...form.register('text')} />
      <Controller
        control={form.control}
        name="travelMonth"
        render={({ field }) => (
          <ComboboxField
            label="When did you travel? (optional)"
            options={monthOptions}
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
          />
        )}
      />
      <p className="text-sm text-muted-foreground">
        {shownAs} We never show your phone or email.
        {user.city && (
          <>
            {' '}
            <FreshLink href={PROFILE_PAGE_LINK} className="font-semibold underline underline-offset-4">
              Change your city
            </FreshLink>
          </>
        )}
      </p>
      <div className="flex justify-end border-t pt-4">
        <Button type="submit" size="lg" disabled={save.isPending}>
          {save.isPending ? labels.busy : labels.idle}
        </Button>
      </div>
    </form>
  )
}

export default ReviewForm
