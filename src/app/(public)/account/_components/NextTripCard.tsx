import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import type { MyItinerary } from '@/hooks/use-account-overview'
import { myItineraryLink, myQuoteLink } from '@/lib/account'
import { tripWhatsAppLink } from '@/lib/constants'
import { formatCalendarRange, pakistanToday } from '@/lib/format/formatCalendarDate'
import { peopleLabel, tripCountdown } from '@/lib/utils'
import { ArrowRight, CalendarDays, FileText, Users } from 'lucide-react'
import Link from 'next/link'

/**
 * "Your next trip" (spec M5-01 AC-5, mockup m5-01): the cover photo with the countdown, title, dates, people and the
 * quotation, "See the day-by-day plan" (the one amber action) and "Ask on WhatsApp" with the quotation number.
 */
const NextTripCard = ({ trip }: { trip: MyItinerary }) => {
  const countdown = tripCountdown(trip.startDate, pakistanToday())
  return (
    <section
      aria-labelledby="next-title"
      className="group/card grid overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm md:grid-cols-feature"
    >
      <div className="relative aspect-video overflow-hidden md:aspect-auto md:min-h-72">
        <RemotePhoto
          src={trip.trip.coverImageUrl}
          alt=""
          sizes="(min-width: 768px) 40vw, 100vw"
          className="transition-transform duration-500 group-hover/card:scale-105 motion-reduce:transition-none"
        />
        {countdown && (
          <Badge variant="inverse" className="absolute top-3 left-3 shadow-sm">
            {countdown}
          </Badge>
        )}
      </div>
      <div className="flex flex-col p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Your next trip</p>
        <h2 id="next-title" className="mt-2 text-h3">
          {trip.trip.title}
        </h2>
        <dl className="mt-4 grid gap-3 text-sm">
          <div className="flex items-center gap-3">
            <dt>
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Dates</span>
            </dt>
            <dd className="font-semibold">{formatCalendarRange(trip.startDate ?? '', trip.endDate ?? '')}</dd>
          </div>
          <div className="flex items-center gap-3">
            <dt>
              <Users className="size-4 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">People</span>
            </dt>
            <dd>{peopleLabel(trip.people)}</dd>
          </div>
          <div className="flex items-center gap-3">
            <dt>
              <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Quotation</span>
            </dt>
            <dd>
              <Link
                href={myQuoteLink(trip.quotationId)}
                className="inline-flex min-h-11 items-center font-semibold tabular-nums underline underline-offset-4"
              >
                {trip.quotationNumber}
              </Link>
            </dd>
          </div>
        </dl>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <Button asChild>
            <Link href={myItineraryLink(trip.quotationId, trip.trip.slug)}>
              See the day-by-day plan
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="whatsapp">
            <a href={tripWhatsAppLink(trip.quotationNumber)}>
              <WhatsAppIcon />
              Ask on WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}

export default NextTripCard
