import TripResults from '@/app/(public)/trips/_components/TripResults'
import TripsHeader from '@/app/(public)/trips/_components/TripsHeader'
import TripsSkeleton from '@/app/(public)/trips/_components/TripsSkeleton'
import { env } from '@/env'
import { TRIPS_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Group and custom trips in Pakistan | Turaco Ventures',
  description:
    'Weekly group trips from Lahore and Islamabad to Naran, Neelum, Swat and Galyat, plus custom trips for students, families, couples, companies and visitors from abroad. Prices per person in PKR.',
  alternates: { canonical: TRIPS_PAGE_LINK },
}

/** The trips list (spec M1-04 AC-1 to AC-4), from the approved m1-04 mockup. */
const TripsPage = () => (
  <>
    <TripsHeader />
    <Suspense fallback={<TripsSkeleton />}>
      <TripResults />
    </Suspense>
  </>
)

export default TripsPage
