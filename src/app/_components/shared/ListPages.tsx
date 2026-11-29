'use client'

import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { Button } from '@/app/_components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type ListPagesProps = {
  page: number
  pageCount: number
  pageSize: number
  total: number
  isPaging: boolean
  onPageChange: (page: number) => void
  /** The rows-per-page choices; without them and `onPageSizeChange` the list has a fixed page size. */
  pageSizes?: readonly number[]
  onPageSizeChange?: (pageSize: number) => void
}

/** The first, last, current and its neighbours, with a gap where pages are left out: 1 … 4 5 6 … 7. */
function pageNumbers(page: number, pageCount: number): (number | 'gap')[] {
  const wanted = [1, page - 1, page, page + 1, pageCount].filter((number) => number >= 1 && number <= pageCount)
  const unique = [...new Set(wanted)].sort((a, b) => a - b)
  return unique.flatMap((number, index) => {
    const previous = unique[index - 1]
    return previous && number - previous > 1 ? ['gap' as const, number] : [number]
  })
}

/**
 * Where a server-paged list is and how to move (spec M2-05 AC-6, M2-06 AC-4): "Showing 21 to 40 of 134", rows per page
 * when the list offers them, and numbered pages. The total and the page count come from the API.
 */
const ListPages = (props: ListPagesProps) => {
  const { page, pageCount, pageSize, total, isPaging, onPageChange, pageSizes, onPageSizeChange } = props
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)
  return (
    <div className="flex flex-col gap-4 border-t px-4 py-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-end gap-4">
        {pageSizes && onPageSizeChange && (
          <div className="w-28">
            <ComboboxField
              label="Rows per page"
              options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
              value={String(pageSize)}
              onChange={(value) => onPageSizeChange(Number(value))}
            />
          </div>
        )}
        <p className="pb-3 text-sm text-muted-foreground tabular-nums" aria-live="polite">
          Showing {first} to {last} of {total}
          {isPaging && <span className="sr-only">, loading page {page}</span>}
        </p>
      </div>
      <nav aria-label="Pages" className="flex flex-wrap items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        {pageNumbers(page, pageCount).map((number, index) => {
          if (number === 'gap') {
            return (
              <span key={`gap-${index}`} aria-hidden="true" className="px-2 text-muted-foreground">
                …
              </span>
            )
          }
          return (
            <Button
              key={number}
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Page ${number}`}
              aria-current={number === page ? 'page' : undefined}
              onClick={() => onPageChange(number)}
              className="tabular-nums aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {number}
            </Button>
          )
        })}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </nav>
    </div>
  )
}

export default ListPages
