import { ListingSkeleton } from '@/app/(public)/_components/listing/ListingSection'
import HotelResults from '@/app/(public)/hotels/_components/HotelResults'
import HotelsHeader, { HotelsCta } from '@/app/(public)/hotels/_components/HotelsHeader'
import { env } from '@/env'
import { HOTELS_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Hotels in Naran, Hunza, Skardu, Swat and Neelum | Turaco Ventures',
  description:
    'Partner hotels across northern Pakistan: family rooms, cottages and lake-view huts. See rates per night in PKR and get a quote on WhatsApp.',
  alternates: { canonical: HOTELS_PAGE_LINK },
}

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
