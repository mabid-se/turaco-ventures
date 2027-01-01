'use client'

import Link from 'next/link'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import PersonAvatar from '@/app/_components/shared/PersonAvatar'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import { tripRunPageLink } from '@/lib/auth'
import { type StaffMember, staffNames, staffStack } from '@/lib/trip-run-staff'
import { startedFrom, startedFromNote, TRIP_RUN_STATUS_ITEMS, type TripRun, tripRunDates } from '@/lib/trip-runs'

export const TripRunStatus = ({ run }: { run: Pick<TripRun, 'status'> }) => {
  const status = TRIP_RUN_STATUS_ITEMS[run.status]
  return <StatusBadge tone={status.tone} label={status.label} status={run.status} />
}

const TitleCell = ({ run }: { run: TripRun }) => (
  <span className="flex flex-col items-start">
    <Link href={tripRunPageLink(run)} className="font-semibold hover:underline hover:underline-offset-4">
      {run.title}
    </Link>
    <span className="text-sm text-muted-foreground tabular-nums">{run.number}</span>
  </span>
)

/**
 * The run's staff (spec M6-09 AC-6): up to three pictures and "+N", named for screen readers, or "Nobody". The table
 * overlaps them; a card spaces them so the initials stay readable.
 */
const StaffStack = ({ staff, overlap = false }: { staff: StaffMember[]; overlap?: boolean }) => {
  if (staff.length === 0) return <span className="text-sm text-muted-foreground">Nobody</span>
  const { shown, more } = staffStack(staff)
  return (
    <span className="inline-flex items-center">
      <span
        aria-hidden="true"
        data-overlap={overlap || undefined}
        className="flex gap-1 *:ring-2 *:ring-card data-overlap:gap-0 data-overlap:-space-x-2"
      >
        {shown.map((person) => (
          <PersonAvatar key={person.id} person={person} size="xs" />
        ))}
      </span>
      {more > 0 && (
        <span aria-hidden="true" className="ml-1.5 text-sm font-semibold text-muted-foreground">{`+${more}`}</span>
      )}
      <span className="sr-only">{`Staff: ${staffNames(staff)}`}</span>
    </span>
  )
}

const COLUMNS: DataTableColumn<TripRun>[] = [
  { id: 'title', header: 'Trip run', cell: (run) => <TitleCell run={run} /> },
  { id: 'customer', header: 'Customer or group', cell: (run) => run.customerName },
  { id: 'dates', header: 'Dates', cell: (run) => tripRunDates(run) },
  { id: 'people', header: 'People', align: 'end', cell: (run) => run.peopleCount },
  { id: 'staff', header: 'Staff', cell: (run) => <StaffStack staff={run.staff} overlap /> },
  { id: 'status', header: 'Status', cell: (run) => <TripRunStatus run={run} /> },
  { id: 'from', header: 'Started from', cell: (run) => startedFrom(run) },
]

type CardsProps = Omit<ContentRowsArgs<TripRun>, 'archived'>

/** The runs as cards below 1024 px; each card is one link to its run. */
const Cards = ({ rows, isLoading, isRefreshing }: CardsProps) => {
  if (isLoading) {
    return (
      <ul aria-label="Trip runs" aria-busy="true" className="divide-y lg:hidden">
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
      aria-label="Trip runs"
      aria-busy={isRefreshing || undefined}
      className="divide-y aria-busy:opacity-60 lg:hidden"
    >
      {rows.map((run) => (
        <li key={run.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <Link
            href={tripRunPageLink(run)}
            className="grid gap-1.5 px-4 py-4 transition-colors hover:bg-accent motion-reduce:transition-none"
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{run.title}</span>
              <TripRunStatus run={run} />
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">{run.number}</span>
            <span className="text-sm text-muted-foreground">{`${run.customerName} · ${run.peopleCount} people`}</span>
            <span className="text-sm text-muted-foreground">{`${tripRunDates(run)} · ${startedFromNote(run)}`}</span>
            <span className="flex items-center gap-2 text-sm">
              <span aria-hidden="true" className="text-muted-foreground">
                Staff
              </span>
              <StaffStack staff={run.staff} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The trip runs (spec M6-01 AC-2, mockup `m6-01`): a table from 1024 px, cards below it. A row opens its run. */
const TripRunRows = ({ rows, isLoading, isRefreshing }: ContentRowsArgs<TripRun>) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Trip runs"
        columns={COLUMNS}
        rows={rows}
        getRowId={(run) => run.id}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards rows={rows} isLoading={isLoading} isRefreshing={isRefreshing} />
  </>
)

export default TripRunRows
