import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/app/_components/ui/button'

type DataTablePaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

/** Previous and Next for server pagination (spec M0-05 AC-7). The feature keeps the page in the URL. */
export function DataTablePagination({ page, pageCount, onPageChange }: DataTablePaginationProps) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-4 text-sm">
      <p className="text-muted-foreground tabular-nums">
        Page {page} of {pageCount}
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft aria-hidden="true" />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
