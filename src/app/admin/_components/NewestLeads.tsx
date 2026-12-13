import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { LEADS_PAGE_LINK, leadPageLink } from '@/lib/auth'
import { formatDateTime } from '@/lib/format/formatDate'
import { LEAD_STATUS_ITEMS, type LeadListItem, leadRequestLine } from '@/lib/leads'
import { initialsOf } from '@/lib/utils'
import { ArrowRight, Inbox } from 'lucide-react'
import Link from 'next/link'

type NewestLeadsProps = {
  title: string
  leads: LeadListItem[]
  /** The super admin and admins see who has each lead; a sales person sees only their own (spec M2-04 AC-4). */
  showAssignee: boolean
}

const CARD = 'flex flex-col rounded-2xl border bg-card text-card-foreground shadow-sm lg:col-span-2 lg:row-span-3'

/**
 * The dashboard's newest leads (spec M2-04 AC-3 to AC-5, mockup `m2-07`), in the API's order (newest first). Each row
 * opens its lead and "View all leads" the inbox (spec M2-05 AC-8).
 */
const NewestLeads = ({ title, leads, showAssignee }: NewestLeadsProps) => (
  <section aria-labelledby="newest-leads-title" className={CARD}>
    <h2 id="newest-leads-title" className="border-b px-5 py-4 font-sans text-base font-semibold">
      {title}
    </h2>
    {leads.length === 0 && <NoLeadsYet />}
    {leads.length > 0 && (
      <ul className="divide-y">
        {leads.map((lead) => (
          <LeadRow key={lead.id} lead={lead} showAssignee={showAssignee} />
        ))}
      </ul>
    )}
    <Link
      href={LEADS_PAGE_LINK}
      className="mt-auto inline-flex min-h-12 items-center justify-center gap-1.5 border-t px-5 text-sm font-semibold text-foreground hover:bg-accent/40"
    >
      View all leads
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  </section>
)

const LeadRow = ({ lead, showAssignee }: { lead: LeadListItem; showAssignee: boolean }) => {
  const status = LEAD_STATUS_ITEMS[lead.status]
  return (
    <li>
      <Link
        href={leadPageLink(lead.id)}
        className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-accent/40 focus-visible:bg-accent/40 motion-reduce:transition-none sm:flex-row sm:items-center sm:gap-4"
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
          >
            {initialsOf(lead.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold">{lead.name}</span>
            <span className="block truncate text-sm text-muted-foreground">{leadRequestLine(lead)}</span>
          </span>
        </span>
        <span className="flex flex-col gap-1.5 pl-13 text-sm sm:shrink-0 sm:items-end sm:pl-0">
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={status.tone} label={status.label} status={lead.status} />
            {showAssignee && <Assignee name={lead.assignedTo?.name ?? null} />}
          </span>
          <time dateTime={lead.createdAt} className="text-xs text-muted-foreground">
            {formatDateTime(lead.createdAt)}
          </time>
        </span>
      </Link>
    </li>
  )
}

const Assignee = ({ name }: { name: string | null }) => {
  if (!name) return <StatusBadge tone="outline" label="Unassigned" />
  return <span className="text-muted-foreground">{name}</span>
}

const NoLeadsYet = () => (
  <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
    <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
      <Inbox className="size-6" />
    </span>
    <h3 className="mt-4 font-sans text-base font-semibold">No leads yet</h3>
    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
      Requests from the website show up here as soon as they come in.
    </p>
  </div>
)

/** The list's loading shape: a title bar and five rows, marked busy for screen readers (spec M2-04 AC-6). */
export const NewestLeadsSkeleton = () => (
  <section aria-busy="true" aria-label="Loading the newest leads" className={CARD}>
    <div className="border-b px-5 py-4">
      <Skeleton className="h-5 w-36" />
    </div>
    <ul className="divide-y">
      {[1, 2, 3, 4, 5].map((row) => (
        <li key={row} className="flex items-center gap-3 px-5 py-4">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-2 h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
        </li>
      ))}
    </ul>
  </section>
)

export default NewestLeads
