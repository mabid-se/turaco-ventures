'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useMyBookings } from '@/hooks/use-booking-requests'
import { BOOKING_STATUS_BADGES, BOOKING_STATUSES, type BookingStatus, MY_BOOKINGS_PAGE_LINK } from '@/lib/account'
import { TRIPS_PAGE_LINK } from '@/lib/constants'
import { CalendarCheck } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { ACCOUNT_ERROR_MESSAGE } from '../../_components/AccountOverview'
import BookingRows from './BookingRows'

const CHIP =
  'group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-4 text-sm font-semibold transition-colors hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background'

/** `/account/bookings`, `?status=pending`, `?status=pending&page=2` (spec M5-05 AC-6). */
const bookingsLink = (status: BookingStatus | null, page = 1) => {
  const query = new URLSearchParams({ ...(status && { status }), ...(page > 1 && { page: String(page) }) })
  const search = query.toString()
  return search ? `${MY_BOOKINGS_PAGE_LINK}?${search}` : MY_BOOKINGS_PAGE_LINK
}

const NoRequests = () => (
  <section className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-sm sm:p-10">
    <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
      <CalendarCheck className="size-7" aria-hidden="true" />
    </span>
    <h2 className="mt-5 text-h3">No booking requests yet</h2>
    <p className="mt-2 text-muted-foreground">
      On a trip, hotel or vehicle page, choose &quot;Request booking&quot;. Your requests show up here.
    </p>
    <Button asChild size="lg" className="mt-6">
      <Link href={TRIPS_PAGE_LINK}>Browse trips</Link>
    </Button>
  </section>
)

/**
 * My bookings (spec M5-05 AC-6, AC-10): status chips with counts (the chip lives in the URL), the requests newest
 * first and the pages, or the empty, no match, loading and error states.
 */
const MyBookings = ({ status, page }: { status: BookingStatus | null; page: number }) => {
  const router = useRouter()
  const { list, counts, isError, retry } = useMyBookings(status, page)

  if (isError) {
    return <ErrorState title="We could not load your bookings" message={ACCOUNT_ERROR_MESSAGE} onRetry={retry} />
  }
  if (!list.data || counts.all === undefined) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading your bookings" className="grid gap-3">
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-24 rounded-2xl" />
        ))}
      </div>
    )
  }
  if (counts.all === 0) return <NoRequests />

  const { data: rows, meta } = list.data
  const chips = [
    { value: null, label: 'All', count: counts.all },
    ...BOOKING_STATUSES.map((value) => ({ value, label: BOOKING_STATUS_BADGES[value].label, count: counts[value] })),
  ]
  const pageCount = Math.ceil(meta.total / meta.pageSize)
  return (
    <div className="grid gap-6">
      <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            aria-pressed={chip.value === status}
            className={CHIP}
            onClick={() => router.push(bookingsLink(chip.value))}
          >
            {chip.label}{' '}
            <span className="text-muted-foreground tabular-nums group-aria-pressed:text-background/75">
              {chip.count ?? ''}
            </span>
          </button>
        ))}
      </div>
      {rows.length === 0 && <p className="text-muted-foreground">No requests with this status.</p>}
      {rows.length > 0 && <BookingRows requests={rows} />}
      {pageCount > 1 && (
        <ListPages
          page={page}
          pageCount={pageCount}
          pageSize={meta.pageSize}
          total={meta.total}
          isPaging={list.isPlaceholderData}
          onPageChange={(next) => router.push(bookingsLink(status, next))}
        />
      )}
    </div>
  )
}

export default MyBookings
