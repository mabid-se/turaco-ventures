import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import BookingDetail from '../_components/BookingDetail'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `Booking request | ${SITE_NAME}` }

type BookingRequestPageProps = { params: Promise<{ id: string }> }

/** One of the customer's booking requests (spec M5-05 AC-7 to AC-10, mockup `m5-04` detail). Staff go to their profile. */
const BookingRequestPage = async ({ params }: BookingRequestPageProps) => {
  await requireCustomer()
  const { id } = await params
  return <BookingDetail id={id} />
}

export default BookingRequestPage
