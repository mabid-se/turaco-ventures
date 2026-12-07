import { Skeleton } from '@/app/_components/ui/skeleton'
import { leadPageLink } from '@/lib/auth'
import type { LeadListItem } from '@/lib/leads'
import Link from 'next/link'

import { AssigneeCell, ContactLine, DatesCell, QuickQuoteTag, ReceivedCell, RequestCell, StatusCell } from './LeadCells'

type LeadCardsProps = {
  leads: LeadListItem[]
  isLoading: boolean
  isRefreshing: boolean
  canAssign: boolean
}

/** The inbox below 1024 px (spec M2-05 AC-2, AC-8): one card per lead, the whole card a link to it. */
const LeadCards = ({ leads, isLoading, isRefreshing, canAssign }: LeadCardsProps) => {
  if (isLoading) return <CardSkeletons />
  return (
    <ul aria-label="Leads" aria-busy={isRefreshing || undefined} className="divide-y aria-busy:opacity-60">
      {leads.map((lead) => (
        <li key={lead.id}>
          <Link
            href={leadPageLink(lead.id)}
            className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 active:scale-98 motion-reduce:transition-none"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-semibold">{lead.name}</span>
                  <QuickQuoteTag lead={lead} />
                </span>
                <ContactLine lead={lead} />
              </span>
              <StatusCell lead={lead} />
            </span>
            <RequestCell lead={lead} />
            <DatesCell lead={lead} />
            <span className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <ReceivedCell lead={lead} />
              {canAssign && <AssigneeCell lead={lead} />}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

const CardSkeletons = () => (
  <ul aria-label="Leads" aria-busy="true" className="divide-y">
    {[1, 2, 3, 4].map((card) => (
      <li key={card} className="flex flex-col gap-3 px-4 py-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-56 max-w-full" />
        <Skeleton className="h-3 w-48" />
      </li>
    ))}
  </ul>
)

export default LeadCards
