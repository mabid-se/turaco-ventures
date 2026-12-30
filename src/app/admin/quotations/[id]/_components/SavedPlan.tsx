import PlainDetails from '@/app/_components/shared/PlainDetails'
import { personsLabel } from '@/lib/leads'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { dayFactsLine, linesOf } from '@/lib/quotation-plan'
import { Check, type LucideIcon, X } from 'lucide-react'

import { Card, Fact } from './ViewParts'

const Lines = ({ title, lines, icon: Icon }: { title: string; lines: string[]; icon: LucideIcon }) => {
  if (lines.length === 0) return null
  return (
    <div>
      <h3 className="font-sans text-sm font-semibold">{title}</h3>
      <ul aria-label={title} className="mt-2 grid gap-2 text-sm">
        {lines.map((line, index) => (
          <li key={index} className="flex gap-2">
            <Icon
              aria-hidden="true"
              data-kind={title}
              className="mt-0.5 size-4 shrink-0 text-muted-foreground data-[kind=Included]:text-success"
            />
            <span className="min-w-0 wrap-break-word">{line}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const SavedDay = ({ day, number }: { day: QuotationDetail['days'][number]; number: number }) => {
  const facts = dayFactsLine(day)
  return (
    <li className="flex gap-3 py-4 first:pt-0 last:pb-0">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-secondary-foreground tabular-nums">
        <span>
          <span className="sr-only">Day</span> {number}
        </span>
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="text-base font-semibold wrap-break-word">{day.title}</p>
        <PlainDetails text={day.details} className="mt-1" />
        {facts && <p className="mt-2 text-muted-foreground">{facts}</p>}
      </div>
    </li>
  )
}

/** The plan, read only (spec M9-10 AC-8): empty parts are left out, and there is no card without a plan. */
const SavedPlan = ({ quotation }: { quotation: QuotationDetail }) => {
  const { title, departureCity, adults, children, days, inclusions } = quotation
  const hasFacts = Boolean(title || departureCity) || adults !== null
  if (!hasFacts && days.length === 0 && inclusions.length === 0) return null
  const firstDay = Number(!quotation.startsNightBefore)
  return (
    <Card title="Plan">
      <div className="flex flex-col gap-6">
        {hasFacts && (
          <dl className="grid gap-3 sm:grid-cols-2">
            {title && <Fact term="Title">{title}</Fact>}
            {departureCity && <Fact term="Departure city">{departureCity}</Fact>}
            {adults !== null && <Fact term="Persons">{personsLabel(adults, children ?? 0)}</Fact>}
          </dl>
        )}
        {days.length > 0 && (
          <div>
            <h3 className="font-sans text-sm font-semibold">Day by day</h3>
            <ol className="mt-4 divide-y">
              {days.map((day, index) => (
                <SavedDay key={index} day={day} number={firstDay + index} />
              ))}
            </ol>
          </div>
        )}
        {inclusions.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2">
            <Lines title="Included" lines={linesOf(inclusions, 'included')} icon={Check} />
            <Lines title="Not included" lines={linesOf(inclusions, 'excluded')} icon={X} />
          </div>
        )}
      </div>
    </Card>
  )
}

export default SavedPlan
