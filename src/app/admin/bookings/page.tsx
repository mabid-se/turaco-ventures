import { requireUser } from '@/lib/auth/signed-in'
import { BOOKING_REQUEST_CHIPS } from '@/lib/booking-request'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import BookingRequestsList from './_components/BookingRequestsList'

export const metadata: Metadata = { title: `Booking requests | ${SITE_NAME}` }

type BookingsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The customers' booking requests (spec M5-06, mockup `m5-06`): every staff role reads them; search, chips, page and
 * the open request (`?id=`) start from the URL.
 */
const BookingsPage = async ({ searchParams }: BookingsPageProps) => {
  const user = await requireUser('booking-requests')
  const params = toSearchParams(await searchParams)
  const initial = parseContentList(params, BOOKING_REQUEST_CHIPS)
  return <BookingRequestsList initial={{ ...initial, tab: 'active' }} role={user.role} openId={params.get('id')} />
}

export default BookingsPage
