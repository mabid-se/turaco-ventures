'use client'

import DataTablePagination from '@/app/_components/shared/DataTable/DataTablePagination'
import SortableHeader, {
  ARIA_SORT,
  nextSort,
  type SortState,
  sortStateOf,
} from '@/app/_components/shared/DataTable/SortableHeader'
import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/app/_components/ui/table'
import { type ColumnDef, type RowData, tableFeatures, useTable } from '@tanstack/react-table'
import { type ReactNode, useMemo } from 'react'

/** One column of a DataTable (spec M0-05). Features describe columns with this shape, not with TanStack types. */
export type DataTableColumn<Row> = {
  id: string
  header: string
  cell: (row: Row) => ReactNode
  /** Money and counts: right-aligned with tabular figures; badges may be centred (spec M2-05 "Status centred"). */
  align?: 'end' | 'center'
  /** The API can sort by this column. */
  sortable?: boolean
  /** The header is read by screen readers only, for example "Actions" over the row menus (spec M2-06). */
  hideHeader?: boolean
}

/** Single-column sort, as the API takes it (for example `?sort=rooms&order=desc`). */
export type DataTableSort = { id: string; desc: boolean }

/** Server pagination: the current page (1-based) and how many pages the API reports. */
export type DataTablePage = { page: number; pageCount: number }

export type DataTableEmpty = { title: string; description: string; action?: ReactNode; icon?: ReactNode }

// No sorting or pagination features: the API sorts and pages, the table only lays out the rows it gets.
const features = tableFeatures({})

type DataTableProps<Row> = {
  /** Accessible name of the table, read by screen readers (visually hidden). */
  caption: string
  columns: readonly DataTableColumn<Row>[]
  rows: readonly Row[]
  getRowId: (row: Row) => string
  isLoading?: boolean
  /** The rows stay, marked busy, while the next page or sort loads (spec M2-05 AC-6). */
  isRefreshing?: boolean
  /** Opens a row on click; the row also needs a link inside it for the keyboard (spec M2-05 AC-8). */
  onRowClick?: (row: Row) => void
  hasError?: boolean
  errorMessage?: string
  onRetry?: () => void
  empty: DataTableEmpty
  sorting?: DataTableSort | null
  onSortingChange?: (sorting: DataTableSort | null) => void
  pagination?: DataTablePage
  onPageChange?: (page: number) => void
}

/**
 * Server-driven list table (spec M0-05 AC-5 to AC-7) on TanStack Table v9. Sorting and paging are controlled
 * props; the table never reorders or slices the rows it gets.
 */
const DataTable = <Row extends RowData>(props: DataTableProps<Row>) => {
  const { caption, columns, rows, isLoading, isRefreshing, hasError, empty, sorting = null, onSortingChange } = props
  const { onRowClick } = props

  const columnDefs = useMemo<ColumnDef<typeof features, Row>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        header: column.header,
        cell: ({ row }) => column.cell(row.original),
      })),
    [columns],
  )
  const table = useTable({
    features,
    columns: columnDefs,
    data: rows,
    getRowId: (row) => props.getRowId(row),
  })

  if (!isLoading && hasError) {
    return <ErrorState message={props.errorMessage ?? 'We could not load this list.'} onRetry={props.onRetry} />
  }
  if (!isLoading && rows.length === 0) return <EmptyState {...empty} />

  const byId = new Map(columns.map((column) => [column.id, column]))

  return (
    <div>
      <Table aria-busy={isLoading || isRefreshing || undefined}>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const column = byId.get(header.column.id)
                const canSort = Boolean(column?.sortable && onSortingChange)
                const sort = sortStateOf(sorting, header.column.id)
                return (
                  <TableHead
                    key={header.id}
                    data-align={column?.align}
                    aria-sort={canSort ? ARIA_SORT[sort] : undefined}
                  >
                    <HeaderLabel
                      label={column?.header ?? ''}
                      hidden={column?.hideHeader ?? false}
                      canSort={canSort}
                      sort={sort}
                      onToggle={() => onSortingChange?.(nextSort(sorting, header.column.id))}
                    />
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        {isLoading ? (
          <SkeletonRows columnCount={columns.length} rowCount={5} />
        ) : (
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-clickable={Boolean(onRowClick) || undefined}
                onClick={onRowClick && (() => onRowClick(row.original))}
                className="data-[clickable=true]:cursor-pointer"
              >
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} data-align={byId.get(cell.column.id)?.align}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        )}
      </Table>
      {props.pagination && props.onPageChange && (
        <DataTablePagination {...props.pagination} onPageChange={props.onPageChange} />
      )}
    </div>
  )
}

type HeaderLabelProps = { label: string; hidden: boolean; canSort: boolean; sort: SortState; onToggle: () => void }

const HeaderLabel = ({ label, hidden, canSort, sort, onToggle }: HeaderLabelProps) => {
  if (hidden) return <span className="sr-only">{label}</span>
  if (!canSort) return <>{label}</>
  return <SortableHeader label={label} sort={sort} onToggle={onToggle} />
}

/** Placeholder rows while the first page loads (spec M0-05 AC-6). */
const SkeletonRows = ({ columnCount, rowCount }: { columnCount: number; rowCount: number }) => {
  const rows = Array.from({ length: rowCount }, (_, index) => index)
  const columns = Array.from({ length: columnCount }, (_, index) => index)
  return (
    <TableBody>
      {rows.map((row) => (
        <TableRow key={row}>
          {columns.map((column) => (
            <TableCell key={column}>
              <Skeleton className="h-4 w-full" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  )
}

export default DataTable
