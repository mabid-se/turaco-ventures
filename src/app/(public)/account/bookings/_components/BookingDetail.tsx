'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import FormAlert from '@/app/_components/shared/FormAlert'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { MyBookingRequest } from '@/hooks/use-account-overview'
import { useMyBooking } from '@/hooks/use-booking-requests'
import { BOOKING_STATUS_BADGES, MY_BOOKINGS_PAGE_LINK } from '@/lib/account'
import { CALL_LINK, WHATSAPP_LINK } from '@/lib/constants'
import { formatDate } from '@/lib/format/formatDate'
import { ArrowLeft, Phone } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useState } from 'react'

import { ACCOUNT_ERROR_MESSAGE } from '../../_components/AccountOverview'
import AccountBand from '../../_components/AccountBand'
import { NextSteps, RequestFacts } from './BookingFacts'
import CancelRequest from './CancelRequest'

const INTRO = 'Follow your request here. We confirm on WhatsApp or by phone.'

const AllBookings = ({ variant = 'outline-inverse' }: { variant?: 'outline-inverse' | 'default' }) => (
  <Button asChild variant={variant} size="sm" className="mb-4">
    <Link href={MY_BOOKINGS_PAGE_LINK}>
      <ArrowLeft aria-hidden="true" />
      All bookings
    </Link>
  </Button>
)

const Banner = ({ title, children }: { title: string; children: ReactNode }) => (
  <div role="status" className="rounded-2xl border bg-muted p-4">
    <p className="font-semibold">{title}</p>
    <p className="text-sm text-muted-foreground">{children}</p>
  </div>
)

/** The confirmed and cancelled banners (spec M5-05 UI states); a reason means staff cancelled. */
const StatusBanner = ({ request }: { request: MyBookingRequest }) => {
  if (request.status === 'confirmed') {
    const quotation =
      request.quotation && `Your quotation ${request.quotation.number} has the price and the advance payment.`
    return <Banner title="We confirmed this request">{quotation || 'We send your quotation on WhatsApp.'}</Banner>
  }
  if (request.status !== 'cancelled') return null
  const on = formatDate(request.cancelledAt ?? request.createdAt)
  if (request.cancelReason) {
    return <Banner title={`We cancelled this request on ${on}`}>&quot;{request.cancelReason}&quot;</Banner>
  }
  return <Banner title={`You cancelled this request on ${on}`}>Send a new request from the trip page any time.</Banner>
}

const Questions = () => (
  <section aria-labelledby="questions" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
    <h2 id="questions" className="font-semibold">
      Questions?
    </h2>
    <div className="mt-4 grid gap-2">
      <Button asChild variant="whatsapp">
        <a href={WHATSAPP_LINK}>
          <WhatsAppIcon />
          WhatsApp us
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href={CALL_LINK}>
          <Phone aria-hidden="true" />
          Call us
        </a>
      </Button>
    </div>
  </section>
)

const NotFound = () => (
  <section className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-sm sm:p-10">
    <h2 className="text-h3">Booking request not found</h2>
    <p className="mt-2 text-muted-foreground">
      This request is not in your account. It may belong to another account, or the link is old.
    </p>
    <div className="mt-6">
      <AllBookings variant="default" />
    </div>
  </section>
)

/**
 * A booking request's page (spec M5-05 AC-7 to AC-10): the band with its status, the banner, the facts, "What happens
 * next" and "Plans changed?" while pending, and "Questions?". Loading, error and not found keep the band.
 */
const BookingDetail = ({ id }: { id: string }) => {
  const { request, notFound } = useMyBooking(id)
  const [refused, setRefused] = useState(false)
  const data = request.data
  const badge = data && BOOKING_STATUS_BADGES[data.status]

  const body = () => {
    if (notFound) return <NotFound />
    if (request.isError) {
      return (
        <ErrorState
          title="We could not load this request"
          message={ACCOUNT_ERROR_MESSAGE}
          onRetry={() => void request.refetch()}
        />
      )
    }
    if (!data) return <Skeleton role="status" aria-label="Loading the request" className="h-80 rounded-2xl" />
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid content-start gap-6 lg:col-span-2">
          {refused && (
            <FormAlert>
              <span className="font-semibold">This request is already confirmed.</span> Only pending requests can be
              cancelled. To change or cancel a confirmed booking, message us on WhatsApp.
            </FormAlert>
          )}
          <StatusBanner request={data} />
          <RequestFacts request={data} />
          {data.status === 'pending' && <NextSteps sentAt={data.createdAt} />}
        </div>
        <aside aria-label="Help" className="grid content-start gap-4">
          {data.status === 'pending' && <CancelRequest id={data.id} onRefused={() => setRefused(true)} />}
          <Questions />
        </aside>
      </div>
    )
  }

  return (
    <>
      <AccountBand
        back={<AllBookings />}
        title={
          <>
            Booking request
            {badge && <StatusBadge tone={badge.tone} label={badge.label} status={data.status} />}
          </>
        }
        intro={INTRO}
      />
      <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">{body()}</div>
    </>
  )
}

export default BookingDetail
