import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import type { LeadDetail } from '@/hooks/use-lead-detail'
import { formatCalendarDate, formatCalendarWeekdayShort } from '@/lib/format/formatCalendarDate'
import { formatDateTime } from '@/lib/format/formatDate'
import {
  displayPhone,
  LEAD_REQUEST_TYPE_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_ITEMS,
  leadCategoryLabel,
  personsLabel,
  whatsappLinkOf,
} from '@/lib/leads'
import { countLabel } from '@/lib/utils'
import { CalendarDays, Clock, MapPin, Phone, Route, Users } from 'lucide-react'
import type { ReactNode } from 'react'

import { QuickQuoteTag } from '@/app/admin/leads/_components/LeadCells'

import LeadActions from './LeadActions'

const CARD = 'rounded-2xl border bg-card p-5 text-card-foreground shadow-sm'

/** The lead number, name, badges and when it came in, with WhatsApp and Call (spec M2-05 AC-10, UI states). */
export const LeadHeader = ({ lead }: { lead: LeadDetail }) => {
  const status = LEAD_STATUS_ITEMS[lead.status]
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-muted-foreground tabular-nums">{lead.leadNumber}</p>
        <h1 className="mt-1 text-h2">{lead.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <StatusBadge tone={status.tone} label={status.label} status={lead.status} />
          <StatusBadge tone="outline" label={LEAD_SOURCE_LABELS[lead.source]} />
          <QuickQuoteTag lead={lead} />
          <StatusBadge tone="secondary" label={`${LEAD_REQUEST_TYPE_LABELS[lead.requestType]} request`} />
          <span>Received {formatDateTime(lead.createdAt)}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <a href={whatsappLinkOf(lead.phone)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon aria-hidden="true" className="size-4" />
            WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={`tel:${lead.phone}`}>
            <Phone aria-hidden="true" />
            Call
          </a>
        </Button>
        <LeadActions lead={lead} />
      </div>
    </header>
  )
}

type FactProps = { term: string; icon?: ReactNode; children: ReactNode }

/** A term and value pair; the icon sits inside the term, so the list holds only dt and dd (spec M7-01 AC-4). */
const Fact = ({ term, icon, children }: FactProps) => (
  <div data-icon={Boolean(icon)} className="relative min-w-0 rounded-xl bg-muted/50 p-3 data-[icon=true]:pl-10">
    <dt className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
      {icon && (
        <span aria-hidden="true" className="absolute top-3.5 left-3">
          {icon}
        </span>
      )}
      {term}
    </dt>
    <dd className="mt-1 font-semibold">{children}</dd>
  </div>
)

const datesOf = (start: string, end: string | null) =>
  end ? `${formatCalendarDate(start)} - ${formatCalendarDate(end)}` : formatCalendarDate(start)

const itemLine = (item: LeadDetail['items'][number]) => {
  if (item.kind === 'hotel') {
    return [item.hotel?.name, item.roomType?.name, item.rooms && countLabel(item.rooms, 'room')]
      .filter(Boolean)
      .join(' · ')
  }
  return [item.vehicle?.name, item.vehicles && countLabel(item.vehicles, 'vehicle')].filter(Boolean).join(' · ')
}

/** What the customer asked for; facts the lead does not have are left out (spec M2-05 AC-10). */
export const RequestCard = ({ lead }: { lead: LeadDetail }) => {
  const { travelStartDate: start, travelEndDate: end } = lead
  return (
    <section aria-labelledby="lead-request-title" className={CARD}>
      <h2 id="lead-request-title" className="font-sans text-base font-semibold">
        Request
      </h2>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Fact term="Request" icon={<Route className="size-4" />}>
          <span className="flex flex-wrap items-center gap-2">
            {LEAD_REQUEST_TYPE_LABELS[lead.requestType]}
            {lead.category && <StatusBadge tone="secondary" label={leadCategoryLabel(lead.category)} />}
          </span>
        </Fact>
        <Fact term="Expected dates" icon={<CalendarDays className="size-4" />}>
          {!start && <span className="text-muted-foreground">Not set</span>}
          {start && <span className="block">{datesOf(start, end)}</span>}
          {lead.departure && <StatusBadge tone="info" label="Fixed departure" />}
        </Fact>
        {lead.days && start && end && (
          <Fact term="Days" icon={<Clock className="size-4" />}>
            {countLabel(lead.days, 'day')}{' '}
            <span className="font-normal text-muted-foreground">
              ({formatCalendarWeekdayShort(start)}-{formatCalendarWeekdayShort(end)})
            </span>
          </Fact>
        )}
        <Fact term="People" icon={<Users className="size-4" />}>
          {personsLabel(lead.adults, lead.children)}
        </Fact>
        {lead.startCity && (
          <Fact term="Starting from" icon={<MapPin className="size-4" />}>
            {lead.startCity}
          </Fact>
        )}
      </dl>
      {lead.items.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
            Hotels and transport
          </h3>
          <ul className="mt-2 grid gap-1.5">
            {lead.items.map((item) => (
              <li key={item.id}>{itemLine(item)}</li>
            ))}
          </ul>
        </div>
      )}
      {lead.message && (
        <div className="mt-4">
          <h3 className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Message</h3>
          <p className="mt-2 whitespace-pre-line">{lead.message}</p>
        </div>
      )}
    </section>
  )
}

/** The linked customer account, or "Not linked yet" (spec M5-06b AC-1). */
const AccountFact = ({ account }: { account: LeadDetail['account'] }) => {
  if (!account) {
    return (
      <Fact term="Customer account">
        <span className="font-normal text-muted-foreground">Not linked yet</span>
      </Fact>
    )
  }
  return (
    <Fact term="Customer account">
      <span className="block">{account.name}</span>
      <span className="block text-sm font-normal break-all text-muted-foreground">{account.email}</span>
    </Fact>
  )
}

/** How to reach the customer (spec M2-05 AC-10): the phone and preferred way, email, city, profession (M9-11) and account. */
export const ContactCard = ({ lead }: { lead: LeadDetail }) => (
  <section aria-labelledby="lead-contact-title" className={CARD}>
    <h2 id="lead-contact-title" className="font-sans text-base font-semibold">
      Contact
    </h2>
    <dl className="mt-4 grid gap-3">
      <Fact term="Phone">
        <span className="block tabular-nums">{displayPhone(lead.phone)}</span>
        <span className="block text-sm font-normal text-muted-foreground">
          {lead.preferredContact === 'whatsapp' ? 'Prefers WhatsApp' : 'Prefers a call'}
        </span>
      </Fact>
      {lead.email && (
        <Fact term="Email">
          <a href={`mailto:${lead.email}`} className="break-all hover:underline">
            {lead.email}
          </a>
        </Fact>
      )}
      {lead.city && <Fact term="Lives in">{lead.city}</Fact>}
      {lead.profession && <Fact term="Profession">{lead.profession}</Fact>}
      <AccountFact account={lead.account} />
    </dl>
  </section>
)
