'use client'

import Stars from '@/app/_components/shared/Stars'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/app/_components/ui/sheet'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { AdminReview } from '@/hooks/use-admin-reviews'
import { canSee, type Role } from '@/lib/auth'
import { formatDate, formatDateTime } from '@/lib/format/formatDate'
import { formatMonth } from '@/lib/format/formatMonth'
import { publicName, REVIEW_STATUS_BADGES } from '@/lib/review'
import { type ReactNode, useState } from 'react'

import ReviewModeration from './ReviewModeration'

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="flex gap-3 py-2.5">
    <dt className="w-28 shrink-0 text-muted-foreground">{term}</dt>
    <dd className="min-w-0 font-medium">{children}</dd>
  </div>
)

/** Who checked it last (spec M5-08 AC-4); the API keeps no date for a rejection. */
const moderatorLine = (review: AdminReview) => {
  const by = review.moderatedBy?.name
  if (by && review.status === 'published' && review.publishedAt) {
    return `Published by ${by} on ${formatDate(review.publishedAt)}.`
  }
  if (by && review.status === 'rejected') return `Rejected by ${by}.`
  return 'Not checked yet.'
}

const ReviewBody = ({
  review,
  canModerate,
  onSaved,
}: {
  review: AdminReview
  canModerate: boolean
  onSaved: (review: AdminReview) => void
}) => (
  <>
    <Stars rating={review.rating} />
    <p className="whitespace-pre-line">{review.text}</p>
    {review.status === 'rejected' && (
      <div className="rounded-xl bg-destructive/10 p-3 text-sm">
        <p className="font-semibold">Not published</p>
        <p>The customer sees: &quot;{review.rejectionReason}&quot;</p>
      </div>
    )}
    <dl className="divide-y text-sm">
      <Fact term="Trip">{review.trip?.title ?? 'General review'}</Fact>
      <Fact term="Travelled in">{review.travelMonth ? formatMonth(review.travelMonth) : 'Not given'}</Fact>
      <Fact term="Customer">
        <span className="block">{review.customer.name}</span>
        <span className="block font-normal break-all text-muted-foreground">{review.customer.email}</span>
      </Fact>
    </dl>
    <p className="text-sm text-muted-foreground">
      Shown publicly as {publicName(review.customer.name, null)}, with their city
    </p>
    <p className="text-sm text-muted-foreground">{moderatorLine(review)}</p>
    {canModerate && <ReviewModeration review={review} onSaved={onSaved} />}
  </>
)

type ReviewSheetProps = { review: AdminReview | null | undefined; role: Role; onClose: () => void }

/**
 * One review in a side sheet (spec M5-08 AC-4 to AC-8, mockup `m5-08`): the row from the list (`undefined` while it
 * loads, `null` when it is not on this page), with the moderation controls for those who may moderate.
 */
const ReviewSheet = ({ review, role, onClose }: ReviewSheetProps) => {
  const [latest, setLatest] = useState<AdminReview | null>(null)
  const shown = latest ?? review
  const badge = shown && REVIEW_STATUS_BADGES[shown.status]

  const body = () => {
    if (shown === null) return <p className="font-semibold">Review not found</p>
    if (!shown) return <Skeleton role="status" aria-label="Loading the review" className="h-72 rounded-xl" />
    return <ReviewBody review={shown} canModerate={canSee(role, 'review-moderation')} onSaved={setLatest} />
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="gap-0 overflow-y-auto bg-card p-0 text-base text-card-foreground data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <div className="border-b px-5 py-4 pr-12">
          <SheetTitle className="flex flex-wrap items-center gap-2 font-sans text-lg font-semibold">
            Review
            {badge && <StatusBadge tone={badge.tone} label={badge.label} status={shown.status} />}
          </SheetTitle>
          <SheetDescription className="mt-0.5 text-sm text-muted-foreground">
            {shown ? `Received ${formatDateTime(shown.createdAt)}` : 'One customer review'}
          </SheetDescription>
        </div>
        <div className="grid gap-4 p-5">{body()}</div>
      </SheetContent>
    </Sheet>
  )
}

export default ReviewSheet
