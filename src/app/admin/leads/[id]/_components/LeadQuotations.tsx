'use client'

import MoneyText from '@/app/_components/shared/MoneyText'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useLeadQuotations } from '@/hooks/use-quotations'
import { newQuotationLink, quotationPageLink } from '@/lib/auth'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { QUOTATION_STATUS_ITEMS, type QuotationRow, TYPE_LABELS } from '@/lib/quotation-builder'
import { ChevronRight, CircleAlert, FileText, Plus, RefreshCw } from 'lucide-react'
import Link from 'next/link'

/** One quotation: number, status, type, valid until and total; it opens the quotation's page. */
const QuotationLink = ({ quotation }: { quotation: QuotationRow }) => {
  const status = QUOTATION_STATUS_ITEMS[quotation.status]
  return (
    <li>
      <Link
        href={quotationPageLink(quotation)}
        className="flex items-center gap-4 px-5 py-3 transition duration-150 hover:bg-accent active:scale-98 motion-reduce:transition-none"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-semibold tabular-nums">{quotation.number}</span>
            <StatusBadge tone={status.tone} label={status.label} status={quotation.status} />
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {TYPE_LABELS[quotation.type]} · valid until {formatCalendarDate(quotation.validUntil)}
          </span>
        </span>
        <MoneyText amount={quotation.total} className="shrink-0 font-semibold" />
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </Link>
    </li>
  )
}

const NoQuotations = () => (
  <div className="flex flex-col items-center px-6 py-10 text-center">
    <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
      <FileText aria-hidden="true" className="size-6" />
    </span>
    <p className="mt-4 font-semibold">No quotations yet</p>
    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
      A quotation starts from this lead&apos;s request. Its PDF, share link and WhatsApp text come from it.
    </p>
  </div>
)

const LoadFailed = ({ onRetry }: { onRetry: () => void }) => (
  <div className="p-5">
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-sm text-destructive"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p>We could not load the quotations.</p>
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  </div>
)

const QuotationRows = ({ leadId }: { leadId: string }) => {
  const list = useLeadQuotations(leadId)
  if (list.isError) return <LoadFailed onRetry={() => void list.refetch()} />
  if (!list.data) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading the quotations" className="grid gap-3 p-5">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    )
  }
  if (list.data.length === 0) return <NoQuotations />
  return (
    <ul
      aria-label="Quotations for this lead"
      className="divide-y transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      {list.data.map((quotation) => (
        <QuotationLink key={quotation.id} quotation={quotation} />
      ))}
    </ul>
  )
}

/** The lead's quotations, newest first, and "Create quotation" (spec M4-03 AC-1, mockup `m2-10`). */
const LeadQuotations = ({ lead }: { lead: { id: string; leadNumber: string } }) => (
  <section
    aria-labelledby="lead-quotations-title"
    className="rounded-2xl border bg-card text-card-foreground shadow-sm"
  >
    <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
      <h2 id="lead-quotations-title" className="font-sans text-base font-semibold">
        Quotations
      </h2>
      <Button asChild variant="outline" size="sm">
        <Link href={newQuotationLink(lead)}>
          <Plus aria-hidden="true" />
          Create quotation
        </Link>
      </Button>
    </div>
    <QuotationRows leadId={lead.id} />
  </section>
)

export default LeadQuotations
