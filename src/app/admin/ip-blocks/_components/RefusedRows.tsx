'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { formatDate, formatDateTime, formatTime } from '@/lib/format/formatDate'
import { REFUSAL_REASONS, type RefusedRequest } from '@/lib/ip-blocks'
import { visitPlace } from '@/lib/visits'

type RefusedRowsProps = {
  rows: RefusedRequest[]
  isLoading: boolean
  isRefreshing: boolean
  onBlock: (ip: string) => void
}

const requestOf = (refusal: RefusedRequest) => `${refusal.method} ${refusal.path}`

/** "Block this IP" when the API knew the address (AC-5). */
const BlockButton = ({ refusal, onBlock }: { refusal: RefusedRequest; onBlock: RefusedRowsProps['onBlock'] }) => {
  const { ip } = refusal
  if (!ip) return null
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => onBlock(ip)}>
      Block this IP
    </Button>
  )
}

const columnsFor = (onBlock: RefusedRowsProps['onBlock']): DataTableColumn<RefusedRequest>[] => [
  {
    id: 'time',
    header: 'Time',
    cell: (refusal) => (
      <span className="flex flex-col">
        <span>{formatDate(refusal.createdAt)}</span>
        <span className="text-sm text-muted-foreground">{formatTime(refusal.createdAt)}</span>
      </span>
    ),
  },
  { id: 'ip', header: 'IP', cell: (refusal) => <span className="tabular-nums">{refusal.ip ?? 'Unknown'}</span> },
  { id: 'location', header: 'Location', cell: (refusal) => visitPlace(refusal.location) },
  { id: 'request', header: 'Request', cell: (refusal) => <span className="break-all">{requestOf(refusal)}</span> },
  { id: 'reason', header: 'Reason', cell: (refusal) => REFUSAL_REASONS[refusal.reason] },
  {
    id: 'actions',
    header: 'Actions',
    hideHeader: true,
    cell: (refusal) => <BlockButton refusal={refusal} onBlock={onBlock} />,
  },
]

/** The refused requests as cards below 1024 px. */
const Cards = ({ rows, isLoading, isRefreshing, onBlock }: RefusedRowsProps) => {
  if (isLoading) {
    return (
      <ul aria-label="Refused requests" aria-busy="true" className="divide-y lg:hidden">
        {[1, 2, 3, 4].map((card) => (
          <li key={card} className="grid gap-2 px-4 py-4">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul
      aria-label="Refused requests"
      aria-busy={isRefreshing || undefined}
      className="divide-y aria-busy:opacity-60 lg:hidden"
    >
      {rows.map((refusal) => (
        <li
          key={refusal.id}
          className="grid gap-1.5 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <span className="font-semibold">{REFUSAL_REASONS[refusal.reason]}</span>
          <span className="text-sm text-muted-foreground">{formatDateTime(refusal.createdAt)}</span>
          <span className="text-sm">{`${visitPlace(refusal.location)} · ${refusal.ip ?? 'Unknown IP'}`}</span>
          <span className="text-sm break-all">{requestOf(refusal)}</span>
          <span>
            <BlockButton refusal={refusal} onBlock={onBlock} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The refused requests (spec M7-09 AC-4): a table from 1024 px, cards below it. Rows fade in (DESIGN.md Motion). */
const RefusedRows = (props: RefusedRowsProps) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Refused requests"
        columns={columnsFor(props.onBlock)}
        rows={props.rows}
        getRowId={(refusal) => refusal.id}
        isLoading={props.isLoading}
        isRefreshing={props.isRefreshing}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards {...props} />
  </>
)

export default RefusedRows
