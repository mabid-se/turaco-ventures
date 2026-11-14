import CustomTripCta from '@/app/(public)/destinations/_components/CustomTripCta'
import DestinationResults from '@/app/(public)/destinations/_components/DestinationResults'
import DestinationsHeader from '@/app/(public)/destinations/_components/DestinationsHeader'
import DestinationsSkeleton from '@/app/(public)/destinations/_components/DestinationsSkeleton'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.destinations)

/** The destinations list (spec M1-03 AC-1 to AC-4), from the approved m1-02 mockup. */
const DestinationsPage = () => (
  <>
    <DestinationsHeader />
    <Suspense fallback={<DestinationsSkeleton />}>
      <DestinationResults />
    </Suspense>
    <CustomTripCta />
  </>
)

export default DestinationsPage
