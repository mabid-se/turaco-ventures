'use client'

import { SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { ApiError } from '@/lib/api'

const NETWORK_LINE = 'We could not reach the server. Please try again in a minute.'

type Paged<Row> = { data: Row[]; meta: { total: number; pageSize: number } }

type ListResultsProps<Row> = {
  list: { data?: Paged<Row>; error: Error | null; isError: boolean; isPlaceholderData: boolean; refetch: () => unknown }
  page: number
  isFiltered: boolean
  /** "No blocked addresses" with its help line and icon (spec M7-09 AC-8). */
  empty: { title: string; description: string; icon: ReactNode }
  onClear: () => void
  onPageChange: (page: number) => void
  children: (rows: Row[], state: { isLoading: boolean; isRefreshing: boolean }) => ReactNode
}

/** The rows with the pages, or the empty, no-match and error states of either tab (spec M7-09 AC-8, Error behavior). */
const ListResults = <Row,>({
  list,
  page,
  isFiltered,
  empty,
  onClear,
  onPageChange,
  children,
}: ListResultsProps<Row>) => {
  if (list.error instanceof ApiError && list.error.status === 400) {
    return (
      <div className="p-4">
        <ErrorState title="Check the filters" message={list.error.message} />
      </div>
    )
  }
  if (list.isError) {
    return (
      <div className="p-4">
        <ErrorState title="We could not load this list" message={NETWORK_LINE} onRetry={() => void list.refetch()} />
      </div>
    )
  }
  const answer = list.data
  if (answer && answer.meta.total === 0) return <NoRows isFiltered={isFiltered} empty={empty} onClear={onClear} />
  return (
    <>
      {children(answer?.data ?? [], { isLoading: !answer, isRefreshing: list.isPlaceholderData })}
      {answer && (
        <ListPages
          page={page}
          pageCount={Math.max(1, Math.ceil(answer.meta.total / answer.meta.pageSize))}
          pageSize={answer.meta.pageSize}
          total={answer.meta.total}
          isPaging={list.isPlaceholderData}
          onPageChange={onPageChange}
        />
      )}
    </>
  )
}

type NoRowsProps = Pick<ListResultsProps<unknown>, 'isFiltered' | 'empty' | 'onClear'>

/** "Nothing matches" with Clear filters, or the tab's own empty state. */
const NoRows = ({ isFiltered, empty, onClear }: NoRowsProps) => {
  if (isFiltered) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<SearchX />}
          title="Nothing matches"
          description="Try other filters, or clear them."
          action={
            <Button type="button" variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          }
        />
      </div>
    )
  }
  return (
    <div className="p-4">
      <EmptyState icon={empty.icon} title={empty.title} description={empty.description} />
    </div>
  )
}

export default ListResults
