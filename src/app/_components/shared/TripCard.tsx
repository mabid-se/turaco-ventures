import MoneyText from '@/app/_components/shared/MoneyText'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { REGION_LABELS, tripDetailLink } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { cardCities, tripCategoryName } from '@/lib/trips'
import type { schemas } from '@/types/schemas'
import { CalendarDays, Clock } from 'lucide-react'
import Link from 'next/link'
import type { z } from 'zod'

export type TripCardTrip = z.infer<typeof schemas.PublicTripListItemDto>

const NOTE = 'mt-auto pt-4 text-sm text-muted-foreground'

type TripCardProps = {
  trip: TripCardTrip
  /** Who the trip suits, as chips: the trips list shows them (spec M1-04 AC-2); the landing and destination pages do not. */
  showCategories?: boolean
}

/** One trip card (spec M1-01 AC-6), from the m1-01 and m1-04 mockups. Prices are shown as the API sends them. */
const TripCard = ({ trip, showCategories = false }: TripCardProps) => {
  const flexibleLabel = trip.type === 'flexible' ? 'Flexible dates' : null
  const badge = trip.scheduleLabel ?? flexibleLabel
  const BadgeIcon = trip.durationDays === 1 ? Clock : CalendarDays
  const place = trip.primaryDestination
  const hasPrice = trip.startingPrice !== null

  return (
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="relative aspect-16/10 overflow-hidden sm:aspect-4/3">
        <RemotePhoto
          src={trip.coverImageUrl}
          alt={trip.title}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover/card:scale-105"
        />
        {badge && (
          <Badge variant="inverse" className="absolute top-3 left-3">
            <BadgeIcon className="size-3.5" aria-hidden="true" />
            {badge}
          </Badge>
        )}
        <p
          data-priced={hasPrice}
          className="absolute bottom-0 left-0 rounded-tr-xl bg-inverse px-3 py-2 text-inverse-foreground data-[priced=true]:bg-primary data-[priced=true]:text-primary-foreground"
        >
          <MoneyText amount={trip.startingPrice} className="font-heading text-xl font-bold" />
          {hasPrice && <span className="ml-1 text-xs font-semibold uppercase">/ person</span>}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {place && (
          <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
            {`${place.name}, ${REGION_LABELS[place.region]}`}
          </p>
        )}
        <h3 className="mt-2 text-h3">
          <Link href={tripDetailLink(trip.slug)} className="after:absolute after:inset-0">
            {trip.title}
          </Link>
        </h3>
        {showCategories && (
          <ul aria-label="Suits" className="mt-3 flex flex-wrap gap-1.5">
            {trip.categories.map((category) => (
              <li key={category}>
                <Badge variant="secondary">{tripCategoryName(category)}</Badge>
              </li>
            ))}
          </ul>
        )}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-sm">
          <TripFact term="Days" value={String(trip.durationDays)} />
          {trip.departureCities.length > 0 && <TripFact term="From" value={cardCities(trip.departureCities)} />}
          {trip.bestSeason && <TripFact term="Best" value={trip.bestSeason} />}
        </dl>
        <TripNote trip={trip} />
      </div>
    </article>
  )
}

const TripFact = ({ term, value }: { term: string; value: string }) => (
  <div>
    <dt className="text-xs text-muted-foreground">{term}</dt>
    <dd className="font-semibold">{value}</dd>
  </div>
)

/** One footer line: the saving, else the next departure, else the card note (spec M1-01 AC-6). */
const TripNote = ({ trip }: { trip: TripCardTrip }) => {
  if (trip.savings !== null && trip.defaultPrice !== null) {
    return (
      <p className={`${NOTE} flex flex-wrap items-center gap-x-2`}>
        <Badge variant="success">{`Save ${formatPKR(trip.savings)}`}</Badge>
        <span>
          was <s className="tabular-nums">{formatPKR(trip.defaultPrice)}</s>
        </span>
      </p>
    )
  }
  if (trip.nextDeparture) {
    return (
      <p className={NOTE}>
        Next: <time dateTime={trip.nextDeparture.startDate}>{formatCalendarDate(trip.nextDeparture.startDate)}</time>
      </p>
    )
  }
  if (trip.cardNote) return <p className={NOTE}>{trip.cardNote}</p>
  return null
}

export default TripCard
