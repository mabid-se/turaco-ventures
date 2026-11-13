import CustomTripCta from '@/app/(public)/destinations/_components/CustomTripCta'
import DestinationResults from '@/app/(public)/destinations/_components/DestinationResults'
import DestinationsHeader from '@/app/(public)/destinations/_components/DestinationsHeader'
import DestinationsSkeleton from '@/app/(public)/destinations/_components/DestinationsSkeleton'
import { env } from '@/env'
import { DESTINATIONS_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Destinations | Turaco Ventures',
  description:
    'Hunza, Skardu, Naran, Swat, Neelum, Kumrat and more: see the best season, trips and hotels for each destination and get a quote on WhatsApp.',
  alternates: { canonical: DESTINATIONS_PAGE_LINK },
}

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
