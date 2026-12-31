'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import type { AdminBookingRequest } from '@/hooks/use-admin-booking-requests'
import { BOOKING_STATUS_BADGES } from '@/lib/account'
import { BOOKING_KIND_NAMES, requestDates } from '@/lib/booking-request'
import { formatDate, formatDateTime, formatTime } from '@/lib/format/formatDate'
import { displayPhone } from '@/lib/leads'
import { peopleLabel } from '@/lib/utils'

type Row = AdminBookingRequest
type RowsProps = ContentRowsArgs<Row> & { onOpen: (number: string) => void }

const Status = ({ row }: { row: Row }) => {
  const badge = BOOKING_STATUS_BADGES[row.status]
  return <StatusBadge tone={badge.tone} label={badge.label} status={row.status} />
}

const contactOf = (row: Row) => (row.customer.phone ? displayPhone(row.customer.phone) : row.customer.email)

const columnsFor = (onOpen: (id: string) => void): DataTableColumn<Row>[] => [
  {
    id: 'received',
    header: 'Received',
    cell: (row) => (
      <span className="flex flex-col">
        <span>{formatDate(row.createdAt)}</span>
        <span className="text-sm text-muted-foreground">{formatTime(row.createdAt)}</span>
      </span>
    ),
  },
  {
    id: 'customer',
    header: 'Customer',
    cell: (row) => (
      <span className="flex flex-col">
        <button
          type="button"
          className="w-fit text-left font-semibold hover:underline hover:underline-offset-4"
          onClick={(event) => {
            event.stopPropagation()
            onOpen(row.number)
          }}
        >
          {row.customer.name}
        </button>
        <span className="text-sm text-muted-foreground tabular-nums">{contactOf(row)}</span>
      </span>
    ),
  },
  {
    id: 'request',
    header: 'Request',
    cell: (row) => (
      <span className="flex flex-col">
        <span className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
          {BOOKING_KIND_NAMES[row.kind]}
        </span>
        <span>{row.item.name}</span>
        <span className="text-sm text-muted-foreground tabular-nums">{row.number}</span>
      </span>
    ),
  },
  { id: 'dates', header: 'Dates', cell: requestDates },
  { id: 'people', header: 'People', align: 'end', cell: (row) => row.people },
  { id: 'status', header: 'Status', cell: (row) => <Status row={row} /> },
]

/** The rows as cards below 1024 px; each card opens its request. */
const Cards = ({ rows, isLoading, isRefreshing, onOpen }: Omit<RowsProps, 'archived'>) => {
  if (isLoading) {
    return (
      <ul aria-label="Booking requests" aria-busy="true" className="divide-y lg:hidden">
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
      aria-label="Booking requests"
      aria-busy={isRefreshing || undefined}
      className="divide-y aria-busy:opacity-60 lg:hidden"
    >
      {rows.map((row) => (
        <li key={row.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <button
            type="button"
            onClick={() => onOpen(row.number)}
            className="grid w-full gap-1.5 px-4 py-4 text-left transition-colors hover:bg-accent motion-reduce:transition-none"
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{row.customer.name}</span>
              <Status row={row} />
            </span>
            <span className="text-sm">{`${BOOKING_KIND_NAMES[row.kind]} · ${row.item.name}`}</span>
            <span className="text-sm text-muted-foreground">{`${requestDates(row)} · ${peopleLabel(row.people)}`}</span>
            <span className="text-sm text-muted-foreground">
              <span>{`Received ${formatDateTime(row.createdAt)}`}</span> ·{' '}
              <span className="tabular-nums">{row.number}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** The requests (spec M5-06 AC-2, mockup `m5-06`): a table from 1024 px, cards below it; a row opens its sheet. */
const BookingRequestRows = ({ rows, isLoading, isRefreshing, onOpen }: RowsProps) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Booking requests"
        columns={columnsFor(onOpen)}
        rows={rows}
        getRowId={(row) => row.id}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRowClick={(row) => onOpen(row.number)}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards rows={rows} isLoading={isLoading} isRefreshing={isRefreshing} onOpen={onOpen} />
  </>
)

export default BookingRequestRows
