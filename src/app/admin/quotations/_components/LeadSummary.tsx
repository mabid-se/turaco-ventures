import type { LeadDetail } from '@/hooks/use-lead-detail'
import { leadPageLink } from '@/lib/auth'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { leadRequestLine, personsLabel } from '@/lib/leads'
import { countLabel } from '@/lib/utils'
import Link from 'next/link'

const itemLine = (item: LeadDetail['items'][number]) => {
  const parts =
    item.kind === 'hotel'
      ? [item.hotel?.name, item.roomType?.name, item.rooms && countLabel(item.rooms, 'room')]
      : [item.vehicle?.name, item.vehicles && countLabel(item.vehicles, 'vehicle')]
  return parts.filter(Boolean).join(' · ')
}

/**
 * The lead beside the builder (spec M4-03 AC-3, mockup m4-03): its number and name linking back, and what it asked
 * for. No heading, so the step title stays the page's one h2 on a phone.
 */
const LeadSummary = ({ lead }: { lead: LeadDetail }) => {
  const facts = [
    leadRequestLine(lead),
    lead.travelStartDate && `From ${formatCalendarDate(lead.travelStartDate)}`,
    lead.days && countLabel(lead.days, 'day'),
    personsLabel(lead.adults, lead.children),
    ...lead.items.map(itemLine),
  ].filter(Boolean)
  return (
    <aside aria-label="Lead" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
      <Link
        href={leadPageLink(lead.id)}
        className="font-semibold underline-offset-4 hover:underline"
      >{`${lead.leadNumber} ${lead.name}`}</Link>
      <p className="mt-3 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">The lead asked for</p>
      <ul className="mt-2 grid gap-1 text-sm">
        {facts.map((fact) => (
          <li key={String(fact)}>{fact}</li>
        ))}
      </ul>
    </aside>
  )
}

export default LeadSummary
