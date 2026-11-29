import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import ListPages from './ListPages'

describe('ListPages (spec M2-05 AC-6, M2-06 AC-4)', () => {
  it('says where the list is and moves between numbered pages', async () => {
    const onPageChange = vi.fn()
    render(<ListPages page={2} pageCount={3} pageSize={20} total={46} isPaging={false} onPageChange={onPageChange} />)

    expect(screen.getByText('Showing 21 to 40 of 46')).toBeInTheDocument()
    const pages = screen.getByRole('navigation', { name: 'Pages' })
    expect(within(pages).getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(pages).getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it('offers rows per page only when the list has that choice', () => {
    const props = { page: 1, pageCount: 1, pageSize: 20, total: 8, isPaging: false, onPageChange: vi.fn() }
    const { rerender } = render(<ListPages {...props} />)
    expect(screen.queryByRole('combobox', { name: 'Rows per page' })).not.toBeInTheDocument()

    rerender(<ListPages {...props} pageSizes={[10, 20, 50]} onPageSizeChange={vi.fn()} />)

    expect(screen.getByRole('combobox', { name: 'Rows per page' })).toBeInTheDocument()
  })
})
