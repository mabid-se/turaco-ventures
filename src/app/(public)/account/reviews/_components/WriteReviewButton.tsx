'use client'

import ReviewDialog from '@/app/(public)/_components/review/ReviewDialog'
import type { ReviewUser } from '@/app/(public)/_components/review/ReviewForm'
import { Button } from '@/app/_components/ui/button'
import { PenLine } from 'lucide-react'
import { useState } from 'react'

/** "Write a review" (spec M5-07 AC-1, UI states): opens the review dialog with a trip choice. */
const WriteReviewButton = ({ user, className }: { user: ReviewUser; className?: string }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button type="button" size="lg" className={className} onClick={() => setOpen(true)}>
        <PenLine aria-hidden="true" />
        Write a review
      </Button>
      <ReviewDialog open={open} onOpenChange={setOpen} user={user} />
    </>
  )
}

export default WriteReviewButton
