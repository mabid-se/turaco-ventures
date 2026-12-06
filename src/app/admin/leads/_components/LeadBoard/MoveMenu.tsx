'use client'

import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { LEAD_STATUS_ITEMS, type LeadListItem, type LeadStatus } from '@/lib/leads'
import { Ellipsis } from 'lucide-react'

import StatusDot from './StatusDot'

export const STATUSES = Object.keys(LEAD_STATUS_ITEMS) as LeadStatus[]

type MoveProps = { lead: LeadListItem; isBusy: boolean; onMove: (status: LeadStatus) => void }

/** The row's "..." menu: "Move to" the other eight statuses, the keyboard way to move a lead (spec M4-01 AC-8). */
const MoveMenu = ({ lead, isBusy, onMove }: MoveProps) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={isBusy}
        aria-label={`Move ${lead.name} to another status`}
        className="text-muted-foreground opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100"
      >
        <Ellipsis aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
      <DropdownMenuLabel className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
        Move to
      </DropdownMenuLabel>
      {STATUSES.filter((status) => status !== lead.status).map((status) => (
        <DropdownMenuItem key={status} className="min-h-11 rounded-lg" onSelect={() => onMove(status)}>
          <StatusDot status={status} className="size-2" />
          {LEAD_STATUS_ITEMS[status].label}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
)

/** The preview's "Move to" buttons for the chosen lead (spec M4-01 AC-8). */
export const MoveButtons = ({ lead, isBusy, onMove }: MoveProps) => (
  <div className="mt-3 grid grid-cols-2 gap-2">
    {STATUSES.filter((status) => status !== lead.status).map((status) => (
      <button
        key={status}
        type="button"
        disabled={isBusy}
        onClick={() => onMove(status)}
        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-left text-sm transition-colors hover:bg-accent active:scale-98 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
      >
        <StatusDot status={status} className="size-2" />
        {LEAD_STATUS_ITEMS[status].label}
      </button>
    ))}
  </div>
)

export default MoveMenu
