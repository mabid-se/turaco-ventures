import { ListingSkeleton } from '@/app/(public)/_components/listing/ListingSection'
import HotelResults from '@/app/(public)/hotels/_components/HotelResults'
import HotelsHeader, { HotelsCta } from '@/app/(public)/hotels/_components/HotelsHeader'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.hotels)

/** The hotels page (spec M1-05 AC-1, AC-2, AC-5, AC-6), from the approved m1-06 mockup. */
const HotelsPage = () => (
  <>
    <HotelsHeader />
    <Suspense fallback={<ListingSkeleton title="Hotels" loading="Loading hotels" />}>
      <HotelResults />
    </Suspense>
    <HotelsCta />
  </>
)

export default HotelsPage
