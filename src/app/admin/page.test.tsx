import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { dashboardHandler, leadsHandler } from '@/test/handlers/leads'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import AdminPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]

const signInAs = (role: StaffRole, name = 'Ayesha Khan') =>
  server.use(meHandler(() => HttpResponse.json(staffUser(role, name))).handler)

beforeEach(() => {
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

    renderWithQuery((await AdminPage())!)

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

    renderWithQuery((await AdminPage())!)

    expect(screen.getByText('Tuesday, November 17th, 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Good morning, Zainab' })).toBeInTheDocument()
  })

  it('speaks of their own leads to a sales person, without assignees (AC-1, AC-2, AC-4)', async () => {
    signInAs('sales', 'Bilal Ahmed')
    server.use(dashboardHandler().handler, leadsHandler().handler)

    renderWithQuery((await AdminPage())!)

    expect(screen.getByText('Here are the leads assigned to you.')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: 'Your new leads' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Your newest leads' })).toBeInTheDocument()
    expect(await screen.findByText('Hamza Iqbal')).toBeInTheDocument()
    expect(screen.queryByText('Unassigned')).not.toBeInTheDocument()
  })

  it.each(['operations', 'accounts'] as const)(
    'shows %s the nothing-to-show card and asks the API for no lead data (AC-8)',
    async (role) => {
      signInAs(role, 'Usman Tariq')
      const dashboard = dashboardHandler()
      const leads = leadsHandler()
      server.use(dashboard.handler, leads.handler)

      renderWithQuery((await AdminPage())!)

      expect(
        screen.getByText('Quotations and trip runs show here once they are part of the system.'),
      ).toBeInTheDocument()
      expect(screen.getByRole('heading', { level: 2, name: 'Nothing to show here yet' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/account/profile')
      expect(screen.getByRole('link', { name: 'View website' })).toHaveAttribute('href', '/')
      expect(screen.queryByText('New leads')).not.toBeInTheDocument()
      await Promise.resolve()
      expect(dashboard.requests).toHaveLength(0)
      expect(leads.requests).toHaveLength(0)
    },
  )
})
