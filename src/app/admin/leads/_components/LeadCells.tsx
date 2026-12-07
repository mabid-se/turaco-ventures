import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { countCalendarDays, formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatDate, formatTime } from '@/lib/format/formatDate'
import {
  displayPhone,
  isQuickQuote,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_ITEMS,
  leadPartyLine,
  leadPlace,
  type LeadListItem,
  type LeadSource,
} from '@/lib/leads'
import { initialsOf } from '@/lib/utils'
import { Footprints, Globe, Phone } from 'lucide-react'
import type { ComponentType, SVGProps } from 'react'

// The inbox's cells (spec M2-05 UI states), shared by the desktop table and the phone cards.

const SOURCE_ICONS: Record<LeadSource, ComponentType<SVGProps<SVGSVGElement>>> = {
  website: Globe,
  whatsapp: WhatsAppIcon,
  call: Phone,
  walk_in: Footprints,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
}

/** Source tile, the received day, and "Website (9:42 AM)", Pakistan time. */
export const ReceivedCell = ({ lead }: { lead: LeadListItem }) => {
  const Icon = SOURCE_ICONS[lead.source]
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
      >
        <Icon className="size-4" />
      </span>
      <span>
        <time dateTime={lead.createdAt} className="block font-semibold">
          {formatDate(lead.createdAt)}
        </time>
        <span className="block text-sm text-muted-foreground">
          {LEAD_SOURCE_LABELS[lead.source]} ({formatTime(lead.createdAt)})
        </span>
      </span>
    </span>
  )
}

/** The lead number and phone, as plain text (AC-8). */
export const ContactLine = ({ lead }: { lead: LeadListItem }) => (
  <span className="block text-sm text-muted-foreground tabular-nums">
    {lead.leadNumber} · {displayPhone(lead.phone)}
  </span>
)

export const RequestCell = ({ lead }: { lead: LeadListItem }) => (
  <span className="block max-w-64">
    <span className="block truncate font-semibold" title={leadPlace(lead)}>
      {leadPlace(lead)}
    </span>
    <span className="block text-sm text-muted-foreground">{leadPartyLine(lead)}</span>
  </span>
)

/** "December 4th, 2026 to December 8th, 2026 · 5 days", "End date not given" or "Not set". */
export const DatesCell = ({ lead }: { lead: LeadListItem }) => {
  const { travelStartDate: start, travelEndDate: end } = lead
  if (!start) return <span className="text-muted-foreground">Not set</span>
  if (!end) {
    return (
      <span className="block">
        <span className="block">{formatCalendarDate(start)}</span>
        <span className="block text-sm text-muted-foreground">End date not given</span>
      </span>
    )
  }
  const days = countCalendarDays(start, end)
  return (
    <span className="block">
      <span className="block">{formatCalendarDate(start)} to </span>
      <span className="block text-sm text-muted-foreground">
        {formatCalendarDate(end)}
        {days && ` · ${days} ${days === 1 ? 'day' : 'days'}`}
      </span>
    </span>
  )
}

/** "Quick quote" beside a website request's name (spec M4-07 AC-10). */
export const QuickQuoteTag = ({ lead }: { lead: Pick<LeadListItem, 'source' | 'requestType'> }) => {
  if (!isQuickQuote(lead)) return null
  return <StatusBadge tone="outline" label="Quick quote" />
}

export const StatusCell = ({ lead }: { lead: LeadListItem }) => {
  const status = LEAD_STATUS_ITEMS[lead.status]
  return <StatusBadge tone={status.tone} label={status.label} status={lead.status} />
}

/** Initials and name, or the "Unassigned" badge (super admin and admins only). */
export const AssigneeCell = ({ lead }: { lead: LeadListItem }) => {
  if (!lead.assignedTo) return <StatusBadge tone="outline" label="Unassigned" />
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
      >
        {initialsOf(lead.assignedTo.name)}
      </span>
      {lead.assignedTo.name}
    </span>
  )
}
