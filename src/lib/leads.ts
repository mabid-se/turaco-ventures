import type { z } from 'zod'

import type { StatusTone } from '@/app/_components/shared/StatusBadge'
import type { StaffRole } from '@/lib/auth'
import { CUSTOM_TRIP_ITEM, TRIP_CATEGORY_ITEMS, type TripCategory } from '@/lib/constants'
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

/** Still being worked on, "No response" included (API M2-13 Q2 A); the inbox opens on these (spec M2-05 AC-3). */
export const OPEN_LEAD_STATUSES: readonly LeadStatus[] = ['new', 'in_discussion', 'quoted', 'postponed', 'no_response']
export const FINISHED_LEAD_STATUSES: readonly LeadStatus[] = ['confirmed', 'not_interested', 'cancelled', 'invalid']

export type LeadSource = LeadListItem['source']

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website: 'Website',
  whatsapp: 'WhatsApp',
  call: 'Call',
  walk_in: 'Walk-in',
  facebook: 'Facebook',
  instagram: 'Instagram',
}

/**
 * A website quick quote (spec M4-07 AC-10, M4-09 owner's choice A): a website lead asking for a trip, hotel or
 * transport. A contact-form message (`general`) and staff-added leads are not.
 */
export const isQuickQuote = (lead: Pick<LeadListItem, 'source' | 'requestType'>) =>
  lead.source === 'website' && lead.requestType !== 'general'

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
  operations: { line: 'Here are the trip runs coming up.', leads: null },
  accounts: { line: 'Here are the trip runs coming up.', leads: null },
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

/** The place a lead asked about, as the inbox's first request line (spec M2-05 UI states). */
export function leadPlace(lead: RequestedLead): string {
  const place = lead.trip?.title ?? lead.destination?.name ?? lead.destinationText
  if (place) return place
  return lead.requestType === 'general' ? 'Contact form message' : 'Place not given'
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

/** "2 adults, 1 child"; no children part when there are none. A quotation joins them with " + " (spec M9-10). */
export const personsLabel = (adults: number, children: number, separator = ', ') =>
  [plural(adults, 'adult', 'adults'), children > 0 && plural(children, 'child', 'children')]
    .filter(Boolean)
    .join(separator)

/** The inbox's second request line: "Trip · 2 adults, 1 child" (spec M2-05 UI states). */
export const leadPartyLine = (lead: Pick<LeadListItem, 'requestType' | 'adults' | 'children'>) =>
  `${LEAD_REQUEST_TYPE_LABELS[lead.requestType]} · ${personsLabel(lead.adults, lead.children)}`

/** The trip category badge on the detail, with the landing's names (spec M2-05 UI states). */
export function leadCategoryLabel(category: TripCategory): string {
  return [...TRIP_CATEGORY_ITEMS, CUSTOM_TRIP_ITEM].find((item) => item.value === category)?.name ?? category
}

/** "+92 300 1234567" for a Pakistani mobile number; any other number as the API gives it. */
export function displayPhone(phone: string): string {
  const match = /^\+92(\d{3})(\d{7})$/.exec(phone)
  return match ? `+92 ${match[1]} ${match[2]}` : phone
}

/** The number as a WhatsApp chat link (spec M2-05 AC-10), opened with a message when one is given (spec M4-05 AC-6). */
export const whatsappLinkOf = (phone: string, text?: string) =>
  `https://wa.me/${phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
