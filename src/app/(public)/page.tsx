import AudienceTiles from '@/app/(public)/_components/AudienceTiles'
import ContactStrip from '@/app/(public)/_components/ContactStrip'
import FeaturedDestinations from '@/app/(public)/_components/FeaturedDestinations'
import FeaturedDestinationsSkeleton from '@/app/(public)/_components/FeaturedDestinationsSkeleton'
import FeaturedTrips from '@/app/(public)/_components/FeaturedTrips'
import FeaturedTripsSkeleton from '@/app/(public)/_components/FeaturedTripsSkeleton'
import Hero from '@/app/(public)/_components/Hero'
import HowItWorks from '@/app/(public)/_components/HowItWorks'
import NextDepartureCard from '@/app/(public)/_components/NextDepartureCard'
import SampleReviews from '@/app/(public)/_components/SampleReviews'
import ServicesSection from '@/app/(public)/_components/ServicesSection'
import { env } from '@/env'
import { HOME_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// Featured trips and destinations come from the API; the prerendered page refreshes every five minutes (Decision 1).
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Turaco Ventures | Group and custom trips across Pakistan',
  description:
    'Weekly group departures from Islamabad to Naran, Neelum, Swat and Galyat, plus custom trips for schools, universities, families and companies. Get a quote on WhatsApp.',
  alternates: { canonical: HOME_PAGE_LINK },
}

/** The landing page (spec M1-01), from the approved m1-01 mockup. */
const HomePage = () => (
  <>
    <Hero>
      <Suspense fallback={null}>
        <NextDepartureCard />
      </Suspense>
    </Hero>
    <AudienceTiles />
    <Suspense fallback={<FeaturedTripsSkeleton />}>
      <FeaturedTrips />
    </Suspense>
    <Suspense fallback={<FeaturedDestinationsSkeleton />}>
      <FeaturedDestinations />
    </Suspense>
    <ServicesSection />
    <HowItWorks />
    <SampleReviews />
    <ContactStrip />
  </>
)

export default HomePage
