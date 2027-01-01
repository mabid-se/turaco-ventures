'use client'

import ReviewDialog from '@/app/(public)/_components/review/ReviewDialog'
import ErrorState from '@/app/_components/shared/ErrorState'
import FreshLink from '@/app/_components/shared/FreshLink'
import ReviewQuote from '@/app/_components/shared/ReviewQuote'
import Stars from '@/app/_components/shared/Stars'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useMe } from '@/hooks/use-me'
import { useTripReviews } from '@/hooks/use-trip-reviews'
import { ApiError } from '@/lib/api'
import type { PublicReviewList } from '@/lib/api/public'
import { isStaff, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { tripDetailLink } from '@/lib/constants'
import { formatAverage, reviewCount } from '@/lib/review'
import { ChevronDown, MessageSquareQuote, PenLine } from 'lucide-react'
import { useState } from 'react'

type ReviewTrip = { id: string; slug: string; title: string }

/** "Write a review" (AC-5): the dialog with this trip for a customer, sign in first when signed out, none for staff. */
const WriteReview = ({ trip }: { trip: ReviewTrip }) => {
  const { user, isLoading } = useMe()
  const [open, setOpen] = useState(false)
  if (isLoading || (user && isStaff(user.role))) return null
  if (!user) {
    return (
      <Button asChild variant="outline">
        <FreshLink
          href={withNext(LOGIN_PAGE_LINK, `${tripDetailLink(trip.slug)}#reviews`)}
          aria-label="Write a review (sign in first)"
        >
          <PenLine aria-hidden="true" />
          Write a review
        </FreshLink>
      </Button>
    )
  }
  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <PenLine aria-hidden="true" />
        Write a review
      </Button>
      <ReviewDialog open={open} onOpenChange={setOpen} user={user} trip={{ id: trip.id, title: trip.title }} />
    </>
  )
}

const LoadingCards = ({ label }: { label: string }) => (
  <div role="status" aria-busy="true" aria-label={label} className="grid gap-4">
    <Skeleton className="h-32 rounded-2xl" />
    <Skeleton className="h-40 rounded-2xl" />
  </div>
)

const moreErrorLine = (error: Error) =>
  error instanceof ApiError && error.status === 429
    ? 'Too many requests. Please wait a minute and try again.'
    : 'We could not load more reviews. Please try again.'

type ReviewsBodyProps = { trip: ReviewTrip; reviews: ReturnType<typeof useTripReviews> }

/** The summary, the reviews and "Show more reviews" (AC-2 to AC-4, AC-6). */
const ReviewsBody = ({ trip, reviews }: ReviewsBodyProps) => {
  const { summary, hasMore, isLoadingMore, moreError } = reviews
  if (reviews.reviews.length === 0 || !summary || summary.averageRating === null) {
    return (
      <div className="flex flex-col items-center rounded-2xl border bg-card px-6 py-12 text-center text-card-foreground shadow-sm">
        <span className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <MessageSquareQuote className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-h3">No reviews of this trip yet</h3>
        <p className="mt-2 max-w-md text-muted-foreground">Been on it with us? Tell other travellers how it went.</p>
        <div className="mt-6">
          <WriteReview trip={trip} />
        </div>
      </div>
    )
  }
  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
        <p className="font-heading text-display font-bold tabular-nums">{formatAverage(summary.averageRating)}</p>
        <div className="grid">
          <Stars
            rating={Math.round(summary.averageRating)}
            label={`${formatAverage(summary.averageRating)} out of 5 stars`}
          />
          <p className="mt-1 text-sm text-muted-foreground">{`from ${reviewCount(summary.count)}`}</p>
        </div>
      </div>
      <ul aria-label="Reviews of this trip" className="grid grid-cols-1 gap-4">
        {reviews.reviews.map((review) => (
          <li
            key={review.id}
            className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
          >
            <ReviewQuote review={review} />
          </li>
        ))}
      </ul>
      {isLoadingMore && <LoadingCards label="Loading more reviews" />}
      {moreError && (
        <p role="alert" className="text-sm text-destructive">
          {moreErrorLine(moreError)}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {hasMore && (
          <Button type="button" variant="ghost" disabled={isLoadingMore} onClick={() => reviews.showMore()}>
            {isLoadingMore ? 'Loading…' : 'Show more reviews'}
            <ChevronDown aria-hidden="true" />
          </Button>
        )}
        <WriteReview trip={trip} />
      </div>
    </div>
  )
}

type TripReviewsProps = { trip: ReviewTrip; first: PublicReviewList | null }

/**
 * "Travellers say" / "Reviews" on a trip page (spec M5-09 AC-2 to AC-7, mockup `m1-05`): the first page and summary
 * come from the server; a failed call shows "Try again" and the rest of the page still shows.
 */
const TripReviews = ({ trip, first }: TripReviewsProps) => {
  const reviews = useTripReviews(trip.slug, first)

  const body = () => {
    if (reviews.isLoading) return <LoadingCards label="Loading reviews" />
    if (!reviews.hasData) {
      return (
        <ErrorState
          title="We could not load the reviews"
          message="Check your connection and try again."
          onRetry={() => reviews.retry()}
        />
      )
    }
    return <ReviewsBody trip={trip} reviews={reviews} />
  }

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-header-offset">
      <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Travellers say</p>
      <h2 id="reviews-title" className="mt-2 text-h2">
        Reviews
      </h2>
      <div className="mt-6">{body()}</div>
    </section>
  )
}

export default TripReviews
