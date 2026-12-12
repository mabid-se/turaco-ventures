'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import FormAlert from '@/app/_components/shared/FormAlert'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/app/_components/ui/sheet'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useAdminBookingRequest } from '@/hooks/use-admin-booking-requests'
import { BOOKING_STATUS_BADGES } from '@/lib/account'
import { ApiError } from '@/lib/api'
import { canSee, type Role } from '@/lib/auth'
import { formatDateTime } from '@/lib/format/formatDate'
import { useState } from 'react'

import QuotationLink from './QuotationLink'
import RequestActions, { SAVE_FAILED } from './RequestActions'
import RequestDetails, { CancelledBanner } from './RequestDetails'

type BookingRequestSheetProps = { id: string; role: Role; onClose: () => void }

/**
 * One booking request in a side sheet (spec M5-06 AC-4 to AC-9, mockup `m5-06`): status, the request, the actions and
 * "Link a quotation" for editors; accounts only read. A 409 explains the status the request has now.
 */
const BookingRequestSheet = ({ id, role, onClose }: BookingRequestSheetProps) => {
  const request = useAdminBookingRequest(id)
  const [conflict, setConflict] = useState(false)
  const canEdit = canSee(role, 'booking-requests-editing')
  const data = request.data
  const badge = data && BOOKING_STATUS_BADGES[data.status]

  const body = () => {
    if (request.error instanceof ApiError && request.error.status === 404) {
      return (
        <div className="grid justify-items-start gap-3">
          <p className="font-semibold">Booking request not found</p>
          <SheetClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </SheetClose>
        </div>
      )
    }
    if (request.isError) {
      return (
        <ErrorState
          title="We could not load this request"
          message={SAVE_FAILED}
          onRetry={() => void request.refetch()}
        />
      )
    }
    if (!data) return <Skeleton role="status" aria-label="Loading the request" className="h-72 rounded-xl" />
    return (
      <>
        {conflict && badge && (
          <FormAlert>
            This request is already {badge.label.toLowerCase()}. Close and open it again to see the latest.
          </FormAlert>
        )}
        <CancelledBanner request={data} />
        <RequestDetails request={data} showQuotation={!canEdit} />
        {canEdit && <RequestActions request={data} onConflict={() => setConflict(true)} />}
        {canEdit && <QuotationLink request={data} onConflict={() => setConflict(true)} />}
      </>
    )
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="gap-0 overflow-y-auto bg-card p-0 text-base text-card-foreground data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <div className="border-b px-5 py-4 pr-12">
          <SheetTitle className="flex flex-wrap items-center gap-2 font-sans text-lg font-semibold">
            Booking request
            {badge && <StatusBadge tone={badge.tone} label={badge.label} status={data.status} />}
          </SheetTitle>
          <SheetDescription className="mt-0.5 text-sm text-muted-foreground">
            {data ? `Received ${formatDateTime(data.createdAt)}` : 'One customer request'}
          </SheetDescription>
        </div>
        <div className="grid gap-5 p-5">{body()}</div>
      </SheetContent>
    </Sheet>
  )
}

export default BookingRequestSheet
