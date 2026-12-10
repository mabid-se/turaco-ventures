import PriceCard from '@/app/(public)/trips/[slug]/_components/PriceCard'
import TripCta from '@/app/(public)/trips/[slug]/_components/TripCta'
import TripDepartures from '@/app/(public)/trips/[slug]/_components/TripDepartures'
import TripHero from '@/app/(public)/trips/[slug]/_components/TripHero'
import TripInclusions from '@/app/(public)/trips/[slug]/_components/TripInclusions'
import TripItinerary from '@/app/(public)/trips/[slug]/_components/TripItinerary'
import TripOverview from '@/app/(public)/trips/[slug]/_components/TripOverview'
import TripReviews from '@/app/(public)/trips/[slug]/_components/TripReviews'
import JsonLd from '@/app/_components/shared/JsonLd'
import PhotoGallery from '@/app/_components/shared/PhotoGallery'
import { env } from '@/env'
import { tripBookingItem } from '@/lib/booking-request'
import { formatDuration } from '@/lib/utils'
import { getTrip, getTripReviews } from '@/lib/api/public'
import { tripDetailLink } from '@/lib/constants'
import { tripJsonLd } from '@/lib/json-ld'
import { pageMetadata, shareImage, tripTitle } from '@/lib/seo'
import { buildTripDescription, dayWeekdays } from '@/lib/trips'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Each trip page is rendered on its first visit, then cached and refreshed every minute; the build needs no API
// (spec M1-04 Data and transaction behavior, M3-03 Q3 A).
export const revalidate = 60
export const generateStaticParams = async (): Promise<{ slug: string }[]> => []

type TripPageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: TripPageProps): Promise<Metadata> {
  const { slug } = await params
  const trip = await getTrip(slug)
  if (!trip) return {}
  // Spec M1-07 AC-3, AC-11: the built title and description, and the trip's first photo as the sharing card.
  return pageMetadata({
    title: tripTitle(trip),
    description: buildTripDescription(trip),
    path: tripDetailLink(trip.slug),
    image: shareImage(trip.images, trip.title),
  })
}

/** One trip (spec M1-04 AC-5 to AC-9), from the approved m1-05 mockup. */
const TripPage = async ({ params }: TripPageProps) => {
  const { slug } = await params
  const trip = await getTrip(slug)
  if (!trip) notFound()
  // The first reviews render with the page, so they are in its HTML (spec M5-09 Data and transaction behavior).
  const reviews = await getTripReviews(slug)

  // Weekdays come from the departure dates; a flexible trip has none (Decision Q4).
  const weekdays = trip.type === 'flexible' ? null : dayWeekdays(trip.itineraryDays, trip.departures)

  return (
    <>
      <JsonLd data={tripJsonLd(trip, env.NEXT_PUBLIC_SITE_URL)} />
      <TripHero trip={trip} rating={reviews?.summary} />
      <PhotoGallery name={trip.title} images={trip.images} />
      <div className="mx-auto grid w-full max-w-page gap-12 px-gutter py-section lg:grid-cols-end-88 lg:gap-14">
        <div className="grid content-start gap-14">
          <TripOverview trip={trip} />
          <TripItinerary days={trip.itineraryDays} weekdays={weekdays} />
          <TripInclusions inclusions={trip.inclusions} />
          <TripDepartures trip={trip} />
          <TripReviews trip={trip} first={reviews} />
        </div>
        <PriceCard trip={trip} />
      </div>
      <TripCta slug={trip.slug} booking={tripBookingItem({ ...trip, duration: formatDuration(trip.durationDays) })} />
    </>
  )
}

export default TripPage
