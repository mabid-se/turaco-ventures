import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import MarkdownText from '@/app/_components/shared/MarkdownText'
import { Button } from '@/app/_components/ui/button'
import type { MyItinerary } from '@/hooks/use-account-overview'
import { myQuoteLink } from '@/lib/account'
import { CALL_LINK, CALL_NUMBER, tripDetailLink, tripWhatsAppLink } from '@/lib/constants'
import { formatCalendarDate, formatCalendarRange, formatCalendarWeekday } from '@/lib/format/formatCalendarDate'
import { formatClockTime } from '@/lib/format/formatClockTime'
import { formatMeals } from '@/lib/trips'
import { BedDouble, Clock, type LucideIcon, Phone, Utensils } from 'lucide-react'
import Link from 'next/link'

type Day = MyItinerary['days'][number]

/** "December 18th to 20th, 2026", or "Dates to be confirmed" when the quotation has no travel date (AC-6). */
export const tripDates = (trip: MyItinerary) => {
  if (!trip.startDate) return 'Dates to be confirmed'
  return formatCalendarRange(trip.startDate, trip.endDate ?? trip.startDate)
}

/** "Day 1, Friday, December 18th, 2026", or "Day 1" without a date (AC-4, AC-6). */
const dayLabel = (day: Day) => {
  if (!day.date) return `Day ${day.dayNumber}`
  return `Day ${day.dayNumber}, ${formatCalendarWeekday(day.date)}, ${formatCalendarDate(day.date)}`
}

/** Meals, the night's stay and the time on the road, each only with a value (as the trip page, M1-04 AC-6). */
function dayFacts(day: Day): { icon: LucideIcon; text: string }[] {
  const meals = formatMeals(day.meals)
  const facts: { icon: LucideIcon; text: string }[] = []
  if (meals) facts.push({ icon: Utensils, text: meals })
  if (day.overnightPlace) facts.push({ icon: BedDouble, text: `Night in ${day.overnightPlace}` })
  if (day.travelTime) facts.push({ icon: Clock, text: `${day.travelTime} on the road` })
  return facts
}

const PlanDay = ({ day }: { day: Day }) => {
  const facts = dayFacts(day)
  const titleId = `day-${day.dayNumber}-title`
  return (
    <li className="relative grid grid-cols-start-11 gap-4 transition duration-500 motion-reduce:transition-none sm:gap-6 starting:translate-y-2 starting:opacity-0">
      <span
        aria-hidden="true"
        className="z-10 grid size-11 place-items-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground ring-4 ring-background"
      >
        {day.dayNumber}
      </span>
      <article aria-labelledby={titleId} className="min-w-0 pb-2">
        <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">{dayLabel(day)}</p>
        <h3 id={titleId} className="mt-1 text-h3">
          {day.title}
        </h3>
        <MarkdownText text={day.details} className="mt-2 max-w-2xl gap-2" />
        {day.stops.length > 0 && (
          <ol className="mt-4 grid gap-3 rounded-xl border bg-card p-4 text-card-foreground sm:p-5">
            {day.stops.map((stop) => (
              <li key={`${stop.time}-${stop.label}`} className="grid grid-cols-start-18 gap-3">
                <span className="text-sm font-semibold text-muted-foreground tabular-nums">
                  {formatClockTime(stop.time)}
                </span>
                <span>{stop.label}</span>
              </li>
            ))}
          </ol>
        )}
        {facts.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-4" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        )}
      </article>
    </li>
  )
}

/**
 * One booked trip's plan (spec M5-03 AC-4 to AC-6, mockup `m5-03` detail): the dated days in the trip page's timeline
 * style, beside the trip facts and "Need to change something?".
 */
const TripPlan = ({ trip }: { trip: MyItinerary }) => (
  <div className="grid grid-cols-1 gap-8 transition-opacity duration-300 motion-reduce:transition-none lg:grid-cols-end-88 lg:gap-12 starting:opacity-0">
    <section aria-labelledby="plan-title" className="min-w-0">
      <h2 id="plan-title" className="text-h2">
        Day by day
      </h2>
      <p className="mt-2 text-muted-foreground">
        Times are a guide; weather and roads may change them. Your driver confirms each morning.
      </p>
      <ol className="relative mt-8 grid gap-10 before:absolute before:top-4 before:bottom-4 before:left-5.25 before:w-0.5 before:bg-border">
        {trip.days.map((day) => (
          <PlanDay key={day.dayNumber} day={day} />
        ))}
      </ol>
    </section>
    <aside
      aria-label="About this trip"
      className="grid content-start gap-5 lg:sticky lg:top-header-offset lg:self-start"
    >
      <section aria-labelledby="facts-title" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
        <h2 id="facts-title" className="font-sans text-lg font-semibold">
          Trip facts
        </h2>
        <dl className="mt-4 grid gap-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Dates</dt>
            <dd className="text-right font-semibold">{tripDates(trip)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">People</dt>
            <dd className="font-semibold">{trip.people}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Quotation</dt>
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
        <Button asChild variant="outline" className="mt-4 w-full">
          <Link href={tripDetailLink(trip.trip.slug)}>See the trip page</Link>
        </Button>
      </section>
      <section
        aria-labelledby="change-title"
        className="rounded-2xl bg-inverse bg-topo p-5 text-inverse-foreground shadow-md"
      >
        <h2 id="change-title" className="text-h3">
          Need to change something?
        </h2>
        <p className="mt-2 text-sm text-inverse-muted">Dates, people or rooms: tell us and we will update your plan.</p>
        <div className="mt-5 grid gap-2">
          <Button asChild variant="whatsapp" className="w-full">
            <a href={tripWhatsAppLink(trip.quotationNumber)}>
              <WhatsAppIcon />
              Ask on WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline-inverse" className="w-full">
            <a href={CALL_LINK}>
              <Phone aria-hidden="true" />
              Call {CALL_NUMBER}
            </a>
          </Button>
        </div>
      </section>
    </aside>
  </div>
)

export default TripPlan
