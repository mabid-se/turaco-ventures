import type { z } from 'zod'

import type { StatusTone } from '@/app/_components/shared/StatusBadge'
import type { StaffRole } from '@/lib/auth'
import type { schemas } from '@/types/schemas'

// Lead texts and lookups shared by the dashboard (spec M2-04) and, from M2-05, the leads pages.
export type LeadListItem = z.infer<typeof schemas.LeadListItemDto>
export type LeadStatus = LeadListItem['status']

/** The nine lead statuses (API M2-04) with their badge tones (spec M2-04 Q4 A; mockup round 3 may change them here). */
export const LEAD_STATUS_ITEMS: Record<LeadStatus, { label: string; tone: StatusTone }> = {
  new: { label: 'New', tone: 'info' },
  in_discussion: { label: 'In discussion', tone: 'warning' },
  quoted: { label: 'Quoted', tone: 'secondary' },
  postponed: { label: 'Postponed', tone: 'outline' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  no_response: { label: 'No response', tone: 'outline' },
  not_interested: { label: 'Not interested', tone: 'outline' },
  cancelled: { label: 'Cancelled', tone: 'destructive' },
  invalid: { label: 'Invalid', tone: 'destructive' },
}

/** What a lead asked for; a contact form message is `general` (spec M2-04 Q3 A). */
export const LEAD_REQUEST_TYPE_LABELS: Record<LeadListItem['requestType'], string> = {
  trip: 'Trip',
  hotel: 'Hotel',
  transport: 'Transport',
  general: 'Message',
}

export type DashboardLeadCopy = { countTitle: string; listTitle: string; showAssignee: boolean }

/** The dashboard texts per staff role (spec M2-04 UI states); `leads` is null for roles without lead access (AC-8). */
export const DASHBOARD_COPY: Record<StaffRole, { line: string; leads: DashboardLeadCopy | null }> = {
  super_admin: {
    line: 'Here is what came in from the website.',
    leads: { countTitle: 'New leads', listTitle: 'Newest leads', showAssignee: true },
  },
  admin: {
    line: 'Here is what came in from the website.',
    leads: { countTitle: 'New leads', listTitle: 'Newest leads', showAssignee: true },
  },
  sales: {
    line: 'Here are the leads assigned to you.',
    leads: { countTitle: 'Your new leads', listTitle: 'Your newest leads', showAssignee: false },
  },
  operations: { line: 'Quotations and trip runs show here once they are part of the system.', leads: null },
  accounts: { line: 'Quotations and trip runs show here once they are part of the system.', leads: null },
}

type RequestedLead = Pick<LeadListItem, 'requestType' | 'trip' | 'destination' | 'destinationText'>

/**
 * What a lead asked for, in one line (spec M2-04 AC-3, Q3 A): the type, then the trip title, else the destination,
 * else the typed destination ("Trip · Naran, Kaghan & Babusar Top Tour"); the type alone when there is no place.
 */
export function leadRequestLine(lead: RequestedLead): string {
  const place = lead.trip?.title ?? lead.destination?.name ?? lead.destinationText
  return [LEAD_REQUEST_TYPE_LABELS[lead.requestType], place].filter(Boolean).join(' · ')
}
