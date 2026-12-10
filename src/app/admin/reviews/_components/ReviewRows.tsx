'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import Stars from '@/app/_components/shared/Stars'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import type { AdminReview } from '@/hooks/use-admin-reviews'
import { formatDate, formatDateTime, formatTime } from '@/lib/format/formatDate'
import { REVIEW_STATUS_BADGES } from '@/lib/review'

type RowsProps = ContentRowsArgs<AdminReview> & { onOpen: (id: string) => void }

/** The status badge, and "Featured" beside a featured review (spec M5-08 AC-2). */
const Status = ({ row }: { row: AdminReview }) => {
  const badge = REVIEW_STATUS_BADGES[row.status]
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusBadge tone={badge.tone} label={badge.label} status={row.status} />
      {row.isFeatured && <StatusBadge tone="info" label="Featured" />}
    </span>
  )
}

const subjectOf = (row: AdminReview) => row.trip?.title ?? 'General review'

const columnsFor = (onOpen: (id: string) => void): DataTableColumn<AdminReview>[] => [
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
            onOpen(row.id)
          }}
        >
          {row.customer.name}
        </button>
        <span className="text-sm break-all text-muted-foreground">{row.customer.email}</span>
      </span>
    ),
  },
  { id: 'rating', header: 'Rating', cell: (row) => <Stars rating={row.rating} /> },
  {
    id: 'review',
    header: 'Review',
    cell: (row) => (
      <span className="flex max-w-md flex-col">
        <span className="font-medium">{subjectOf(row)}</span>
        <span className="line-clamp-2 text-sm text-muted-foreground">{row.text}</span>
      </span>
    ),
  },
  { id: 'status', header: 'Status', cell: (row) => <Status row={row} /> },
]

/** The rows as cards below 1024 px; each card opens its review. */
const Cards = ({ rows, isLoading, isRefreshing, onOpen }: Omit<RowsProps, 'archived'>) => {
  if (isLoading) {
    return (
      <ul aria-label="Reviews" aria-busy="true" className="divide-y lg:hidden">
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
    <ul aria-label="Reviews" aria-busy={isRefreshing || undefined} className="divide-y aria-busy:opacity-60 lg:hidden">
      {rows.map((row) => (
        <li key={row.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <button
            type="button"
            onClick={() => onOpen(row.id)}
            className="grid w-full gap-1.5 px-4 py-4 text-left transition-colors hover:bg-accent motion-reduce:transition-none"
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{row.customer.name}</span>
              <Status row={row} />
            </span>
            <Stars rating={row.rating} />
            <span className="text-sm">{subjectOf(row)}</span>
            <span className="line-clamp-2 text-sm text-muted-foreground">{row.text}</span>
            <span className="text-sm text-muted-foreground">{`Received ${formatDateTime(row.createdAt)}`}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** The reviews (spec M5-08 AC-2, mockup `m5-08`): a table from 1024 px, cards below it; a row opens its sheet. */
const ReviewRows = ({ rows, isLoading, isRefreshing, onOpen }: RowsProps) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Reviews"
        columns={columnsFor(onOpen)}
        rows={rows}
        getRowId={(row) => row.id}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRowClick={(row) => onOpen(row.id)}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards rows={rows} isLoading={isLoading} isRefreshing={isRefreshing} onOpen={onOpen} />
  </>
)

export default ReviewRows
