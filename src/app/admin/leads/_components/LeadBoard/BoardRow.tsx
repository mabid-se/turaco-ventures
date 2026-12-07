'use client'

import { countCalendarDays, formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { leadPageLink } from '@/lib/auth'
import { LEAD_REQUEST_TYPE_LABELS, leadPlace, type LeadListItem, type LeadStatus } from '@/lib/leads'
import { initialsOf } from '@/lib/utils'
import { useDraggable } from '@dnd-kit/core'
import { ArrowRight, BedDouble, Bus, MessageSquare, Route, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentType, SVGProps } from 'react'

import { QuickQuoteTag } from '../LeadCells'
import MoveMenu from './MoveMenu'

/** From this width the board shows the preview; below it a row opens the lead page (spec M4-01 AC-7). */
const PREVIEW_WIDTH = '(min-width: 80rem)'

const REQUEST_ICONS: Record<LeadListItem['requestType'], ComponentType<SVGProps<SVGSVGElement>>> = {
  trip: Route,
  hotel: BedDouble,
  transport: Bus,
  general: MessageSquare,
}

type BoardRowProps = {
  lead: LeadListItem
  canAssign: boolean
  isChosen: boolean
  isBusy: boolean
  onPreview: (id: string) => void
  onMove: (lead: LeadListItem, status: LeadStatus) => void
}

/** One lead in the middle list (spec M4-01 AC-4, AC-7, AC-11): drag it onto a status, or use its "..." menu. */
const BoardRow = ({ lead, canAssign, isChosen, isBusy, onPreview, onMove }: BoardRowProps) => {
  const router = useRouter()
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: lead.id, data: { lead }, disabled: isBusy })
  const Icon = REQUEST_ICONS[lead.requestType]
  const nameId = `board-lead-${lead.id}`
  const open = () => {
    if (window.matchMedia(PREVIEW_WIDTH).matches) onPreview(lead.id)
    else router.push(leadPageLink(lead.id))
  }

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      aria-busy={isBusy || undefined}
      data-draggable={!isBusy}
      data-dragging={isDragging || undefined}
      className="group/row flex cursor-grab items-center transition-opacity aria-busy:cursor-progress aria-busy:opacity-60 data-dragging:opacity-40 motion-reduce:transition-none"
    >
      <button
        type="button"
        aria-pressed={isChosen}
        aria-labelledby={nameId}
        onClick={open}
        className="flex w-full min-w-0 cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-secondary/60 motion-reduce:transition-none"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-4" aria-hidden="true" />
          <span className="sr-only">{LEAD_REQUEST_TYPE_LABELS[lead.requestType]}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span id={nameId} className="truncate text-sm font-semibold">
              {lead.name}
            </span>
            <QuickQuoteTag lead={lead} />
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            <span className="font-semibold text-info tabular-nums">{lead.leadNumber}</span> · {leadPlace(lead)}
          </span>
        </span>
        <span className="hidden w-44 shrink-0 text-xs text-muted-foreground 2xl:block">
          <span className="block">{travelLine(lead)}</span>
          <span className="block">{peopleLine(lead)}</span>
        </span>
        {canAssign && <Assignee lead={lead} />}
      </button>
      <div className="shrink-0 pr-1">
        <MoveMenu lead={lead} isBusy={isBusy} onMove={(status) => onMove(lead, status)} />
      </div>
      <Link
        href={leadPageLink(lead.id)}
        draggable={false}
        className="grid min-h-11 w-11 shrink-0 place-items-center text-muted-foreground hover:text-foreground xl:hidden"
      >
        <ArrowRight className="size-4" aria-hidden="true" />
        <span className="sr-only">Open {lead.name}</span>
      </Link>
    </li>
  )
}

/** "December 4th, 2026 · 5 days", the start date alone, or "Dates not set". */
function travelLine({ travelStartDate: start, travelEndDate: end }: LeadListItem) {
  if (!start) return 'Dates not set'
  const days = end && countCalendarDays(start, end)
  if (!days) return formatCalendarDate(start)
  return `${formatCalendarDate(start)} · ${days} ${days === 1 ? 'day' : 'days'}`
}

const peopleLine = ({ adults, children }: LeadListItem) => {
  const people = adults + children
  return `${people} ${people === 1 ? 'person' : 'people'}`
}

const Assignee = ({ lead }: { lead: LeadListItem }) => {
  if (!lead.assignedTo) {
    return (
      <span
        title="Unassigned"
        className="grid size-6 shrink-0 place-items-center rounded-full border border-dashed border-muted-foreground text-muted-foreground"
      >
        <User className="size-3.5" aria-hidden="true" />
        <span className="sr-only">Unassigned</span>
      </span>
    )
  }
  return (
    <span
      title={lead.assignedTo.name}
      className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
    >
      <span aria-hidden="true">{initialsOf(lead.assignedTo.name)}</span>
      <span className="sr-only">{lead.assignedTo.name}</span>
    </span>
  )
}

export default BoardRow
