'use client'

import type { ReviewUser } from '@/app/(public)/_components/review/ReviewForm'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useMyReviews } from '@/hooks/use-my-reviews'
import { countLabel } from '@/lib/utils'
import { Star } from 'lucide-react'
import { useState } from 'react'

import { ACCOUNT_ERROR_MESSAGE } from '../../_components/AccountOverview'
import ReviewCard from './ReviewCard'
import WriteReviewButton from './WriteReviewButton'

const NoReviews = ({ user }: { user: ReviewUser }) => (
  <section className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-sm sm:p-10">
    <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
      <Star className="size-7" aria-hidden="true" />
    </span>
    <h2 className="mt-5 text-h3">No reviews yet</h2>
    <p className="mt-2 text-muted-foreground">
      Back from a trip? A few honest lines help other families choose. We read every review before it goes live.
    </p>
    <WriteReviewButton user={user} className="mt-6" />
  </section>
)

/** My reviews (spec M5-07 AC-1 to AC-3, UI states): the count, the cards and pages, or empty, loading and error. */
const MyReviews = ({ user }: { user: ReviewUser }) => {
  const [page, setPage] = useState(1)
  const list = useMyReviews(page)

  if (list.isError) {
    return (
      <ErrorState
        title="We could not load your reviews"
        message={ACCOUNT_ERROR_MESSAGE}
        onRetry={() => void list.refetch()}
      />
    )
  }
  if (!list.data) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading your reviews" className="grid gap-4">
        {[1, 2, 3].map((card) => (
          <Skeleton key={card} className="h-48 rounded-2xl" />
        ))}
      </div>
    )
  }
  const { data: reviews, meta } = list.data
  if (meta.total === 0) return <NoReviews user={user} />

  const pageCount = Math.ceil(meta.total / meta.pageSize)
  return (
    <div className="grid gap-4">
      <p className="text-muted-foreground">
        {countLabel(meta.total, 'review')}, newest first. We check each one before it goes live, usually within two
        working days.
      </p>
      <ul aria-label="Your reviews" className="grid gap-4">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} user={user} />
        ))}
      </ul>
      {pageCount > 1 && (
        <ListPages
          page={page}
          pageCount={pageCount}
          pageSize={meta.pageSize}
          total={meta.total}
          isPaging={list.isPlaceholderData}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}

export default MyReviews
