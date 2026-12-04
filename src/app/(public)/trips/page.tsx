import TripResults from '@/app/(public)/trips/_components/TripResults'
import TripsHeader from '@/app/(public)/trips/_components/TripsHeader'
import TripsSkeleton from '@/app/(public)/trips/_components/TripsSkeleton'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every minute, so an admin save shows within a minute
// (M1-01 Decision 1, spec M3-03 Q3 A).
export const revalidate = 60

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.trips)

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
