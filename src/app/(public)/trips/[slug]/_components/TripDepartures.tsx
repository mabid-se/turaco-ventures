import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import type { Trip } from '@/app/(public)/trips/[slug]/_components/TripHero'
import { EYEBROW } from '@/app/(public)/trips/[slug]/_components/TripOverview'
import EmptyState from '@/app/_components/shared/EmptyState'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { departureSpan } from '@/lib/trips'
import { CalendarDays, CalendarX } from 'lucide-react'

type Departure = Trip['departures'][number]

/** "Only a few left" from this many free seats (Decision Q5). */
const FEW_SEATS = 5

type DepartureRowProps = { trip: Trip; departure: Departure; hasDayZero: boolean }

/** One departure (spec M1-04 AC-7): dates, weekdays, seats left or Full, its own price when it differs, the action. */
const DepartureRow = ({ trip, departure, hasDayZero }: DepartureRowProps) => {
  const { endDate, weekdays } = departureSpan(departure.startDate, trip.durationDays, hasDayZero)
  const freeSeats = Math.max(departure.seatsTotal - departure.seatsTaken, 0)
  const date = formatCalendarDate(departure.startDate)
  const ownPrice = departure.departurePrice !== trip.startingPrice ? departure.departurePrice : null

  return (
    <li className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <CalendarDays className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold">
            <time dateTime={departure.startDate}>{date}</time>
            {endDate && (
              <>
                {' to '}
                <time dateTime={endDate}>{formatCalendarDate(endDate)}</time>
              </>
            )}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{weekdays}</span>
            {freeSeats === 0 && <Badge variant="destructive">Full</Badge>}
            {freeSeats > 0 && freeSeats <= FEW_SEATS && (
              <Badge variant="warning">{`${freeSeats} ${freeSeats === 1 ? 'seat' : 'seats'} left`}</Badge>
            )}
            {ownPrice !== null && (
              <span className="font-semibold text-foreground">
                <MoneyText amount={ownPrice} /> per person
              </span>
            )}
          </div>
        </div>
      </div>
      {freeSeats === 0 && (
        <Button asChild variant="outline" className="shrink-0">
          <a href={WHATSAPP_LINK}>
            <WhatsAppIcon />
            Ask on WhatsApp<span className="sr-only">{`: ${date}`}</span>
          </a>
        </Button>
      )}
      {freeSeats > 0 && (
        <Button asChild variant="outline" className="shrink-0">
          <QuoteLink opening={{ need: 'trip', trip: trip.slug, departure: departure.startDate }}>
            Choose this date<span className="sr-only">{`: ${date}`}</span>
          </QuoteLink>
        </Button>
      )}
    </li>
  )
}

/** "Dates" / "Upcoming departures" (spec M1-04 AC-7) for fixed and `both` trips; flexible trips have none. */
const TripDepartures = ({ trip }: { trip: Trip }) => {
  if (trip.type === 'flexible') return null
  const hasDayZero = trip.itineraryDays.some((day) => day.dayNumber === 0)

  return (
    <section aria-labelledby="departures-title">
      <p className={EYEBROW}>Dates</p>
      <h2 id="departures-title" className="mt-2 text-h2">
        Upcoming departures
      </h2>
      <div className="mt-6">
        {trip.departures.length === 0 && (
          <EmptyState
            icon={<CalendarX className="size-6" />}
            title="No dates announced yet"
            description="New season dates come out every spring. Request a quote and we will tell you the next departure, or plan a private trip on your own dates."
            action={
              <Button asChild variant="outline">
                <QuoteLink opening={{ need: 'trip', trip: trip.slug }}>Request a quote</QuoteLink>
              </Button>
            }
          />
        )}
        {trip.departures.length > 0 && (
          <ul className="grid gap-3">
            {trip.departures.map((departure) => (
              <DepartureRow key={departure.id} trip={trip} departure={departure} hasDayZero={hasDayZero} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default TripDepartures
