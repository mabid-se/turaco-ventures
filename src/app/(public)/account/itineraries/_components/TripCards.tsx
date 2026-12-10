import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import type { MyItinerary } from '@/hooks/use-account-overview'
import { myItineraryLink } from '@/lib/account'
import { peopleLabel, tripBadge } from '@/lib/utils'
import Link from 'next/link'

import { tripDates } from './TripPlan'

/** Past trips are muted; every other badge stands out on the photo (mockup `m5-03`). */
const BADGE_VARIANT: Record<string, 'secondary' | 'inverse'> = { Travelled: 'secondary' }

/**
 * The booked trips as cards (spec M5-03 AC-1, AC-2, AC-6), in the API's order: photo with the badge, title, dates,
 * people, quotation and "Open the plan".
 */
const TripCards = ({ trips, today }: { trips: MyItinerary[]; today: string }) => (
  <ul aria-label="Your trips" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {trips.map((trip) => {
      const badge = tripBadge(trip.startDate, trip.endDate, today)
      return (
        <li
          key={`${trip.quotationId}-${trip.trip.slug}`}
          className="transition duration-300 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
        >
          <article className="group/card flex h-full flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none">
            <div className="relative aspect-video overflow-hidden">
              <RemotePhoto
                src={trip.trip.coverImageUrl}
                alt=""
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="transition-transform duration-500 group-hover/card:scale-105 motion-reduce:transition-none"
              />
              {badge && (
                <Badge variant={BADGE_VARIANT[badge] ?? 'inverse'} className="absolute top-3 left-3 shadow-sm">
                  {badge}
                </Badge>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="text-h3">{trip.trip.title}</h2>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="sr-only">Dates</dt>
                  <dd className="font-semibold">{tripDates(trip)}</dd>
                </div>
                <div>
                  <dt className="sr-only">People</dt>
                  <dd>{peopleLabel(trip.people)}</dd>
                </div>
                <div>
                  <dt className="sr-only">Quotation</dt>
                  <dd className="tabular-nums">{trip.quotationNumber}</dd>
                </div>
              </dl>
              <div className="mt-auto pt-5">
                <Button asChild variant="outline" className="w-full">
                  <Link
                    href={myItineraryLink(trip.quotationId, trip.trip.slug)}
                    aria-label={`Open the plan for ${trip.trip.title}`}
                  >
                    Open the plan
                  </Link>
                </Button>
              </div>
            </div>
          </article>
        </li>
      )
    })}
  </ul>
)

export default TripCards
