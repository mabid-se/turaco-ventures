import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import EmptyState from '@/app/_components/shared/EmptyState'
import TripCard, { type TripCardTrip } from '@/app/_components/shared/TripCard'
import { Button } from '@/app/_components/ui/button'
import { quoteLink } from '@/lib/constants'
import { Compass } from 'lucide-react'
import Link from 'next/link'

type DestinationTripsProps = {
  name: string
  slug: string
  /** The trips to this destination by next departure, or null when they could not be loaded. */
  trips: TripCardTrip[] | null
}

const TripsContent = ({ name, slug, trips }: DestinationTripsProps) => {
  if (!trips) {
    return (
      <RetryErrorState
        title={`We could not load trips to ${name}`}
        message="Check your connection and try again, or message us on WhatsApp for this week's departures."
      />
    )
  }
  if (trips.length === 0) {
    return (
      <EmptyState
        icon={<Compass className="size-6" />}
        title={`No ${name} trips listed right now`}
        description={`We still go to ${name} every season. Tell us your dates and group size and we will plan it with you.`}
        action={
          <Button asChild variant="outline">
            <Link href={quoteLink({ need: 'trip', category: 'custom', destination: slug })}>Request a custom trip</Link>
          </Button>
        }
      />
    )
  }
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((trip) => (
        <li key={trip.id}>
          <TripCard trip={trip} />
        </li>
      ))}
    </ul>
  )
}

/** "Trips to <name>" (spec M1-03 AC-8): the shared trip cards, the empty state or the error with Try again. */
const DestinationTrips = (props: DestinationTripsProps) => (
  <section aria-labelledby="trips-title" className="bg-muted py-section">
    <div className="mx-auto w-full max-w-page px-gutter">
      <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Go with us</p>
      <h2 id="trips-title" className="mt-2 text-h2">
        {`Trips to ${props.name}`}
      </h2>
      <div className="mt-10">
        <TripsContent {...props} />
      </div>
    </div>
  </section>
)

export default DestinationTrips
