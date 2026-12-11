import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { staffUser } from '@/test/handlers/me'
import { renderWithQuery } from '@/test/render'
import AdminShell from '.'

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin',
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
}))

const show = (title?: string) =>
  renderWithQuery(
    <AdminShell user={staffUser('accounts', 'Hina Raza')} railOpen={false} title={title}>
      <p>Page body</p>
    </AdminShell>,
  )

describe('AdminShell (spec M2-03 AC-3, AC-4, AC-11)', () => {
  it("shows the role's menu with the current page marked, the page title and the page", () => {
    show()

    const menu = screen.getByRole('navigation', { name: 'Admin' })
    expect(
      within(menu)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      'Dashboard',
      'Quotations',
      'Booking requests',
      'Destinations',
      'Trips',
      'Hotels',
      'Transport',
      'Vendors',
      'Trip runs',
      'Reports',
    ])
    expect(within(menu).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    expect(within(screen.getByRole('banner')).getByText('Dashboard')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('Page body')).toBeInTheDocument()
  })

  it('uses the given title on a page outside the menu, such as /403', () => {
    show('No access')

    expect(within(screen.getByRole('banner')).getByText('No access')).toBeInTheDocument()
  })

  it('opens the command palette with Ctrl K and returns focus when Escape closes it', async () => {
    show()
    const search = screen.getByRole('button', { name: 'Search or jump to' })
    search.focus()

    await userEvent.keyboard('{Control>}k{/Control}')

    expect(screen.getByRole('dialog', { name: 'Search and go to' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Dashboard Home' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Search and go to' })).not.toBeInTheDocument()
    expect(search).toHaveFocus()
  })
})
