import RequestBookingButton from '@/app/(public)/_components/booking-request/RequestBookingButton'
import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import type { Trip } from '@/app/(public)/trips/[slug]/_components/TripHero'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import { WHATSAPP_LINK, WHATSAPP_NUMBER, destinationDetailLink } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { tripBookingItem } from '@/lib/booking-request'
import { joinCities } from '@/lib/trips'
import { formatDuration } from '@/lib/utils'
import { ArrowRight, ChevronRight, MapPin } from 'lucide-react'
import Link from 'next/link'

const Fact = ({ term, value, wide = false }: { term: string; value: string; wide?: boolean }) => (
  <div data-wide={wide} className="data-[wide=true]:col-span-2">
    <dt className="text-muted-foreground">{term}</dt>
    <dd className="font-semibold">{value}</dd>
  </div>
)

const Price = ({ trip }: { trip: Trip }) => {
  if (trip.startingPrice === null) {
    return (
      <div>
        <p className="font-heading text-3xl font-bold">Price on request</p>
        <p className="mt-2 text-sm text-muted-foreground">
          The price depends on your group size and dates. We send it with your quote.
        </p>
      </div>
    )
  }
  return (
    <div>
      <p className="text-sm text-muted-foreground">{`Per person, from ${joinCities(trip.departureCities)}`}</p>
      <MoneyText amount={trip.startingPrice} className="mt-1 block font-heading text-4xl font-bold" />
    </div>
  )
}

/**
 * The aside "Price and booking" (spec M1-04 AC-8, mockup m1-05), sticky beside the content from lg: the price, the
 * facts, the quote and WhatsApp buttons, and a link card per destination (a map-pin icon, Decision Q6).
 */
const PriceCard = ({ trip }: { trip: Trip }) => {
  const nextDeparture = trip.departures[0]

  return (
    <aside
      aria-label="Price and booking"
      className="grid content-start gap-5 lg:sticky lg:top-header-offset lg:self-start"
    >
      <div className="rounded-xl border bg-card p-5 text-card-foreground">
        <Price trip={trip} />
        <dl className="mt-5 grid grid-cols-2 gap-3 border-y py-4 text-sm">
          <Fact term="Duration" value={formatDuration(trip.durationDays)} />
          {trip.departureCities.length > 0 && <Fact term="Departs" value={joinCities(trip.departureCities)} />}
          {nextDeparture && <Fact term="Next departure" value={formatCalendarDate(nextDeparture.startDate)} wide />}
        </dl>
        <div className="mt-5 grid gap-2">
          <Button asChild size="lg" className="w-full">
            <QuoteLink opening={{ need: 'trip', trip: trip.slug }}>
              Request a quote <ArrowRight aria-hidden="true" />
            </QuoteLink>
          </Button>
          <RequestBookingButton
            size="lg"
            className="w-full"
            item={tripBookingItem({ ...trip, duration: formatDuration(trip.durationDays) })}
          />
          {/* Wraps under 360 px rather than push the page sideways (spec M7-01 AC-10, reflow at 320 px). */}
          <Button asChild variant="whatsapp" size="lg" className="h-auto min-h-13 w-full py-2 whitespace-normal">
            <a href={WHATSAPP_LINK}>
              <WhatsAppIcon />
              <span className="select-text">{`WhatsApp ${WHATSAPP_NUMBER}`}</span>
            </a>
          </Button>
        </div>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          No payment now. We reply on WhatsApp or by phone.
        </p>
      </div>
      {trip.destinations.map((destination) => (
        <Link
          key={destination.id}
          href={destinationDetailLink(destination.slug)}
          className="group/dest flex items-center gap-4 rounded-xl border bg-card p-3 text-card-foreground hover:bg-accent"
        >
          <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
            <MapPin className="size-7" aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="block text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
              Destination
            </span>
            <span className="block font-heading text-lg font-semibold">{destination.name}</span>
            <span className="block text-sm text-muted-foreground">Best season, tips and hotels</span>
          </span>
          <ChevronRight
            className="mr-2 size-5 shrink-0 transition-transform group-hover/dest:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ))}
    </aside>
  )
}

export default PriceCard
