import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ADMIN_NAV_ITEMS } from '@/lib/auth'
import { staffUser } from '@/test/handlers/me'
import { renderWithQuery } from '@/test/render'
import AdminTopbar from './AdminTopbar'

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }) }))

const show = (onSearch = vi.fn()) =>
  renderWithQuery(
    <AdminTopbar
      title="Dashboard"
      items={ADMIN_NAV_ITEMS}
      currentPath="/admin"
      user={staffUser('sales')}
      onSearch={onSearch}
    />,
  )

describe('AdminTopbar (spec M2-03 AC-5, AC-6, AC-11)', () => {
  it('shows the page title, theme toggle, View website and the account menu', () => {
    show()

    const bar = screen.getByRole('banner')
    expect(within(bar).getByText('Dashboard')).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Dark mode' })).toBeInTheDocument()
    expect(within(bar).getByRole('link', { name: 'View website' })).toHaveAttribute('href', '/')
    expect(within(bar).getByRole('button', { name: 'Account menu' })).toBeInTheDocument()
  })

  it('opens the command palette from the search button', async () => {
    const onSearch = vi.fn()
    show(onSearch)

    const search = screen.getByRole('button', { name: 'Search or jump to' })
    expect(search).toHaveAttribute('aria-keyshortcuts', 'Control+K')
    await userEvent.click(search)

    expect(onSearch).toHaveBeenCalledTimes(1)
  })

  it('opens the menu as a sheet on phones; Escape closes it and focus returns', async () => {
    show()
    const menuButton = screen.getByRole('button', { name: 'Open menu' })

    await userEvent.click(menuButton)

    const sheet = screen.getByRole('dialog', { name: 'Admin menu' })
    expect(within(sheet).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Admin menu' })).not.toBeInTheDocument()
    expect(menuButton).toHaveFocus()
  })

  it('closes the sheet when a menu link is chosen', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    await userEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Dashboard' }))

    expect(screen.queryByRole('dialog', { name: 'Admin menu' })).not.toBeInTheDocument()
  })
})
