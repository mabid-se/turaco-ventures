import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { staffUser } from '@/test/handlers/me'
import { axeViolations } from '@/test/axe'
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

describe('AdminShell, the staff app service worker (spec M6-07 AC-3)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    Reflect.deleteProperty(navigator, 'serviceWorker')
  })

  const browserWorkers = (register = vi.fn(async () => ({}))) => {
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { register } })
    return register
  }

  it('registers the worker for /admin/ in a production build', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const register = browserWorkers()

    show()

    await waitFor(() =>
      expect(register).toHaveBeenCalledExactlyOnceWith('/sw.js', { scope: '/admin/', updateViaCache: 'none' }),
    )
  })

  it('registers nothing while developing, so changed files are never served stale', () => {
    vi.stubEnv('NODE_ENV', 'development')
    const register = browserWorkers()

    show()

    expect(register).not.toHaveBeenCalled()
  })

  it('keeps the page working when the browser refuses the worker or has none', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const register = browserWorkers(vi.fn(async () => Promise.reject(new Error('Blocked by the browser'))))
    show()
    await waitFor(() => expect(register).toHaveBeenCalled())
    expect(within(screen.getByRole('main')).getByText('Page body')).toBeInTheDocument()

    Reflect.deleteProperty(navigator, 'serviceWorker')
    show()
    expect(within(screen.getAllByRole('main')[1]!).getByText('Page body')).toBeInTheDocument()
  })
})

describe('AdminShell accessibility (spec M7-01 AC-3, AC-4, AC-11)', () => {
  it('starts with a skip link to the main content', async () => {
    show()

    await userEvent.tab()
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
  })

  it('has no problems axe can find', async () => {
    const { container } = show()

    expect(await axeViolations(container, { page: true })).toEqual([])
  })
})
