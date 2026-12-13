import { screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { insightsAnswer, insightsHandler } from '@/test/handlers/insights'
import { dashboardHandler, leadsHandler } from '@/test/handlers/leads'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import AdminPage, { metadata } from './page'
import { axeViolations } from '@/test/axe'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]

const openDashboard = (search: Record<string, string> = {}) => AdminPage({ searchParams: Promise.resolve(search) })

const signInAs = (role: StaffRole, name = 'Ayesha Khan') =>
  server.use(meHandler(() => HttpResponse.json(staffUser(role, name))).handler)

beforeEach(() => {
  window.history.replaceState(null, '', '/admin')
  server.use(insightsHandler().handler)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-17T04:00:00Z'))
  setRequestCookie(SESSION_COOKIE)
})

afterEach(() => {
  vi.useRealTimers()
  setRequestCookie('')
})

describe('/admin dashboard (spec M2-04)', () => {
  it('is titled Dashboard', () => {
    expect(metadata.title).toBe('Dashboard | Turaco Ventures')
  })

  it("shows today's Pakistan date, the greeting and the line for the super admin (AC-1)", async () => {
    signInAs('super_admin')
    server.use(dashboardHandler().handler, leadsHandler().handler)

    renderWithQuery((await openDashboard())!)

    expect(screen.getByText('Tuesday, November 17th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Good morning, Ayesha' })).toBeInTheDocument()
    expect(screen.getByText('Here is what came in from the website.')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: 'New leads' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Newest leads' })).toBeInTheDocument()
  })

  it('uses the Pakistan day just after midnight there (AC-1)', async () => {
    vi.setSystemTime(new Date('2026-11-16T19:30:00Z'))
    signInAs('admin', 'Zainab Raza')
    server.use(dashboardHandler().handler, leadsHandler().handler)

    renderWithQuery((await openDashboard())!)

    expect(screen.getByText('Tuesday, November 17th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Good morning, Zainab' })).toBeInTheDocument()
  })

  it('speaks of their own leads to a sales person, without assignees (AC-1, AC-2, AC-4)', async () => {
    signInAs('sales', 'Bilal Ahmed')
    server.use(dashboardHandler().handler, leadsHandler().handler)

    renderWithQuery((await openDashboard())!)

    expect(screen.getByText('Here are the leads assigned to you.')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: 'Your new leads' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Your newest leads' })).toBeInTheDocument()
    expect(await screen.findByText('Hamza Iqbal')).toBeInTheDocument()
    expect(screen.queryByText('Unassigned')).not.toBeInTheDocument()
  })

  it.each(['operations', 'accounts'] as const)(
    'shows %s the upcoming trip runs instead of the nothing-to-show card, and asks for no lead data (AC-8, M6-01 AC-12)',
    async (role) => {
      signInAs(role, 'Usman Tariq')
      const dashboard = dashboardHandler()
      const leads = leadsHandler()
      const insights = insightsHandler()
      server.use(dashboard.handler, leads.handler, insights.handler)

      renderWithQuery((await openDashboard())!)

      expect(screen.getByText('Here are the trip runs coming up.')).toBeInTheDocument()
      const card = await screen.findByRole('link', { name: /Upcoming trip runs/ })
      expect(card).toHaveTextContent('4')
      expect(screen.queryByRole('heading', { name: 'Nothing to show here yet' })).not.toBeInTheDocument()
      expect(screen.queryByText('New leads')).not.toBeInTheDocument()
      expect(dashboard.requests).toHaveLength(1)
      expect(leads.requests).toHaveLength(0)
      expect(insights.requests).toHaveLength(0)
      expect(screen.queryByRole('region', { name: 'Insights' })).not.toBeInTheDocument()
    },
  )
})

describe('/admin upcoming trip runs card (spec M6-01 AC-12, Q4 A)', () => {
  it.each(['super_admin', 'admin', 'sales', 'operations', 'accounts'] as const)(
    "shows %s the API's count, opening the planned runs from today",
    async (role) => {
      signInAs(role)
      server.use(dashboardHandler().handler, leadsHandler().handler)

      renderWithQuery((await openDashboard())!)

      const card = await screen.findByRole('link', { name: /Upcoming trip runs/ })
      expect(card).toHaveAttribute('href', '/admin/trip-runs?status=planned&from=2026-11-17')
      expect(card).toHaveTextContent('Planned, from today')
      expect(card).toHaveTextContent('View trip runs')
      expect(within(card).getByText('4')).toBeInTheDocument()
    },
  )
})

describe('/admin insights (spec M4-08 AC-1, AC-2)', () => {
  it('shows the Insights section below the cards for an admin', async () => {
    signInAs('admin', 'Zainab Raza')
    server.use(dashboardHandler().handler, leadsHandler().handler)

    renderWithQuery((await openDashboard())!)

    expect(screen.getByRole('heading', { level: 2, name: 'Insights' })).toBeInTheDocument()
    expect(await screen.findByText(/^The whole team, from the leads received/)).toBeInTheDocument()
  })

  it('asks for the period in the address', async () => {
    signInAs('sales', 'Bilal Ahmed')
    const period = { from: '2026-09-01', to: '2026-11-30' }
    const insights = insightsHandler(() => HttpResponse.json(insightsAnswer({ period })))
    server.use(dashboardHandler().handler, leadsHandler().handler, insights.handler)

    renderWithQuery((await openDashboard(period))!)

    expect(
      await screen.findByText('Your leads only, received September 1st to November 30th, 2026.'),
    ).toBeInTheDocument()
    expect(new URL(insights.requests[0]!.url).searchParams.get('from')).toBe('2026-09-01')
    expect(screen.getByRole('button', { name: 'Last 3 months' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('/admin dashboard accessibility (spec M7-01 AC-1, AC-7, AC-11)', () => {
  it('has no problems axe can find', async () => {
    signInAs('super_admin')
    server.use(dashboardHandler().handler, leadsHandler().handler)
    const { container } = renderWithQuery((await openDashboard())!)
    await screen.findByRole('heading', { level: 2, name: 'New leads' })

    expect(await axeViolations(container)).toEqual([])
  })
})
