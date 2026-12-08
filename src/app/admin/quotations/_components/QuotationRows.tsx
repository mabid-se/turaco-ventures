'use client'

import Link from 'next/link'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import MoneyText from '@/app/_components/shared/MoneyText'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import { quotationPageLink } from '@/lib/auth'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatDate } from '@/lib/format/formatDate'
import { QUOTATION_STATUS_ITEMS, type QuotationRow, TYPE_LABELS } from '@/lib/quotation-builder'

const Status = ({ row }: { row: QuotationRow }) => {
  const status = QUOTATION_STATUS_ITEMS[row.status]
  return <StatusBadge tone={status.tone} label={status.label} status={row.status} />
}

const NumberCell = ({ row }: { row: QuotationRow }) => (
  <Link
    href={quotationPageLink(row.id)}
    className="font-semibold tabular-nums hover:underline hover:underline-offset-4"
  >
    {row.number}
  </Link>
)

const LeadCell = ({ row }: { row: QuotationRow }) => (
  <span className="flex flex-col">
    <span>{row.lead.name}</span>
    <span className="text-sm text-muted-foreground tabular-nums">{row.lead.leadNumber}</span>
  </span>
)

const COLUMNS: DataTableColumn<QuotationRow>[] = [
  { id: 'number', header: 'Number', cell: (row) => <NumberCell row={row} /> },
  { id: 'lead', header: 'Lead', cell: (row) => <LeadCell row={row} /> },
  { id: 'type', header: 'Type', cell: (row) => TYPE_LABELS[row.type] },
  { id: 'status', header: 'Status', cell: (row) => <Status row={row} /> },
  { id: 'total', header: 'Total', align: 'end', cell: (row) => <MoneyText amount={row.total} /> },
  { id: 'validUntil', header: 'Valid until', cell: (row) => formatCalendarDate(row.validUntil) },
  { id: 'created', header: 'Created', cell: (row) => formatDate(row.createdAt) },
]

type CardsProps = Omit<ContentRowsArgs<QuotationRow>, 'archived'>

/** The rows as cards below 1024 px; each card is one link to its quotation. */
const Cards = ({ rows, isLoading, isRefreshing }: CardsProps) => {
  if (isLoading) {
    return (
      <ul aria-label="Quotations" aria-busy="true" className="divide-y lg:hidden">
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
      aria-label="Quotations"
      aria-busy={isRefreshing || undefined}
      className="divide-y aria-busy:opacity-60 lg:hidden"
    >
      {rows.map((row) => (
        <li key={row.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <Link
            href={quotationPageLink(row.id)}
            className="grid gap-1.5 px-4 py-4 transition-colors hover:bg-accent motion-reduce:transition-none"
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold tabular-nums">{row.number}</span>
              <MoneyText amount={row.total} className="font-semibold" />
            </span>
            <span className="text-sm text-muted-foreground">
              {`${row.lead.name} · ${row.lead.leadNumber} · ${TYPE_LABELS[row.type]}`}
            </span>
            <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Status row={row} />
              {`Valid until ${formatCalendarDate(row.validUntil)}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The quotations (spec M4-11 AC-1, mockup `m4-04`): a table from 1024 px, cards below it. A row opens its page. */
const QuotationRows = ({ rows, isLoading, isRefreshing }: ContentRowsArgs<QuotationRow>) => (
  <>
    <div className="hidden lg:block">
      <DataTable
        caption="Quotations"
        columns={COLUMNS}
        rows={rows}
        getRowId={(row) => row.id}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        empty={{ title: '', description: '' }}
      />
    </div>
    <Cards rows={rows} isLoading={isLoading} isRefreshing={isRefreshing} />
  </>
)

export default QuotationRows
