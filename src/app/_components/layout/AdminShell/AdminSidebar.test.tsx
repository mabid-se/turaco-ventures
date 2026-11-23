import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { ADMIN_NAV_ITEMS } from '@/lib/auth'
import AdminSidebar from './AdminSidebar'

afterEach(() => {
  document.cookie = 'turaco_admin_rail=; path=/; max-age=0'
})

describe('AdminSidebar (spec M2-03 AC-3, AC-6)', () => {
  it('shows the logo with "Admin" linking to the dashboard, and the menu', () => {
    render(<AdminSidebar items={ADMIN_NAV_ITEMS} currentPath="/admin" railOpen={false} />)

    const aside = screen.getByRole('complementary', { name: 'Admin menu' })
    expect(aside).toHaveTextContent('Turaco Ventures')
    expect(screen.getByRole('link', { name: 'Turaco Ventures Admin' })).toHaveAttribute('href', '/admin')
    expect(screen.getByRole('navigation', { name: 'Admin' })).toBeInTheDocument()
  })

  it('expands and collapses the rail and remembers the choice in a cookie', async () => {
    render(<AdminSidebar items={ADMIN_NAV_ITEMS} currentPath="/admin" railOpen={false} />)

    await userEvent.click(screen.getByRole('button', { name: 'Expand menu' }))

    const collapse = screen.getByRole('button', { name: 'Collapse menu' })
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
    expect(document.cookie).toContain('turaco_admin_rail=open')

    await userEvent.click(collapse)

    expect(screen.getByRole('button', { name: 'Expand menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(document.cookie).toContain('turaco_admin_rail=closed')
  })
})
