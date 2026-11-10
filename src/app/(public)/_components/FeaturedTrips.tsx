import LandingSection from '@/app/(public)/_components/LandingSection'
import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import EmptyState from '@/app/_components/shared/EmptyState'
import TripCard, { type TripCardTrip } from '@/app/_components/shared/TripCard'
import { Button } from '@/app/_components/ui/button'
import { getFeaturedTrips } from '@/lib/api/public'
import { CUSTOM_TRIP_ITEM, TRIPS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight, Compass } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

/** The frame of the featured trips section, shared with its skeleton so the heading and link show in every state. */
export const FeaturedTripsFrame = ({ isBusy, children }: { isBusy?: boolean; children: ReactNode }) => (
  <LandingSection id="trips" eyebrow="Weekly departures" title="Featured trips" tone="muted" isBusy={isBusy}>
    <div className="mt-10">{children}</div>
    <Button asChild variant="outline" className="mt-10">
      <Link href={TRIPS_PAGE_LINK}>
        See all trips <ArrowRight aria-hidden="true" />
      </Link>
    </Button>
  </LandingSection>
)

const TripsContent = ({ trips }: { trips: TripCardTrip[] | null }) => {
  if (!trips) {
    return (
      <RetryErrorState
        title="We could not load trips"
        message="Check your connection and try again. You can also message us on WhatsApp for this week's departures."
      />
    )
  }
  if (trips.length === 0) {
    return (
      <EmptyState
        icon={<Compass className="size-6" />}
        title="No group departures right now"
        description="New departures are added every week. Tell us where you want to go and we will plan a custom trip for your group."
        action={
          <Button asChild variant="outline">
            <Link href={CUSTOM_TRIP_ITEM.link}>Request a custom trip</Link>
          </Button>
        }
      />
    )
  }
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {trips.map((trip) => (
        <li key={trip.id}>
          <TripCard trip={trip} />
        </li>
      ))}
    </ul>
  )
}

/** Featured trips from the API (spec M1-01 AC-6, AC-7): the cards, the empty state or the error alert. */
const FeaturedTrips = async () => {
  const trips = await getFeaturedTrips()
  return (
    <FeaturedTripsFrame>
      <TripsContent trips={trips} />
    </FeaturedTripsFrame>
  )
}

export default FeaturedTrips
