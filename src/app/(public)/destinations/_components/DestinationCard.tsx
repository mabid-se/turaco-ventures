import MoneyText from '@/app/_components/shared/MoneyText'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { REGION_NAMES, destinationDetailLink } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { countLabel, type TripSummary } from '@/lib/utils'
import type { schemas } from '@/types/schemas'
import { CalendarDays, MapPin } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { z } from 'zod'

export type DestinationCardDestination = z.infer<typeof schemas.PublicDestinationListItemDto>

type DestinationCardProps = {
  destination: DestinationCardDestination
  /** From the destination's trips (Decision 4); missing when the trips could not be loaded. */
  summary?: TripSummary
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="text-xs text-muted-foreground">{term}</dt>
    <dd className="font-semibold">{children}</dd>
  </div>
)

/** One destination card (spec M1-03 AC-2), from the m1-02 mockup; the From price and next date are new (Decision 3). */
const DestinationCard = ({ destination, summary }: DestinationCardProps) => {
  const trips = destination.tripCount > 0 ? countLabel(destination.tripCount, 'trip') : 'On request'
  const lowestPrice = summary?.lowestPrice ?? null
  const nextDeparture = summary?.nextDeparture ?? null

  return (
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="relative aspect-4/3 overflow-hidden">
        <RemotePhoto
          src={destination.coverImageUrl ?? null}
          alt={destination.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover/card:scale-105"
        />
        <Badge variant="inverse" className="absolute top-3 left-3">
          <MapPin className="size-3.5" aria-hidden="true" />
          {REGION_NAMES[destination.region]}
        </Badge>
        {summary?.scheduleLabel && (
          <Badge className="absolute top-3 right-3">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {summary.scheduleLabel}
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-h3">
          <Link href={destinationDetailLink(destination.slug)} className="after:absolute after:inset-0">
            {destination.name}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{destination.summary}</p>
        <div className="mt-auto pt-4">
          <dl className="grid auto-cols-fr grid-flow-col gap-2 border-t pt-4 text-sm">
            <Fact term="Best season">{destination.bestSeason ?? 'Ask us'}</Fact>
            <Fact term="Trips">{trips}</Fact>
            {lowestPrice !== null && (
              <Fact term="From">
                <MoneyText amount={lowestPrice} />
              </Fact>
            )}
          </dl>
          {nextDeparture && (
            <p className="mt-3 text-sm text-muted-foreground">
              Next: <time dateTime={nextDeparture}>{formatCalendarDate(nextDeparture)}</time>
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

export default DestinationCard
