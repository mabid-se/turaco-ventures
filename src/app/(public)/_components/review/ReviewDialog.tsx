'use client'

import FormLoadStatus from '@/app/_components/shared/FormLoadStatus'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useLazyComponent } from '@/hooks/use-lazy-component'
import type { MyReview } from '@/hooks/use-my-reviews'
import { MY_REVIEWS_PAGE_LINK } from '@/lib/account'
import { Heart } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'

import type { FixedTrip, ReviewUser } from './ReviewForm'

/** The form's code (form and validation libraries) loads when the dialog first opens (spec M7-02 AC-6). */
const loadReviewForm = () => import('@/app/(public)/_components/review/ReviewForm')

type ReviewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: ReviewUser
  /** The trip page's trip (spec M5-07 AC-7): fixed, not a choice. */
  trip?: FixedTrip
  /** A pending or rejected review to edit (AC-8). */
  review?: MyReview
}

const ThankYou = ({ firstName }: { firstName: string }) => (
  <div role="status" className="grid justify-items-center gap-3 px-4 py-8 text-center sm:px-6">
    <span className="grid size-14 place-items-center rounded-full bg-success/15 text-success">
      <Heart className="size-7" aria-hidden="true" />
    </span>
    <h3 className="text-h3">Thank you</h3>
    <p className="max-w-sm text-sm text-muted-foreground">
      Thanks, {firstName}. We read every review before it goes live; it shows under My reviews meanwhile.
    </p>
    <Button asChild className="mt-2">
      <Link href={MY_REVIEWS_PAGE_LINK}>See My reviews</Link>
    </Button>
  </div>
)

/**
 * "Write a review" or "Edit your review" (spec M5-07 AC-4 to AC-10, mockups `m5-07`, `m1-05`): the form, then
 * "Thank you" after a new review, or the "Review saved" toast after an edit. Centred from sm, a bottom sheet on phones.
 */
const ReviewDialog = ({ open, onOpenChange, user, trip, review }: ReviewDialogProps) => {
  const [sent, setSent] = useState(false)
  const { Component: ReviewForm, failed, retry } = useLazyComponent(loadReviewForm, open)
  const changeOpen = (next: boolean) => {
    if (!next) setSent(false)
    onOpenChange(next)
  }
  const done = () => {
    if (!review) return setSent(true)
    toast.success('Review saved', { description: 'Saved. It goes back for a quick check before it shows again.' })
    changeOpen(false)
  }
  const title = review ? 'Edit your review' : 'Write a review'
  const firstName = user.name.trim().split(/\s+/)[0] ?? user.name

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="inset-x-0 top-auto bottom-0 flex max-h-viewport-xl max-w-none translate-y-0 flex-col gap-0 overflow-y-auto rounded-t-2xl rounded-b-none border bg-card p-0 text-base text-card-foreground shadow-lg ring-0 sm:inset-x-4 sm:top-1/2 sm:bottom-auto sm:max-h-viewport-lg sm:max-w-lg sm:-translate-y-1/2 sm:rounded-2xl">
        <div className="border-b px-4 py-4 pr-12 sm:px-6">
          <DialogTitle className="font-sans text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
            Stars and a few honest lines. We read every review before it goes live.
          </DialogDescription>
        </div>
        {sent && <ThankYou firstName={firstName} />}
        {!sent && ReviewForm && <ReviewForm user={user} trip={trip} review={review} onDone={done} />}
        {!sent && !ReviewForm && <FormLoadStatus failed={failed} onRetry={retry} />}
      </DialogContent>
    </Dialog>
  )
}

export default ReviewDialog
