import { ListingSkeleton } from '@/app/(public)/_components/listing/ListingSection'
import TransportHeader, { TransportCta } from '@/app/(public)/transport/_components/TransportHeader'
import VehicleResults from '@/app/(public)/transport/_components/VehicleResults'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.transport)

/** The transport page (spec M1-05 AC-3 to AC-6), from the approved m1-07 mockup. */
const TransportPage = () => (
  <>
    <TransportHeader />
    <Suspense fallback={<ListingSkeleton title="Vehicles" loading="Loading vehicles" />}>
      <VehicleResults />
    </Suspense>
    <TransportCta />
  </>
)

export default TransportPage
