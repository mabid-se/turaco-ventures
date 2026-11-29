import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'

import DataTable, { type DataTableColumn } from '.'

type Hotel = { id: string; name: string; city: string; rooms: number }

const ROWS: Hotel[] = [
  { id: 'h1', name: 'Pine Lodge', city: 'Naran', rooms: 24 },
  { id: 'h2', name: 'Hunza View', city: 'Karimabad', rooms: 12 },
]

const COLUMNS: DataTableColumn<Hotel>[] = [
  { id: 'name', header: 'Hotel', cell: (row) => row.name, sortable: true },
  { id: 'city', header: 'City', cell: (row) => row.city },
  { id: 'rooms', header: 'Rooms', cell: (row) => row.rooms, align: 'end', sortable: true },
]

function renderTable(props: Partial<ComponentProps<typeof DataTable<Hotel>>> = {}) {
  return render(
    <DataTable
      caption="Hotels"
      columns={COLUMNS}
      rows={ROWS}
      getRowId={(row) => row.id}
      empty={{ title: 'No hotels yet', description: 'Add the first hotel.' }}
      {...props}
    />,
  )
}

describe('DataTable', () => {
  it('renders headers and rows and marks end-aligned columns', () => {
    renderTable()

    const table = screen.getByRole('table', { name: 'Hotels' })
    const headers = within(table).getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual(['Hotel', 'City', 'Rooms'])
    expect(headers[2]).toHaveAttribute('data-align', 'end')
    expect(headers[0]).not.toHaveAttribute('data-align')

    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(2)
    const cells = within(rows[0] as HTMLElement).getAllByRole('cell')
    expect(cells.map((cell) => cell.textContent)).toEqual(['Pine Lodge', 'Naran', '24'])
    expect(cells[2]).toHaveAttribute('data-align', 'end')
  })

  it('shows loading, then error, then empty state by priority', async () => {
    const onRetry = vi.fn()
    const { rerender } = renderTable({ isLoading: true, hasError: true, rows: [] })
    expect(screen.getByRole('table', { name: 'Hotels' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    const base = { caption: 'Hotels', columns: COLUMNS, getRowId: (row: Hotel) => row.id }
    const empty = { title: 'No hotels yet', description: 'Add the first hotel.' }
    rerender(<DataTable {...base} empty={empty} rows={[]} hasError onRetry={onRetry} />)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('alert')).getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()

    rerender(<DataTable {...base} empty={empty} rows={[]} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No hotels yet' })).toBeInTheDocument()
  })

  it('calls onSortingChange with aria-sort and keeps row order', async () => {
    const onSortingChange = vi.fn()
    const { rerender } = renderTable({ sorting: null, onSortingChange })

    const [hotel, city, rooms] = screen.getAllByRole('columnheader')
    expect(hotel).toHaveAttribute('aria-sort', 'none')
    expect(city).not.toHaveAttribute('aria-sort')
    expect(within(city as HTMLElement).queryByRole('button')).not.toBeInTheDocument()

    await userEvent.click(within(rooms as HTMLElement).getByRole('button', { name: 'Rooms' }))
    expect(onSortingChange).toHaveBeenLastCalledWith({ id: 'rooms', desc: false })

    rerender(
      <DataTable
        caption="Hotels"
        columns={COLUMNS}
        rows={ROWS}
        getRowId={(row) => row.id}
        empty={{ title: 'No hotels yet', description: 'Add the first hotel.' }}
        sorting={{ id: 'rooms', desc: false }}
        onSortingChange={onSortingChange}
      />,
    )
    expect(screen.getAllByRole('columnheader')[2]).toHaveAttribute('aria-sort', 'ascending')
    // Server driven: the rows stay in the order they were given (24 rooms before 12).
    const firstCells = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getAllByRole('cell')[2]?.textContent)
    expect(firstCells).toEqual(['24', '12'])

    await userEvent.click(screen.getByRole('button', { name: 'Rooms' }))
    expect(onSortingChange).toHaveBeenLastCalledWith({ id: 'rooms', desc: true })
  })

  it('shows pagination only when it is given', () => {
    const { rerender } = renderTable()
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()

    rerender(
      <DataTable
        caption="Hotels"
        columns={COLUMNS}
        rows={ROWS}
        getRowId={(row) => row.id}
        empty={{ title: 'No hotels yet', description: 'Add the first hotel.' }}
        pagination={{ page: 2, pageCount: 5 }}
        onPageChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 2 of 5')
  })

  it('keeps the rows, marked busy, while the next page loads (spec M2-05 AC-6)', () => {
    renderTable({ isRefreshing: true })

    const table = screen.getByRole('table', { name: 'Hotels' })
    expect(table).toHaveAttribute('aria-busy', 'true')
    expect(within(table).getByText('Pine Lodge')).toBeInTheDocument()
  })

  it('opens a row on click when the feature asks (spec M2-05 AC-8)', async () => {
    const onRowClick = vi.fn()
    renderTable({ onRowClick })

    await userEvent.click(screen.getByText('Naran'))

    expect(onRowClick).toHaveBeenCalledWith(ROWS[0])
    expect(screen.getAllByRole('row')[1]).toHaveAttribute('data-clickable', 'true')
  })

  it('keeps a column name for screen readers only when asked (spec M2-06 AC-2)', () => {
    renderTable({ columns: [...COLUMNS, { id: 'actions', header: 'Actions', hideHeader: true, cell: () => null }] })

    const actions = screen.getByRole('columnheader', { name: 'Actions' })
    expect(within(actions).getByText('Actions')).toHaveClass('sr-only')
  })
})
