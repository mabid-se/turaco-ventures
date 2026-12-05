import Link from 'next/link'
import type { ReactNode } from 'react'

import MarkdownText from '@/app/_components/shared/MarkdownText'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { GlanceFact, ReadyChecks } from '@/app/admin/_components/FormPage/AtAGlance'
import { CategoryBadges } from '@/app/admin/trips/_components/TripRows'
import { destinationDetailLink, tripDetailLink } from '@/lib/constants'
import { formatCalendarDate, pakistanToday } from '@/lib/format/formatCalendarDate'
import { formatDate } from '@/lib/format/formatDate'
import { formatPKR } from '@/lib/format/formatPKR'
import {
  departureCitiesLine,
  seatsLeftText,
  TRIP_TYPE_MEANINGS,
  tripCardLine,
  type TripDetail,
  tripFactsLine,
  tripContentLine,
  tripReadyChecks,
  tripWebsitePrice,
  upcomingDeparture,
} from '@/lib/trips-admin'

type FactsProps = { trip: TripDetail }

const StatusBadges = ({ trip }: FactsProps) => (
  <span className="flex flex-wrap items-center gap-1.5">
    {trip.isPublished && <Badge variant="success">Published</Badge>}
    {!trip.isPublished && <Badge variant="outline">Draft</Badge>}
    {trip.isFeatured && <Badge variant="info">Featured</Badge>}
    {trip.isPricePublic && <Badge variant="secondary">Price shown</Badge>}
    {!trip.isPricePublic && <Badge variant="outline">Price hidden</Badge>}
  </span>
)

/** "May 6th, 2027 · 2 seats left", or "None yet" (spec M3-06 Data: the earliest upcoming scheduled departure). */
const nextDepartureLine = (trip: TripDetail) => {
  const next = upcomingDeparture(trip, pakistanToday())
  return next ? `${formatCalendarDate(next.startDate)} · ${seatsLeftText(next)}` : 'None yet'
}

/**
 * At a glance (spec M3-06 AC-7, AC-8, M3-07 AC-11, mockup `m3-06`): status, cover, the website price, the trip,
 * categories, the next departure, the itinerary and lists, when it changed, and what the website still needs.
 */
export const GlanceFacts = ({ trip }: FactsProps) => (
  <>
    <dl className="grid gap-3 px-4 py-3">
      <GlanceFact term="Status">
        <StatusBadges trip={trip} />
      </GlanceFact>
      {trip.images[0] && (
        <GlanceFact term="Cover photo">
          <span className="relative block aspect-video overflow-hidden rounded-lg">
            <RemotePhoto src={trip.images[0].url} alt="" sizes="20rem" className="object-cover" />
          </span>
        </GlanceFact>
      )}
      <GlanceFact term="Shown on the website as">{tripWebsitePrice(trip)}</GlanceFact>
      <GlanceFact term="Trip">{tripFactsLine(trip)}</GlanceFact>
      <GlanceFact term="Categories">
        <CategoryBadges categories={trip.categories} />
      </GlanceFact>
      <GlanceFact term="Next departure">{nextDepartureLine(trip)}</GlanceFact>
      <GlanceFact term="Itinerary and lists">{tripContentLine(trip)}</GlanceFact>
      <GlanceFact term="Changed">{formatDate(trip.updatedAt)}</GlanceFact>
    </dl>
    <ReadyChecks checks={tripReadyChecks(trip, pakistanToday())} />
  </>
)

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid gap-1 sm:grid-cols-4 sm:gap-4">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="sm:col-span-3">{children}</dd>
  </div>
)

type Destination = TripDetail['destinations'][number]

/** A published destination links to its page; a draft one has none yet. */
const DestinationName = ({ destination }: { destination: Destination }) => {
  if (!destination.isPublished) return <span>{destination.name} (draft)</span>
  return (
    <Link href={destinationDetailLink(destination.slug)} className="underline-offset-4 hover:underline">
      {destination.name}
    </Link>
  )
}

const Highlights = ({ highlights }: { highlights: string[] }) => {
  if (highlights.length === 0) return <span className="text-muted-foreground">None yet</span>
  return (
    <ul className="grid list-disc gap-1 pl-5">
      {highlights.map((highlight) => (
        <li key={highlight}>{highlight}</li>
      ))}
    </ul>
  )
}

/** The Details read view (mockup `m3-06`); with the price hidden it says what the website shows instead (AC-8). */
export const DetailsView = ({ trip }: FactsProps) => (
  <dl className="grid gap-4">
    <Fact term="Title">{trip.title}</Fact>
    <Fact term="Web address">
      <span className="break-all">{tripDetailLink(trip.slug)}</span>
    </Fact>
    <Fact term="Categories">
      <CategoryBadges categories={trip.categories} />
    </Fact>
    <Fact term="Type">{TRIP_TYPE_MEANINGS[trip.type]}</Fact>
    <Fact term="Destinations">
      <span className="flex flex-wrap gap-x-3 gap-y-1">
        {trip.destinations.map((destination) => (
          <DestinationName key={destination.id} destination={destination} />
        ))}
      </span>
    </Fact>
    <Fact term="Duration and price">
      {`${trip.durationDays} days · ${formatPKR(trip.basePrice)} per person`}
      {!trip.isPricePublic && (
        <span className="block text-sm text-muted-foreground">The website shows “Price on request”.</span>
      )}
    </Fact>
    <Fact term="Departure cities">{departureCitiesLine(trip.departureCities)}</Fact>
    <Fact term="On the card">{tripCardLine(trip)}</Fact>
    <Fact term="Highlights">
      <Highlights highlights={trip.highlights} />
    </Fact>
    <Fact term="Description">
      <MarkdownText text={trip.description} />
    </Fact>
    <Fact term="On the website">
      <StatusBadges trip={trip} />
    </Fact>
  </dl>
)

/** The Photos read view: each photo with its caption, the first marked Cover (spec M3-06 AC-6). */
export const PhotosView = ({ trip }: FactsProps) => {
  if (trip.images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No photos yet. Add at least one: the cover shows on the trip card.
      </p>
    )
  }
  return (
    <ul aria-label="Photos" className="-m-6 divide-y">
      {trip.images.map((image, index) => (
        <li key={image.id} className="flex items-center gap-3 px-6 py-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
            <RemotePhoto src={image.url} alt="" sizes="3.5rem" className="object-cover" />
          </span>
          <p className="min-w-0 flex-1 text-sm">{image.caption ?? 'No caption yet'}</p>
          {index === 0 && <Badge variant="inverse">Cover</Badge>}
        </li>
      ))}
    </ul>
  )
}
