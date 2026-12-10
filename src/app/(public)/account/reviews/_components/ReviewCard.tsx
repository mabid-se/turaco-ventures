'use client'

import ReviewDialog from '@/app/(public)/_components/review/ReviewDialog'
import type { ReviewUser } from '@/app/(public)/_components/review/ReviewForm'
import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import Stars from '@/app/_components/shared/Stars'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { type MyReview, useDeleteReview } from '@/hooks/use-my-reviews'
import { ApiError } from '@/lib/api'
import { formatDate } from '@/lib/format/formatDate'
import { formatMonth } from '@/lib/format/formatMonth'
import { REVIEW_STATUS_BADGES } from '@/lib/review'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'

const subjectOf = (review: MyReview) => review.trip?.title ?? 'Turaco Ventures in general'

/** "Sent December 8th, 2026", or "Published August 14th, 2026" once live (spec M5-07 AC-2). */
const dateLine = (review: MyReview) =>
  review.publishedAt ? `Published ${formatDate(review.publishedAt)}` : `Sent ${formatDate(review.createdAt)}`

type ActionsProps = { review: MyReview; user: ReviewUser }

/** Edit and Delete for a pending or rejected review (spec M5-07 AC-8, AC-9, AC-10). */
const ReviewActions = ({ review, user }: ActionsProps) => {
  const remove = useDeleteReview(review.id)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string>()
  const subject = subjectOf(review)

  const confirmDelete = () => {
    if (remove.isPending) return
    setError(undefined)
    remove.mutate(undefined, {
      onSuccess: () => setDeleting(false),
      onError: (failure) => {
        const refused = failure instanceof ApiError && failure.status === 409
        setError(
          refused
            ? 'Published reviews cannot be changed'
            : 'We could not reach the server. Please try again in a minute.',
        )
      },
    })
  }

  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Edit your review of ${subject}`}
        onClick={() => setEditing(true)}
      >
        <Pencil aria-hidden="true" />
        Edit
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Delete your review of ${subject}`}
        onClick={() => setDeleting(true)}
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <ReviewDialog open={editing} onOpenChange={setEditing} user={user} review={review} />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this review?"
        description="It is gone for good. You can write a new review of this trip afterwards."
        cancelLabel="Keep it"
        confirmLabel="Delete review"
        pendingLabel="Deleting…"
        isPending={remove.isPending}
        error={error}
        destructive
        onConfirm={confirmDelete}
      >
        <p className="font-semibold">{subject}</p>
      </ConfirmDialog>
    </div>
  )
}

/**
 * One review (spec M5-07 AC-2, AC-3, mockup `m5-07`): the kind and subject, status, stars, text, month and date;
 * a rejected review says why; a published one cannot be changed.
 */
const ReviewCard = ({ review, user }: ActionsProps) => {
  const badge = REVIEW_STATUS_BADGES[review.status]
  return (
    <li className="transition duration-300 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
      <article className="grid gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
              {review.trip ? 'Trip review' : 'General review'}
            </p>
            <h2 className="font-semibold">{subjectOf(review)}</h2>
          </div>
          <StatusBadge tone={badge.tone} label={badge.label} status={review.status} />
        </header>
        <Stars rating={review.rating} />
        <p className="whitespace-pre-line">{review.text}</p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {review.travelMonth && <span>Travelled in {formatMonth(review.travelMonth)}</span>}
          <span>{dateLine(review)}</span>
          {review.travelledWithUs && <Badge variant="success">Travelled with us</Badge>}
        </p>
        {review.status === 'rejected' && (
          <div className="rounded-xl bg-destructive/10 p-3 text-sm">
            <p className="font-semibold">Why we did not publish it</p>
            <p>{review.rejectionReason}</p>
            <p className="mt-1 text-muted-foreground">Edit it and it comes back to us for another look.</p>
          </div>
        )}
        {review.status === 'published' && (
          <p className="text-sm text-muted-foreground">Published reviews cannot be changed.</p>
        )}
        {review.status !== 'published' && <ReviewActions review={review} user={user} />}
      </article>
    </li>
  )
}

export default ReviewCard
