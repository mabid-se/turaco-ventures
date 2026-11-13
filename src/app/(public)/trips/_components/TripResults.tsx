import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import TripFilter, { TripFilterFromUrl } from '@/app/(public)/trips/_components/TripFilter'
import { TripsSection } from '@/app/(public)/trips/_components/TripsSkeleton'
import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { getTrips } from '@/lib/api/public'
import { CUSTOM_TRIP_ITEM } from '@/lib/constants'
import { Compass } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

/**
 * The list's data and state (spec M1-04 AC-2 to AC-4). The filter reads the URL on the client, so its Suspense
 * fallback is the unfiltered list: the prerendered HTML holds the cards and the first client render matches it.
 */
const TripResults = async () => {
  const list = await getTrips()

  if (!list) {
    return (
      <TripsSection>
        <RetryErrorState
          title="We could not load trips"
          message="Check your connection and try again. You can also message us on WhatsApp for this week's departures."
        />
      </TripsSection>
    )
  }
  const total = list.mode === 'page' ? list.trips.length : list.firstPage.meta.total
  if (total === 0) {
    return (
      <TripsSection>
        <EmptyState
          icon={<Compass className="size-6" />}
          title="No trips listed right now"
          description="New departures are added every week. Tell us where you want to go and we will plan a trip for your group."
          action={
            <Button asChild variant="outline">
              <Link href={CUSTOM_TRIP_ITEM.link}>Request a custom trip</Link>
            </Button>
          }
        />
      </TripsSection>
    )
  }
  return (
    <Suspense fallback={<TripFilter list={list} />}>
      <TripFilterFromUrl list={list} />
    </Suspense>
  )
}

export default TripResults
