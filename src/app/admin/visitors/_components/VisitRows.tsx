'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { formatDate, formatDateTime, formatTime } from '@/lib/format/formatDate'
import { cameFrom, type Visit, visitPlace } from '@/lib/visits'

type VisitRowsProps = { rows: Visit[]; isLoading: boolean; isRefreshing: boolean }

/** "Guest", or the signed-in visitor's name and email, with "Bot" for a crawler (spec M7-08 AC-2, AC-3). */
const Visitor = ({ visit }: { visit: Visit }) => (
  <span className="flex flex-col">
    <span className="flex flex-wrap items-center gap-1.5 font-semibold">
      {visit.user?.name ?? 'Guest'}
      {visit.isBot && <StatusBadge tone="secondary" label="Bot" />}
    </span>
    {visit.user && <span className="text-sm break-all text-muted-foreground">{visit.user.email}</span>}
  </span>
)

/** The campaign or site, with the ad's source and medium under it ("facebook · paid"). */
const CameFrom = ({ visit }: { visit: Visit }) => {
  const tags = [visit.utmSource, visit.utmMedium].filter(Boolean).join(' · ')
  return (
    <span className="flex flex-col">
      <span>{cameFrom(visit)}</span>
      {tags && <span className="text-sm text-muted-foreground">{tags}</span>}
    </span>
  )
}

const COLUMNS: DataTableColumn<Visit>[] = [
  {
    id: 'started',
    header: 'Started',
    cell: (visit) => (
      <span className="flex flex-col">
        <span>{formatDate(visit.startedAt)}</span>
        <span className="text-sm text-muted-foreground">{formatTime(visit.startedAt)}</span>
      </span>
    ),
  },
  { id: 'visitor', header: 'Visitor', cell: (visit) => <Visitor visit={visit} /> },
  { id: 'location', header: 'Location', cell: (visit) => visitPlace(visit.location) },
  { id: 'ip', header: 'IP', cell: (visit) => <span className="tabular-nums">{visit.ip ?? 'Unknown'}</span> },
  { id: 'path', header: 'First page', cell: (visit) => <span className="break-all">{visit.path}</span> },
  { id: 'from', header: 'Came from', cell: (visit) => <CameFrom visit={visit} /> },
]

/** The visits as cards below 1024 px. */
const Cards = ({ rows, isLoading, isRefreshing }: VisitRowsProps) => {
  if (isLoading) {
    return (
      <ul aria-label="Visits" aria-busy="true" className="divide-y lg:hidden">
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
    <ul aria-label="Visits" aria-busy={isRefreshing || undefined} className="divide-y aria-busy:opacity-60 lg:hidden">
      {rows.map((visit) => (
        <li
          key={visit.id}
          className="grid gap-1.5 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <Visitor visit={visit} />
          <span className="text-sm text-muted-foreground">{formatDateTime(visit.startedAt)}</span>
          <span className="text-sm">{`${visitPlace(visit.location)} · ${visit.ip ?? 'Unknown IP'}`}</span>
          <span className="text-sm break-all">{visit.path}</span>
          <span className="text-sm text-muted-foreground">
            <CameFrom visit={visit} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The visits (spec M7-08 AC-2): a table from 1024 px, cards below it. Rows fade in (DESIGN.md Motion). */
const VisitRows = (props: VisitRowsProps) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Visits"
        columns={COLUMNS}
        rows={props.rows}
        getRowId={(visit) => visit.id}
        isLoading={props.isLoading}
        isRefreshing={props.isRefreshing}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards {...props} />
  </>
)

export default VisitRows
