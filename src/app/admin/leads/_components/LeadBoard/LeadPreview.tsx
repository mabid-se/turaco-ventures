import StatusBadge from '@/app/_components/shared/StatusBadge'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { leadPageLink } from '@/lib/auth'
import { countCalendarDays, formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatDate, formatTime } from '@/lib/format/formatDate'
import {
  displayPhone,
  LEAD_REQUEST_TYPE_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_ITEMS,
  leadPlace,
  type LeadListItem,
  type LeadStatus,
  personsLabel,
  whatsappLinkOf,
} from '@/lib/leads'
import { ArrowRight, Phone } from 'lucide-react'
import Link from 'next/link'

import { QuickQuoteTag } from '../LeadCells'
import { MoveButtons } from './MoveMenu'

type LeadPreviewProps = {
  lead: LeadListItem | undefined
  canAssign: boolean
  isBusy: boolean
  onMove: (lead: LeadListItem, status: LeadStatus) => void
}

/** From 1280 px, the chosen lead from its list row, with no extra request (spec M4-01 AC-7). */
const LeadPreview = ({ lead, canAssign, isBusy, onMove }: LeadPreviewProps) => (
  <aside aria-label="Lead preview" className="hidden w-96 shrink-0 overflow-hidden rounded-2xl border bg-card xl:block">
    {!lead && <p className="p-5 text-sm text-muted-foreground">Choose a lead to see it here.</p>}
    {lead && <Preview lead={lead} canAssign={canAssign} isBusy={isBusy} onMove={onMove} />}
  </aside>
)

const Preview = ({ lead, canAssign, isBusy, onMove }: LeadPreviewProps & { lead: LeadListItem }) => {
  const status = LEAD_STATUS_ITEMS[lead.status]
  const facts = [
    { term: 'Phone', detail: displayPhone(lead.phone) },
    { term: 'Request', detail: `${LEAD_REQUEST_TYPE_LABELS[lead.requestType]}: ${leadPlace(lead)}` },
    { term: 'People', detail: personsLabel(lead.adults, lead.children) },
    { term: 'Travel', detail: travelOf(lead) },
    {
      term: 'Received',
      detail: `${formatDate(lead.createdAt)}, ${LEAD_SOURCE_LABELS[lead.source]} (${formatTime(lead.createdAt)})`,
    },
    ...(canAssign ? [{ term: 'Assigned to', detail: lead.assignedTo?.name ?? 'Unassigned' }] : []),
  ]

  return (
    <>
      <div className="border-b p-5">
        <p className="text-xs font-semibold text-info tabular-nums">{lead.leadNumber}</p>
        <h2 className="mt-1 text-h3">{lead.name}</h2>
        <p className="mt-2 flex flex-wrap gap-2">
          <StatusBadge tone={status.tone} label={status.label} status={lead.status} />
          <QuickQuoteTag lead={lead} />
        </p>
        <div className="mt-4 flex gap-2">
          <Button asChild variant="whatsapp" className="flex-1">
            <a href={whatsappLinkOf(lead.phone)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon aria-hidden="true" />
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <a href={`tel:${lead.phone}`}>
              <Phone aria-hidden="true" />
              Call
            </a>
          </Button>
        </div>
      </div>
      <dl className="divide-y px-5 text-sm">
        {facts.map((fact) => (
          <div key={fact.term} className="flex gap-3 py-2.5">
            <dt className="w-24 shrink-0 text-muted-foreground">{fact.term}</dt>
            <dd className="min-w-0 font-medium">{fact.detail}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t p-5">
        <h3 className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Move to</h3>
        <MoveButtons lead={lead} isBusy={isBusy} onMove={(next) => onMove(lead, next)} />
        <Button asChild className="mt-5 w-full">
          <Link href={leadPageLink(lead.id)}>
            Open lead
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </>
  )
}

/** "December 4th, 2026 to December 8th, 2026 (5 days)", the start date alone, or "Not set". */
function travelOf({ travelStartDate: start, travelEndDate: end }: LeadListItem) {
  if (!start) return 'Not set'
  if (!end) return formatCalendarDate(start)
  const days = countCalendarDays(start, end)
  const count = days ? ` (${days} ${days === 1 ? 'day' : 'days'})` : ''
  return `${formatCalendarDate(start)} to ${formatCalendarDate(end)}${count}`
}

export default LeadPreview
