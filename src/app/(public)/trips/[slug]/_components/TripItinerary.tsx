import type { Trip } from '@/app/(public)/trips/[slug]/_components/TripHero'
import { EYEBROW } from '@/app/(public)/trips/[slug]/_components/TripOverview'
import { formatClockTime } from '@/lib/format/formatClockTime'
import { formatMeals } from '@/lib/trips'
import { splitParagraphs } from '@/lib/utils'
import { BedDouble, Clock, type LucideIcon, Utensils } from 'lucide-react'

type Day = Trip['itineraryDays'][number]

type TripItineraryProps = {
  days: Day[]
  /** The weekday per day number ("Thursday night", "Friday"), or null when the dates do not give one (Decision Q4). */
  weekdays: Record<number, string> | null
}

/** The line under a day: meals, the night's stay and the travel time, each only with a value (spec M1-04 AC-6). */
function dayFacts(day: Day): { icon: LucideIcon; text: string }[] {
  const meals = formatMeals(day.meals)
  const facts: { icon: LucideIcon; text: string }[] = []
  if (meals) facts.push({ icon: Utensils, text: meals })
  if (day.overnightPlace) facts.push({ icon: BedDouble, text: `Night in ${day.overnightPlace}` })
  if (day.travelTime) facts.push({ icon: Clock, text: `${day.travelTime} of travel` })
  return facts
}

const ItineraryDay = ({ day, weekday }: { day: Day; weekday: string | undefined }) => {
  const facts = dayFacts(day)
  return (
    <li className="relative grid grid-cols-start-11 gap-4 sm:gap-6">
      <span
        aria-hidden="true"
        className="z-10 grid size-11 place-items-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground ring-4 ring-background"
      >
        {day.dayNumber}
      </span>
      <article aria-labelledby={`day-${day.dayNumber}-title`} className="pb-2">
        <p className={EYEBROW}>{weekday ? `Day ${day.dayNumber}, ${weekday}` : `Day ${day.dayNumber}`}</p>
        <h3 id={`day-${day.dayNumber}-title`} className="mt-1 text-h3">
          {day.title}
        </h3>
        <div className="mt-2 grid max-w-2xl gap-2">
          {splitParagraphs(day.details).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {day.stops.length > 0 && (
          <ol
            aria-label={`Stops on day ${day.dayNumber}`}
            className="mt-4 grid gap-3 rounded-xl border bg-card p-4 text-card-foreground sm:p-5"
          >
            {day.stops.map((stop) => (
              <li key={stop.id} className="grid grid-cols-start-18 gap-3">
                <span className="text-sm font-semibold text-muted-foreground tabular-nums">
                  {formatClockTime(stop.time)}
                </span>{' '}
                <span>{stop.label}</span>
              </li>
            ))}
          </ol>
        )}
        {facts.length > 0 && (
          <ul
            aria-label={`Day ${day.dayNumber} at a glance`}
            className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
          >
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

/** "Itinerary" / "Day by day" (spec M1-04 AC-6, mockup m1-05): a timeline with every day open, Day 0 first. */
const TripItinerary = ({ days, weekdays }: TripItineraryProps) => {
  if (days.length === 0) return null
  return (
    <section aria-labelledby="itinerary-title">
      <p className={EYEBROW}>Itinerary</p>
      <h2 id="itinerary-title" className="mt-2 text-h2">
        Day by day
      </h2>
      <ol className="relative mt-6 grid gap-10 before:absolute before:top-4 before:bottom-4 before:left-5.25 before:w-0.5 before:bg-border">
        {days.map((day) => (
          <ItineraryDay key={day.id} day={day} weekday={weekdays?.[day.dayNumber]} />
        ))}
      </ol>
    </section>
  )
}

export default TripItinerary
