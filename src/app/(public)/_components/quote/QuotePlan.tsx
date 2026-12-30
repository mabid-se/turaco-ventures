import PlainDetails from '@/app/_components/shared/PlainDetails'
import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { linesOf } from '@/lib/quotation-plan'
import { formatMeals } from '@/lib/trips'
import { BedDouble, Check, Clock, type LucideIcon, Utensils, X } from 'lucide-react'

/*
  The plan on the customer's quotation (spec M9-10 AC-9, mockup `m4-05`): the days as a timeline, then what is and is
  not included. The API numbers and dates the days.
*/

type Quote = components['schemas']['PublicQuoteDto']
type Day = Quote['days'][number]

export const CARD = 'rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6'

const DayFacts = ({ day }: { day: Day }) => {
  const facts: { icon: LucideIcon; text: string | null }[] = [
    { icon: Utensils, text: formatMeals(day.meals) },
    { icon: BedDouble, text: day.overnightPlace && `Night in ${day.overnightPlace}` },
    { icon: Clock, text: day.travelTime },
  ]
  const shown = facts.filter((fact) => fact.text)
  if (shown.length === 0) return null
  return (
    <ul
      aria-label={`Day ${day.dayNumber} facts`}
      className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
    >
      {shown.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-2">
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {text}
        </li>
      ))}
    </ul>
  )
}

/** "Day by day"; nothing without days. */
export const QuoteDays = ({ days }: { days: Quote['days'] }) => {
  if (days.length === 0) return null
  return (
    <section aria-labelledby="days-title" className={CARD}>
      <h2 id="days-title" className="text-h3">
        Day by day
      </h2>
      <ol className="relative mt-6 grid gap-8 before:absolute before:top-4 before:bottom-4 before:left-5.25 before:w-0.5 before:bg-border">
        {days.map((day) => (
          <li key={day.dayNumber}>
            <article className="relative grid grid-cols-start-11 gap-4 sm:gap-6">
              <span
                aria-hidden="true"
                className="z-10 grid size-11 place-items-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground ring-4 ring-card"
              >
                {day.dayNumber}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted-foreground">
                  {[`Day ${day.dayNumber}`, day.date && formatCalendarDate(day.date)].filter(Boolean).join(' · ')}
                </p>
                <h3 className="mt-1 text-h3 wrap-break-word">{day.title}</h3>
                <PlainDetails text={day.details} className="mt-2" />
                <DayFacts day={day} />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}

const LINE_CARDS = [
  { kind: 'included', title: 'Included', icon: Check },
  { kind: 'excluded', title: 'Not included', icon: X },
] as const

/** "Included" and "Not included", side by side from 640 px; an empty list has no card. */
export const QuoteLines = ({ inclusions }: { inclusions: Quote['inclusions'] }) => {
  const cards = LINE_CARDS.map((card) => ({ ...card, lines: linesOf(inclusions, card.kind) }))
  const shown = cards.filter((card) => card.lines.length > 0)
  if (shown.length === 0) return null
  return (
    <div data-cards={shown.length} className="grid gap-6 data-[cards=2]:sm:grid-cols-2">
      {shown.map(({ kind, title, icon: Icon, lines }) => (
        <section key={kind} aria-label={title} className={CARD}>
          <h2 className="text-h3">{title}</h2>
          <ul className="mt-4 grid gap-3">
            {lines.map((line, index) => (
              <li key={index} className="flex gap-3">
                <Icon
                  aria-hidden="true"
                  data-kind={kind}
                  className="mt-1 size-5 shrink-0 text-muted-foreground data-[kind=included]:text-success"
                />
                <span className="min-w-0 wrap-break-word">{line}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
