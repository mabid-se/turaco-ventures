import { ArrowLeft, Eye } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useId } from 'react'

import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Badge } from '@/app/_components/ui/badge'
import { canSee, leadPageLink, QUOTATIONS_PAGE_LINK, type Role } from '@/lib/auth'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatDate } from '@/lib/format/formatDate'
import { displayPhone } from '@/lib/leads'
import {
  QUOTATION_STATUS_ITEMS,
  type QuotationDetail,
  type QuotationStatus,
  TYPE_LABELS,
} from '@/lib/quotation-builder'

import SavedTotals, { ServicesTable } from './SavedServices'

type ViewProps = { quotation: QuotationDetail; role: Role; actions: ReactNode }

const dateOf = (value: string | null) => (value ? formatDate(value) : '')

/** The line under the title (spec M4-11 AC-5); a draft has none. */
const STATUS_LINES: Record<QuotationStatus, ((quotation: QuotationDetail) => string) | null> = {
  draft: null,
  sent: (q) =>
    `Sent on ${dateOf(q.sentAt)}. It can no longer be changed; mark the customer's answer, or duplicate it to change the lines.`,
  accepted: (q) => `Accepted on ${dateOf(q.decidedAt)}. Duplicate it to quote again.`,
  rejected: (q) => `Rejected on ${dateOf(q.decidedAt)}. Duplicate it to quote again.`,
  expired: (q) => `Expired: it was valid until ${formatCalendarDate(q.validUntil)}. Duplicate it to send a new price.`,
}

const StatusLine = ({ quotation }: { quotation: QuotationDetail }) => {
  const line = STATUS_LINES[quotation.status]
  if (!line) return null
  const status = QUOTATION_STATUS_ITEMS[quotation.status]
  return (
    <p className="flex items-start gap-2 rounded-xl border bg-card p-3 text-sm">
      <StatusBadge tone={status.tone} label={status.label} status={quotation.status} />
      <span>{line(quotation)}</span>
    </p>
  )
}

/** Lead roles go back to the lead; operations and accounts, who have no lead pages, to the list. */
const BackLink = ({ quotation, canOpenLead }: { quotation: QuotationDetail; canOpenLead: boolean }) => {
  const [href, label] = canOpenLead
    ? [leadPageLink(quotation.lead.id), `Back to ${quotation.lead.leadNumber}`]
    : [QUOTATIONS_PAGE_LINK, 'Quotations']
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {label}
    </Link>
  )
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => {
  const id = useId()
  return (
    <div className="grid gap-0.5">
      <dt id={id} className="text-sm text-muted-foreground">
        {term}
      </dt>
      <dd aria-labelledby={id}>{children}</dd>
    </div>
  )
}

const Card = ({ title, children }: { title: string; children: ReactNode }) => {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
      <h2 id={id} className="font-sans text-base font-semibold">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

const Details = ({ quotation }: { quotation: QuotationDetail }) => (
  <Card title="Details">
    <dl className="grid gap-3 sm:grid-cols-2">
      <Fact term="Type">{TYPE_LABELS[quotation.type]}</Fact>
      <Fact term="Travel start date">
        {quotation.travelStartDate ? formatCalendarDate(quotation.travelStartDate) : 'Not set'}
      </Fact>
      <Fact term="Valid until">{formatCalendarDate(quotation.validUntil)}</Fact>
      <Fact term="Made by">{`${quotation.createdBy.name}, ${formatDate(quotation.createdAt)}`}</Fact>
      {quotation.sentAt && <Fact term="Sent">{formatDate(quotation.sentAt)}</Fact>}
    </dl>
  </Card>
)

const LeadCard = ({ quotation, canOpenLead }: { quotation: QuotationDetail; canOpenLead: boolean }) => {
  const name = `${quotation.lead.leadNumber} ${quotation.lead.name}`
  return (
    <aside aria-label="Lead" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
      {canOpenLead && (
        <Link href={leadPageLink(quotation.lead.id)} className="font-semibold underline-offset-4 hover:underline">
          {name}
        </Link>
      )}
      {!canOpenLead && <p className="font-semibold">{name}</p>}
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">{displayPhone(quotation.lead.phone)}</p>
    </aside>
  )
}

/**
 * The read view (spec M4-11 AC-4, AC-5, AC-10, mockup `m4-03`): a quotation that is no longer a draft, or any quotation
 * for operations and accounts. Nothing can be edited; every amount is the API's.
 */
const QuotationView = ({ quotation, role, actions }: ViewProps) => {
  const status = QUOTATION_STATUS_ITEMS[quotation.status]
  const canOpenLead = canSee(role, 'leads')
  const canSeeCost = role === 'super_admin'
  return (
    <div className="flex flex-col gap-6 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <header className="flex flex-col gap-2">
        <BackLink quotation={quotation} canOpenLead={canOpenLead} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex flex-wrap items-center gap-3 font-heading text-h1 tabular-nums">
            {quotation.number} <StatusBadge tone={status.tone} label={status.label} status={quotation.status} />
            {!canSee(role, 'quotation-building') && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </h1>
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        </div>
      </header>
      <StatusLine quotation={quotation} />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Details quotation={quotation} />
          <ServicesTable quotation={quotation} canSeeCost={canSeeCost} />
          <Card title="Notes and terms">
            <p className="text-sm whitespace-pre-line">{quotation.notes ?? 'None'}</p>
          </Card>
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-header-offset">
          <LeadCard quotation={quotation} canOpenLead={canOpenLead} />
          <SavedTotals quotation={quotation} canSeeCost={canSeeCost} />
        </div>
      </div>
    </div>
  )
}

export default QuotationView
