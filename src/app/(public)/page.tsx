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
import JsonLd from '@/app/_components/shared/JsonLd'
import { env } from '@/env'
import { travelAgencyJsonLd } from '@/lib/json-ld'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// Featured trips and destinations come from the API; the prerendered page refreshes every five minutes (Decision 1).
export const revalidate = 300

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.home)

console.log('HomePage loaded')

/** The landing page (spec M1-01), from the approved m1-01 mockup. */
const HomePage = () => (
  <>
    {/* The company for search engines (spec M1-07 AC-8). */}
    <JsonLd data={travelAgencyJsonLd(env.NEXT_PUBLIC_SITE_URL)} />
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
