'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useAdminDashboard } from '@/hooks/use-admin-dashboard'
import { LEADS_PAGE_LINK } from '@/lib/auth'
import { DEFAULT_INBOX, leadInboxSearch, withStatusTab } from '@/lib/lead-inbox'
import type { DashboardLeadCopy } from '@/lib/leads'
import { Inbox } from 'lucide-react'
import Link from 'next/link'

import NewestLeads, { NewestLeadsSkeleton } from './NewestLeads'

/**
 * The lead cards of the dashboard (spec M2-04, mockup `m2-07` layout A): the "New leads" count beside the newest
 * leads, with the loading (AC-6) and error (AC-7) states. The API scopes both to the person (M2-10).
 */
const DashboardLeads = ({ copy }: { copy: DashboardLeadCopy }) => {
  const dashboard = useAdminDashboard()

  if (dashboard.status === 'error') {
    return (
      <div className="lg:col-span-3">
        <ErrorState
          title="We could not load the dashboard"
          message="Check your connection and try again."
          onRetry={dashboard.retry}
        />
      </div>
    )
  }

  if (dashboard.status === 'loading') {
    return (
      <>
        <CountCardSkeleton />
        <NewestLeadsSkeleton />
      </>
    )
  }

  return (
    <>
      <NewLeadsCard title={copy.countTitle} count={dashboard.newLeads} />
      <NewestLeads title={copy.listTitle} leads={dashboard.leads} showAssignee={copy.showAssignee} />
    </>
  )
}

/** The inbox on the New tab, where the count card leads (spec M2-05 AC-8). */
const NEW_LEADS_LINK = `${LEADS_PAGE_LINK}${leadInboxSearch(withStatusTab(DEFAULT_INBOX, 'new'))}`

/** The count card (AC-2), a link to the inbox filtered to New (spec M2-05 AC-8). */
const NewLeadsCard = ({ title, count }: { title: string; count: number }) => (
  <Link
    href={NEW_LEADS_LINK}
    className="flex flex-col rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition hover:bg-accent/40 active:scale-98 motion-reduce:transition-none lg:self-start"
  >
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-info text-info-foreground">
        <Inbox className="size-5" />
      </span>
      <h2 id="new-leads-title" className="font-sans text-sm font-semibold">
        {title}
      </h2>
    </div>
    <span className="mt-6 text-5xl font-bold tabular-nums">{count}</span>
    <CountLine count={count} />
  </Link>
)

const CountLine = ({ count }: { count: number }) => {
  if (count === 0) return <span className="mt-1 text-sm text-muted-foreground">Nothing waiting for a reply</span>
  return <span className="mt-1 text-sm text-muted-foreground">Not contacted yet</span>
}

const CountCardSkeleton = () => (
  <div aria-hidden="true" className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm lg:self-start">
    <div className="flex items-center gap-3">
      <Skeleton className="size-10 rounded-full" />
      <Skeleton className="h-4 w-28" />
    </div>
    <Skeleton className="mt-6 h-12 w-20" />
    <Skeleton className="mt-3 h-4 w-40" />
  </div>
)

export default DashboardLeads
