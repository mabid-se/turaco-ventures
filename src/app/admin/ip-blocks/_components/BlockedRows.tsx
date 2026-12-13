'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import StatusBadge, { type StatusTone } from '@/app/_components/shared/StatusBadge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { formatDateTime } from '@/lib/format/formatDate'
import type { IpBlock } from '@/lib/ip-blocks'

const STATUS: Record<IpBlock['status'], { tone: StatusTone; label: string }> = {
  active: { tone: 'warning', label: 'Active' },
  ended: { tone: 'secondary', label: 'Ended' },
}
const KIND: Record<IpBlock['kind'], string> = { automatic: 'Automatic', manual: 'Manual' }

const endsOf = (block: IpBlock) => (block.endsAt ? formatDateTime(block.endsAt) : 'Until unblocked')
const byOf = (block: IpBlock) => block.createdBy?.name ?? 'Automatic'
/** "Ended December 12th, 2026, 3:30 PM by Ayesha Khan", once an admin unblocked it (AC-3). */
const endedLine = (block: IpBlock) => {
  if (!block.endedAt) return null
  const by = block.endedBy ? ` by ${block.endedBy.name}` : ''
  return `Ended ${formatDateTime(block.endedAt)}${by}`
}

const Status = ({ block }: { block: IpBlock }) => {
  const ended = endedLine(block)
  return (
    <span className="flex flex-col items-start gap-1">
      <StatusBadge {...STATUS[block.status]} status={block.status} />
      {ended && <span className="text-sm text-muted-foreground">{ended}</span>}
    </span>
  )
}

type BlockedRowsProps = {
  rows: IpBlock[]
  isLoading: boolean
  isRefreshing: boolean
  onUnblock: (block: IpBlock) => void
}

/** "Unblock" on an active block only (AC-7). */
const UnblockButton = ({ block, onUnblock }: { block: IpBlock; onUnblock: BlockedRowsProps['onUnblock'] }) => {
  if (block.status !== 'active') return null
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => onUnblock(block)}>
      Unblock
    </Button>
  )
}

const columnsFor = (onUnblock: BlockedRowsProps['onUnblock']): DataTableColumn<IpBlock>[] => [
  { id: 'ip', header: 'IP', cell: (block) => <span className="font-semibold tabular-nums">{block.ip}</span> },
  { id: 'status', header: 'Status', cell: (block) => <Status block={block} /> },
  { id: 'kind', header: 'Kind', cell: (block) => KIND[block.kind] },
  { id: 'reason', header: 'Reason', cell: (block) => block.reason },
  { id: 'started', header: 'Started', cell: (block) => formatDateTime(block.startsAt) },
  { id: 'ends', header: 'Ends', cell: endsOf },
  { id: 'by', header: 'By', cell: byOf },
  { id: 'stopped', header: 'Stopped', align: 'end', cell: (block) => block.stoppedCount },
  {
    id: 'actions',
    header: 'Actions',
    hideHeader: true,
    cell: (block) => <UnblockButton block={block} onUnblock={onUnblock} />,
  },
]

/** The blocks as cards below 1024 px. */
const Cards = ({ rows, isLoading, isRefreshing, onUnblock }: BlockedRowsProps) => {
  if (isLoading) {
    return (
      <ul aria-label="Blocked addresses" aria-busy="true" className="divide-y lg:hidden">
        {[1, 2, 3].map((card) => (
          <li key={card} className="grid gap-2 px-4 py-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul
      aria-label="Blocked addresses"
      aria-busy={isRefreshing || undefined}
      className="divide-y aria-busy:opacity-60 lg:hidden"
    >
      {rows.map((block) => (
        <li
          key={block.id}
          className="grid gap-1.5 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-semibold tabular-nums">{block.ip}</span>
            <StatusBadge {...STATUS[block.status]} status={block.status} />
          </span>
          <span className="text-sm">{block.reason}</span>
          <span className="text-sm text-muted-foreground">
            {`${formatDateTime(block.startsAt)} to ${endsOf(block)}`}
          </span>
          <span className="text-sm text-muted-foreground">
            {`${KIND[block.kind]} · By ${byOf(block)} · Stopped ${block.stoppedCount}`}
          </span>
          {endedLine(block) && <span className="text-sm text-muted-foreground">{endedLine(block)}</span>}
          <span>
            <UnblockButton block={block} onUnblock={onUnblock} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The blocks (spec M7-09 AC-3): a table from 1024 px, cards below it. Rows fade in (DESIGN.md Motion). */
const BlockedRows = (props: BlockedRowsProps) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Blocked addresses"
        columns={columnsFor(props.onUnblock)}
        rows={props.rows}
        getRowId={(block) => block.id}
        isLoading={props.isLoading}
        isRefreshing={props.isRefreshing}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards {...props} />
  </>
)

export default BlockedRows
