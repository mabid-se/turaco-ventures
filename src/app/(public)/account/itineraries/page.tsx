import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import MyTrips from './_components/MyTrips'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `My trips | ${SITE_NAME}` }

type MyTripsPageProps = { searchParams: Promise<{ trip?: string | string[] }> }

/**
 * The customer's booked trips and their plans (spec M5-03, mockup `m5-03`); `?trip=<quotation number>-<trip slug>` opens
 * one plan on the same page (Q1 A). Staff go to their profile; signed out goes to `/login`.
 */
const MyTripsPage = async ({ searchParams }: MyTripsPageProps) => {
  await requireCustomer()
  const { trip } = await searchParams
  return <MyTrips planKey={typeof trip === 'string' ? trip : null} />
}

export default MyTripsPage
