import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { Badge } from '@/app/_components/ui/badge'
import { HOME_PAGE_LINK, REGION_NAMES, TRIPS_PAGE_LINK, destinationDetailLink } from '@/lib/constants'
import type { components } from '@/lib/api/generated/schema'
import { formatAverage, reviewCount } from '@/lib/review'
import { joinCities, tripCategoryName } from '@/lib/trips'
import { formatDuration } from '@/lib/utils'
import type { schemas } from '@/types/schemas'
import { Bus, CalendarDays, Clock, MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import type { z } from 'zod'

export type Trip = z.infer<typeof schemas.PublicTripDetailDto>

const FACT = 'flex min-h-11 items-center gap-2'

type Rating = components['schemas']['PublicReviewSummaryDto']

/** "4.6 · 14 reviews", a link to the Reviews section; nothing without reviews (spec M5-09 AC-1). */
const HeroRating = ({ rating }: { rating?: Rating | null }) => {
  if (!rating?.count || rating.averageRating === null) return null
  return (
    <li>
      <a href="#reviews" className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
        <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
        <span className="tabular-nums">{formatAverage(rating.averageRating)}</span>
        <span className="font-normal text-inverse-foreground/80">{` · ${reviewCount(rating.count)}`}</span>
      </a>
    </li>
  )
}

/**
 * The trip band (spec M1-04 AC-5, mockup m1-05): navy with contour lines, behind the header. The chips say when it
 * runs and who it suits; the facts give the first destination, the duration, the start city and the rating (M5-09).
 */
const TripHero = ({ trip, rating }: { trip: Trip; rating?: Rating | null }) => {
  const schedule = trip.scheduleLabel ?? (trip.type === 'flexible' ? 'Flexible dates' : null)
  const place = trip.destinations[0]

  return (
    <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
      <div className="mx-auto w-full max-w-page px-gutter pt-32 pb-12 lg:pt-40 lg:pb-16">
        <Breadcrumb
          items={[
            { name: 'Home', link: HOME_PAGE_LINK },
            { name: 'Trips', link: TRIPS_PAGE_LINK },
            { name: trip.title },
          ]}
        />
        <ul aria-label="Trip type and who it suits" className="mt-3 flex flex-wrap gap-2">
          {schedule && (
            <li>
              <Badge>
                <CalendarDays className="size-3.5" aria-hidden="true" />
                {schedule}
              </Badge>
            </li>
          )}
          {trip.categories.map((category) => (
            <li key={category}>
              <Badge className="bg-inverse-foreground/10 text-inverse-foreground">{tripCategoryName(category)}</Badge>
            </li>
          ))}
        </ul>
        <h1 id="page-title" className="mt-4 max-w-4xl text-h1 font-bold">
          {trip.title}
        </h1>
        <ul
          aria-label="Trip facts"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-inverse-foreground/90"
        >
          {place && (
            <li>
              <Link
                href={destinationDetailLink(place.slug)}
                className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
              >
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                {`${place.name}, ${REGION_NAMES[place.region]}`}
              </Link>
            </li>
          )}
          <li className={FACT}>
            <Clock className="size-4 text-primary" aria-hidden="true" />
            {formatDuration(trip.durationDays)}
          </li>
          {trip.departureCities.length > 0 && (
            <li className={FACT}>
              <Bus className="size-4 text-primary" aria-hidden="true" />
              {`Departs from ${joinCities(trip.departureCities)}`}
            </li>
          )}
          <HeroRating rating={rating} />
        </ul>
      </div>
    </section>
  )
}

export default TripHero
