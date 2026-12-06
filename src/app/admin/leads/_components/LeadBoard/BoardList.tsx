'use client'

import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { BoardColumn } from '@/hooks/use-lead-board'
import { LEAD_STATUS_ITEMS, type LeadListItem, type LeadStatus } from '@/lib/leads'
import { AlertCircle, ChevronDown, RefreshCw } from 'lucide-react'

import BoardRow from './BoardRow'
import StatusDot from './StatusDot'

type BoardListProps = {
  column: BoardColumn
  canAssign: boolean
  previewId: string | undefined
  isMoving: (id: string) => boolean
  onPreview: (id: string) => void
  onMove: (lead: LeadListItem, status: LeadStatus) => void
  onShowMore: () => void
  onRetry: () => void
}

/** The chosen status's leads (spec M4-01 AC-4, AC-6, AC-10): its name and total, the rows, then "Show 20 more". */
const BoardList = ({ column, onShowMore, onRetry, ...rows }: BoardListProps) => {
  const label = LEAD_STATUS_ITEMS[column.status].label
  return (
    <section aria-labelledby="board-list-title" className="min-w-0 flex-1 overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <StatusDot status={column.status} />
        <h2 id="board-list-title" className="font-sans text-base font-semibold">
          {label}
        </h2>
        {column.state === 'ready' && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
            <span className="sr-only">total</span> {column.total}
          </span>
        )}
      </div>
      <Rows column={column} label={label} onRetry={onRetry} {...rows} />
      {column.state === 'ready' && column.hasMore && (
        <div className="p-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={column.isLoadingMore}
            aria-busy={column.isLoadingMore || undefined}
            onClick={onShowMore}
            className="w-full justify-start text-muted-foreground"
          >
            <ChevronDown aria-hidden="true" />
            Show 20 more
          </Button>
        </div>
      )}
    </section>
  )
}

type RowsProps = Omit<BoardListProps, 'onShowMore'> & { label: string }

const Rows = ({ column, label, onRetry, previewId, isMoving, ...row }: RowsProps) => {
  if (column.state === 'loading') {
    return (
      <ul aria-label="Loading leads" aria-busy="true" className="grid gap-2 p-4">
        {[1, 2, 3].map((item) => (
          <li key={item}>
            <Skeleton className="h-12 rounded-lg" />
          </li>
        ))}
      </ul>
    )
  }
  if (column.state === 'error') {
    return (
      <div role="alert" className="m-4 rounded-xl border bg-card p-3 text-sm">
        <p className="flex items-center gap-2 font-semibold text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          We could not load these leads
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="mt-3 active:scale-95">
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    )
  }
  if (column.leads.length === 0) {
    return (
      <p className="m-4 flex min-h-20 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        No leads
      </p>
    )
  }
  return (
    <ul aria-label={`${label} leads`} className="divide-y">
      {column.leads.map((lead) => (
        <BoardRow key={lead.id} lead={lead} isChosen={lead.id === previewId} isBusy={isMoving(lead.id)} {...row} />
      ))}
    </ul>
  )
}

export default BoardList
