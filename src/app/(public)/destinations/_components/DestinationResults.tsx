import DestinationFilter, { DestinationFilterFromUrl } from '@/app/(public)/destinations/_components/DestinationFilter'
import { DestinationsSection } from '@/app/(public)/destinations/_components/DestinationsSkeleton'
import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { getDestinations, getTripSummaries } from '@/lib/api/public'
import { CUSTOM_TRIP_ITEM } from '@/lib/constants'
import { MapPinned } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

/**
 * The list's data and state (spec M1-03 AC-2 to AC-4): every destination and the trip summaries load in parallel on
 * the server. The filter reads the URL on the client, so its Suspense fallback is the unfiltered list: the prerendered
 * HTML holds every card and the first client render matches it.
 */
const DestinationResults = async () => {
  const [destinations, summaries] = await Promise.all([getDestinations(), getTripSummaries()])

  if (!destinations) {
    return (
      <DestinationsSection>
        <RetryErrorState
          title="We could not load destinations"
          message="Check your connection and try again. You can also ask us on WhatsApp where we travel this month."
        />
      </DestinationsSection>
    )
  }
  if (destinations.length === 0) {
    return (
      <DestinationsSection>
        <EmptyState
          icon={<MapPinned className="size-6" />}
          title="Destinations are on their way"
          description="We are adding our destinations now. Tell us where you want to go and we will plan the trip with you."
          action={
            <Button asChild variant="outline">
              <Link href={CUSTOM_TRIP_ITEM.link}>Request a custom trip</Link>
            </Button>
          }
        />
      </DestinationsSection>
    )
  }
  return (
    <Suspense fallback={<DestinationFilter destinations={destinations} summaries={summaries} />}>
      <DestinationFilterFromUrl destinations={destinations} summaries={summaries} />
    </Suspense>
  )
}

export default DestinationResults
