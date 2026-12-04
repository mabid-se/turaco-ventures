import DestinationAbout from '@/app/(public)/destinations/[slug]/_components/DestinationAbout'
import DestinationCta from '@/app/(public)/destinations/[slug]/_components/DestinationCta'
import DestinationHero from '@/app/(public)/destinations/[slug]/_components/DestinationHero'
import DestinationHotels from '@/app/(public)/destinations/[slug]/_components/DestinationHotels'
import DestinationTrips from '@/app/(public)/destinations/[slug]/_components/DestinationTrips'
import PlanningCard from '@/app/(public)/destinations/[slug]/_components/PlanningCard'
import JsonLd from '@/app/_components/shared/JsonLd'
import PhotoGallery from '@/app/_components/shared/PhotoGallery'
import { env } from '@/env'
import { getDestination, getDestinationTrips } from '@/lib/api/public'
import { destinationDetailLink } from '@/lib/constants'
import { destinationJsonLd } from '@/lib/json-ld'
import { destinationDescription, destinationTitle, pageMetadata, shareImage } from '@/lib/seo'
import { describeSeason, summarizeTrips } from '@/lib/utils'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Each destination page is rendered on its first visit, then cached and refreshed every minute; the build needs no API
// (spec M1-03 Data and transaction behavior, M3-03 Q3 A).
export const revalidate = 60
export const generateStaticParams = async (): Promise<{ slug: string }[]> => []

type DestinationPageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params
  const destination = await getDestination(slug)
  if (!destination) return {}
  // Spec M1-07 AC-3, AC-11: the built title and description, and the first photo as the sharing card.
  return pageMetadata({
    title: destinationTitle(destination),
    description: destinationDescription(destination),
    path: destinationDetailLink(destination.slug),
    image: shareImage(destination.images, destination.name),
  })
}

/** One destination (spec M1-03 AC-5 to AC-10), from the approved m1-03 mockup. */
const DestinationPage = async ({ params }: DestinationPageProps) => {
  const { slug } = await params
  const [destination, trips] = await Promise.all([getDestination(slug), getDestinationTrips(slug)])
  if (!destination) notFound()

  const tripSummary = trips && summarizeTrips(trips)
  const season = describeSeason(destination.seasonMonths)

  return (
    <>
      <JsonLd data={destinationJsonLd(destination, env.NEXT_PUBLIC_SITE_URL)} />
      <DestinationHero
        destination={destination}
        departureLabel={tripSummary?.scheduleLabel ?? null}
        bestMonths={season?.bestMonths ?? null}
      />
      <PhotoGallery name={destination.name} images={destination.images} />
      <div className="mx-auto grid w-full max-w-page gap-12 px-gutter py-section lg:grid-cols-end-88 lg:gap-14">
        <DestinationAbout destination={destination} />
        <PlanningCard
          destination={destination}
          tripCount={trips?.length ?? null}
          tripsFrom={tripSummary?.lowestPrice ?? null}
        />
      </div>
      <DestinationTrips name={destination.name} slug={destination.slug} trips={trips} />
      <DestinationHotels
        name={destination.name}
        slug={destination.slug}
        hotels={destination.hotels}
        siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
        isProduction={process.env.NODE_ENV === 'production'}
      />
      <DestinationCta name={destination.name} slug={destination.slug} />
    </>
  )
}

export default DestinationPage
