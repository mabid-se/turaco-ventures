import { ListingSkeleton } from '@/app/(public)/_components/listing/ListingSection'
import TransportHeader, { TransportCta } from '@/app/(public)/transport/_components/TransportHeader'
import VehicleResults from '@/app/(public)/transport/_components/VehicleResults'
import { env } from '@/env'
import { TRANSPORT_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The list comes from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Vehicles with drivers: cars, 4x4, Hiace, Coaster and bus | Turaco Ventures',
  description:
    'Hire a car, 4x4, Hiace, Coaster or bus with a driver who knows the mountain roads. Day rates in PKR; get a quote on WhatsApp.',
  alternates: { canonical: TRANSPORT_PAGE_LINK },
}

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
