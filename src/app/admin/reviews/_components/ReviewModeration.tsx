'use client'

import TextareaField from '@/app/_components/shared/form/TextareaField'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import SwitchCard from '@/app/admin/_components/FormPage/SwitchCard'
import { type AdminReview, type ReviewModeration as Change, useModerateReview } from '@/hooks/use-admin-reviews'
import { ApiError } from '@/lib/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const REASON_RULE = 'Write a reason of 5 to 300 characters.'
const reasonSchema = z.object({ reason: z.string().trim().min(5, REASON_RULE).max(300, REASON_RULE) })
const FAILED = 'We could not reach the server. Please try again in a minute.'

/** The toast after each change (spec M5-08 AC-5 to AC-7). */
const toastFor = (change: Change) => {
  if (change.status === 'published')
    return toast.success('Review published', { description: 'It shows on the trip page now.' })
  if (change.status === 'rejected') return toast.success('Review rejected')
  toast.success(change.isFeatured ? 'Featured on the home page' : 'Taken off the home page')
}

type ReviewModerationProps = { review: AdminReview; onSaved: (review: AdminReview) => void }

/**
 * Publish, Reject and the Feature switch (spec M5-08 AC-5 to AC-7, UI states): pending has Publish and Reject,
 * published Reject and the switch, rejected Publish. One request per press; a 409 explains what changed meanwhile.
 */
const ReviewModeration = ({ review, onSaved }: ReviewModerationProps) => {
  const moderate = useModerateReview(review.id)
  const [rejecting, setRejecting] = useState(false)
  const [error, setError] = useState<string>()
  const form = useForm<z.input<typeof reasonSchema>, unknown, z.output<typeof reasonSchema>>({
    resolver: zodResolver(reasonSchema),
    defaultValues: { reason: '' },
  })
  const saving = moderate.isPending

  const save = (change: Change) => {
    if (saving) return
    setError(undefined)
    moderate.mutate(change, {
      onSuccess: (answer) => {
        setRejecting(false)
        onSaved(answer)
        toastFor(change)
      },
      onError: (failure) => {
        const status = failure instanceof ApiError ? failure.status : 0
        const reason = failure instanceof ApiError ? failure.fieldErrors.rejectionReason : undefined
        if (reason) return form.setError('reason', { message: reason })
        if (status !== 409) return setError(FAILED)
        setError(
          'isFeatured' in change
            ? 'Only published reviews can be featured'
            : 'This review was just changed. Close and open it again to see the latest.',
        )
      },
    })
  }
  const reject = form.handleSubmit(({ reason }) => save({ status: 'rejected', rejectionReason: reason }))
  const publishLabel = saving ? 'Saving…' : 'Publish'
  const rejectLabel = saving ? 'Saving…' : 'Reject review'

  return (
    <div className="grid gap-3">
      {error && <FormAlert>{error}</FormAlert>}
      {rejecting && (
        <form noValidate aria-label="Reject the review" onSubmit={reject} className="grid gap-3 rounded-xl border p-4">
          <TextareaField
            label="Why are we not publishing it? The customer sees this."
            description="5 to 300 characters. They can edit the review and send it again. A featured review also leaves the home page."
            maxLength={300}
            error={form.formState.errors.reason?.message}
            {...form.register('reason')}
          />
          <div className="flex gap-2">
            <Button type="submit" variant="destructive" disabled={saving}>
              {rejectLabel}
            </Button>
            <Button type="button" variant="ghost" disabled={saving} onClick={() => setRejecting(false)}>
              Keep it
            </Button>
          </div>
        </form>
      )}
      {!rejecting && (
        <div className="flex flex-wrap gap-2">
          {review.status !== 'published' && (
            <Button type="button" disabled={saving} onClick={() => save({ status: 'published' })}>
              {publishLabel}
            </Button>
          )}
          {review.status !== 'rejected' && (
            <Button type="button" variant="outline" disabled={saving} onClick={() => setRejecting(true)}>
              Reject
            </Button>
          )}
        </div>
      )}
      {review.status === 'published' && (
        <SwitchCard
          id={`feature-${review.id}`}
          label="Feature on the home page"
          hint="It shows in What travellers say on the home page."
          checked={review.isFeatured}
          disabled={saving}
          onChange={(event) => save({ isFeatured: event.target.checked })}
        />
      )}
    </div>
  )
}

export default ReviewModeration
