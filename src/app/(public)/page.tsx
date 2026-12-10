import AudienceTiles from '@/app/(public)/_components/AudienceTiles'
import ContactStrip from '@/app/(public)/_components/ContactStrip'
import FeaturedDestinations from '@/app/(public)/_components/FeaturedDestinations'
import FeaturedDestinationsSkeleton from '@/app/(public)/_components/FeaturedDestinationsSkeleton'
import FeaturedReviews from '@/app/(public)/_components/FeaturedReviews'
import FeaturedTrips from '@/app/(public)/_components/FeaturedTrips'
import FeaturedTripsSkeleton from '@/app/(public)/_components/FeaturedTripsSkeleton'
import Hero from '@/app/(public)/_components/Hero'
import HowItWorks from '@/app/(public)/_components/HowItWorks'
import NextDepartureCard from '@/app/(public)/_components/NextDepartureCard'
import ServicesSection from '@/app/(public)/_components/ServicesSection'
import JsonLd from '@/app/_components/shared/JsonLd'
import { env } from '@/env'
import { travelAgencyJsonLd } from '@/lib/json-ld'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// Featured trips, destinations and reviews come from the API; the prerendered page refreshes every minute (Decision 1, spec
// M3-03 Q3 A).
export const revalidate = 60

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.home)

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
    {/* Left out while it loads or when there are no featured reviews (spec M5-09 AC-9). */}
    <Suspense fallback={null}>
      <FeaturedReviews />
    </Suspense>
    <ContactStrip />
  </>
)

export default HomePage
