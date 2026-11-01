import type { DataTableSort } from '@/app/_components/shared/DataTable'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

export type SortState = 'asc' | 'desc' | 'none'

export const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: 'none' } as const

/** The sort direction of one column, from the table's single-column sort. */
export function sortStateOf(sorting: DataTableSort | null, id: string): SortState {
  if (sorting?.id !== id) return 'none'
  return sorting.desc ? 'desc' : 'asc'
}

/** Pressing a header cycles that column: none, ascending, descending, none. */
export function nextSort(sorting: DataTableSort | null, id: string): DataTableSort | null {
  const current = sortStateOf(sorting, id)
  if (current === 'none') return { id, desc: false }
  if (current === 'asc') return { id, desc: true }
  return null
}

const ICON = { asc: ArrowUp, desc: ArrowDown, none: ArrowUpDown } as const

type SortableHeaderProps = {
  label: string
  sort: SortState
  onToggle: () => void
}

/** The button inside a sortable header cell; the cell itself carries aria-sort (spec M0-05 AC-7). */
const SortableHeader = ({ label, sort, onToggle }: SortableHeaderProps) => {
  const Icon = ICON[sort]
  return (
    <button
      type="button"
      onClick={onToggle}
      data-sort={sort}
      className="-mx-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md px-2 uppercase hover:bg-accent hover:text-accent-foreground data-[sort=asc]:text-foreground data-[sort=desc]:text-foreground"
    >
      {label}
      <Icon className="size-3.5" aria-hidden="true" />
    </button>
  )
}

export default SortableHeader
