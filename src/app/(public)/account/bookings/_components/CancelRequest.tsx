'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { Button } from '@/app/_components/ui/button'
import { useCancelBookingRequest } from '@/hooks/use-booking-requests'
import { ApiError } from '@/lib/api'
import { useState } from 'react'
import { toast } from 'sonner'

type CancelRequestProps = { id: string; onRefused: () => void }

/**
 * "Plans changed?" with "Cancel request" (spec M5-05 AC-8, AC-9): asks first, cancels once while "Cancelling…". A 409
 * means staff confirmed or cancelled it meanwhile; the page explains that and the request reloads.
 */
const CancelRequest = ({ id, onRefused }: CancelRequestProps) => {
  const cancel = useCancelBookingRequest(id)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()

  const confirm = () => {
    if (cancel.isPending) return
    setError(undefined)
    cancel.mutate(undefined, {
      onSuccess: () => {
        setOpen(false)
        toast.success('Request cancelled')
      },
      onError: (failure) => {
        if (failure instanceof ApiError && failure.status === 409) {
          setOpen(false)
          return onRefused()
        }
        setError('We could not cancel the request. Please try again in a minute.')
      },
    })
  }

  return (
    <section aria-labelledby="plans-changed" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
      <h2 id="plans-changed" className="font-semibold">
        Plans changed?
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Cancel the request while it is pending. It is free.</p>
      <Button type="button" variant="outline" className="mt-4 w-full" onClick={() => setOpen(true)}>
        Cancel request
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel this request?"
        description="We stop working on it. You can send a new request from the trip page any time."
        cancelLabel="Keep request"
        confirmLabel="Cancel request"
        pendingLabel="Cancelling…"
        isPending={cancel.isPending}
        error={error}
        destructive
        onConfirm={confirm}
      />
    </section>
  )
}

export default CancelRequest
