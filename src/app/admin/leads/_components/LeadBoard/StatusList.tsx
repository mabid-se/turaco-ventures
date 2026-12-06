'use client'

import type { BoardColumn } from '@/hooks/use-lead-board'
import { FINISHED_LEAD_STATUSES, LEAD_STATUS_ITEMS, type LeadStatus, OPEN_LEAD_STATUSES } from '@/lib/leads'
import { cn } from '@/lib/utils'
import { useDroppable } from '@dnd-kit/core'

import StatusDot, { BAR } from './StatusDot'

type StatusListProps = {
  columns: BoardColumn[]
  /** Every status's total together, for the share bars (spec M4-01 AC-3). */
  total: number
  chosen: LeadStatus
  onChoose: (status: LeadStatus) => void
}

const GROUPS = [
  { label: 'Open', statuses: OPEN_LEAD_STATUSES },
  { label: 'Finished', statuses: FINISHED_LEAD_STATUSES },
]

/** The statuses in the filter, under Open and Finished, each with its total and share; a drop target (AC-2, AC-11). */
const StatusList = ({ columns, total, chosen, onChoose }: StatusListProps) => (
  <nav aria-label="Lead statuses" className="w-60 shrink-0 rounded-2xl border bg-card p-2">
    {GROUPS.map((group) => {
      const shown = columns.filter((column) => group.statuses.includes(column.status))
      if (shown.length === 0) return null
      return (
        <div key={group.label}>
          <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
            {group.label}
          </p>
          <ul className="grid gap-0.5">
            {shown.map((column) => (
              <li key={column.status}>
                <StatusButton column={column} total={total} isChosen={column.status === chosen} onChoose={onChoose} />
              </li>
            ))}
          </ul>
        </div>
      )
    })}
  </nav>
)

type StatusButtonProps = {
  column: BoardColumn
  total: number
  isChosen: boolean
  onChoose: StatusListProps['onChoose']
}

const StatusButton = ({ column, total, isChosen, onChoose }: StatusButtonProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: column.status })
  const isReady = column.state === 'ready'
  return (
    <button
      ref={setNodeRef}
      type="button"
      aria-pressed={isChosen}
      data-over={isOver || undefined}
      onClick={() => onChoose(column.status)}
      className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted aria-pressed:bg-secondary aria-pressed:text-secondary-foreground data-over:bg-primary/5 data-over:ring-2 data-over:ring-primary/60 motion-reduce:transition-none"
    >
      <span className="flex w-full items-center gap-2 text-sm">
        <StatusDot status={column.status} />
        <span className="flex-1 font-semibold">{LEAD_STATUS_ITEMS[column.status].label}</span>{' '}
        {isReady && (
          <span className="text-muted-foreground tabular-nums">
            <span className="sr-only">total</span> {column.total}
          </span>
        )}
      </span>
      <progress
        aria-hidden="true"
        max={Math.max(total, 1)}
        value={column.total}
        className={cn('h-1 w-full overflow-hidden rounded-full', BAR[column.status])}
      />
    </button>
  )
}

export default StatusList
