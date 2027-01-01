'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useLeadDetail } from '@/hooks/use-lead-detail'
import { LEADS_PAGE_LINK } from '@/lib/auth'
import { ArrowLeft, SearchX } from 'lucide-react'
import Link from 'next/link'

import AccountMatches from './AccountMatches'
import GoogleContact from './GoogleContact'
import { ContactCard, LeadHeader, RequestCard } from './LeadFacts'
import LeadNotes from './LeadNotes'
import LeadQuotations from './LeadQuotations'
import LeadUpdateCard, { type Me } from './LeadUpdateCard'

/** Who links a lead to a customer account (spec M5-06b AC-7) and uses Google Contacts (M9-03); the API checks it again. */
const LINKERS = new Set<Me['role']>(['super_admin', 'admin', 'sales'])

/**
 * One lead (spec M2-05 AC-10 to AC-17, mockup `m2-10`): the header, the Request card, the quotations (spec M4-03 AC-1)
 * and the notes on the left, the update and Contact cards on the right; or the loading, not-found and error states.
 */
const LeadDetail = ({ id, me }: { id: string; me: Me }) => {
  const detail = useLeadDetail(id)

  if (detail.status === 'loading') return <DetailSkeleton />
  if (detail.status === 'not-found') return <LeadNotFound />
  if (detail.status === 'error') return <LeadLoadError onRetry={detail.retry} />

  const { lead } = detail
  return (
    <article
      aria-label={lead.name}
      className="flex flex-col gap-6 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      <Link
        href={LEADS_PAGE_LINK}
        className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Leads
      </Link>
      <LeadHeader lead={lead} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <RequestCard lead={lead} />
          <LeadQuotations lead={lead} />
          <LeadNotes lead={lead} />
        </div>
        <div className="flex flex-col gap-6">
          <LeadUpdateCard lead={lead} me={me} />
          <ContactCard lead={lead} />
          {LINKERS.has(me.role) && <GoogleContact key={`google-${lead.id}`} lead={lead} />}
          {!lead.account && LINKERS.has(me.role) && <AccountMatches key={lead.id} lead={lead} />}
        </div>
      </div>
    </article>
  )
}

/** A 404, or a lead that is not the sales person's (spec M2-05; the M4-02 edit page too). */
export const LeadNotFound = () => (
  <EmptyState
    icon={<SearchX />}
    title="We could not find this lead"
    description="The link may be incomplete, or the lead is no longer in your list."
    action={
      <Button asChild variant="outline">
        <Link href={LEADS_PAGE_LINK}>Back to leads</Link>
      </Button>
    }
  />
)

export const LeadLoadError = ({ onRetry }: { onRetry: () => void }) => (
  <ErrorState title="We could not load this lead" message="Check your connection and try again." onRetry={onRetry} />
)

export const DetailSkeleton = () => (
  <section aria-label="Loading the lead" aria-busy="true" className="flex flex-col gap-6">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-9 w-64 max-w-full" />
    <div className="grid gap-6 lg:grid-cols-3">
      <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  </section>
)

export default LeadDetail
