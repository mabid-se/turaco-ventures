import { BOOKING_STATUSES, type BookingStatus } from '@/hooks/use-booking-requests'
import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { pageFrom } from '@/lib/utils'
import type { Metadata } from 'next'

import AccountBand from '../_components/AccountBand'
import MyBookings from './_components/MyBookings'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `My bookings | ${SITE_NAME}` }

type MyBookingsPageProps = { searchParams: Promise<{ status?: string | string[]; page?: string | string[] }> }

const statusFrom = (value: string | string[] | undefined): BookingStatus | null =>
  BOOKING_STATUSES.find((status) => status === value) ?? null

/** The customer's booking requests (spec M5-05 AC-6, mockup `m5-04`). Staff go to their profile. */
const MyBookingsPage = async ({ searchParams }: MyBookingsPageProps) => {
  await requireCustomer()
  const { status, page } = await searchParams
  return (
    <>
      <AccountBand title="My bookings" intro="Booking requests you sent from a trip, hotel or vehicle page." />
      <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">
        <MyBookings status={statusFrom(status)} page={pageFrom(page)} />
      </div>
    </>
  )
}

export default MyBookingsPage
