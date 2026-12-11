import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { dashboardCounts, dashboardHandler, leadList, leadsHandler } from '@/test/handlers/leads'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import DashboardLeads from './DashboardLeads'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

const copy = { countTitle: 'New leads', listTitle: 'Newest leads', showAssignee: true }

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace } as unknown as ReturnType<typeof useRouter>)
})

describe('DashboardLeads (spec M2-04)', () => {
  it('shows the New leads count and the newest leads from the API (AC-2, AC-3)', async () => {
    const dashboard = dashboardHandler()
    const leads = leadsHandler()
    server.use(dashboard.handler, leads.handler)

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    expect(await screen.findByText('7')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'New leads' })).toBeInTheDocument()
    expect(screen.getByText('Not contacted yet')).toBeInTheDocument()
    expect(await screen.findByText('Hamza Iqbal')).toBeInTheDocument()
    const query = new URL(leads.requests[0]!.url).searchParams
    expect([query.get('page'), query.get('pageSize')]).toEqual(['1', '5'])
  })

  it('says nothing is waiting at 0 new leads, and keeps the count beside an empty list (AC-2, AC-5)', async () => {
    server.use(
      dashboardHandler(() => HttpResponse.json(dashboardCounts(0))).handler,
      leadsHandler(() => HttpResponse.json(leadList([]))).handler,
    )

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    expect(await screen.findByText('Nothing waiting for a reply')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(await screen.findByText('No leads yet')).toBeInTheDocument()
  })

  it('shows skeletons, the list marked busy, while loading (AC-6)', () => {
    server.use(
      dashboardHandler(async () => {
        await delay('infinite')
        return HttpResponse.json(dashboardCounts())
      }).handler,
      leadsHandler().handler,
    )

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    expect(screen.getByRole('region', { name: 'Loading the newest leads' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Hamza Iqbal')).not.toBeInTheDocument()
  })

  it('shows one alert when the counts fail, and Try again asks for both again (AC-7)', async () => {
    let failing = true
    const dashboard = dashboardHandler(() =>
      failing ? apiError(500, 'Internal server error') : HttpResponse.json(dashboardCounts()),
    )
    const leads = leadsHandler()
    server.use(dashboard.handler, leads.handler)
    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('We could not load the dashboard')
    expect(alert).toHaveTextContent('Check your connection and try again.')
    expect(screen.queryByText('Hamza Iqbal')).not.toBeInTheDocument()

    // TanStack Query may refetch a stale or failed query on its own (for example when an observer subscribes again), so
    // the test counts the requests "Try again" adds, not the total, which depends on timing (failed once in CI).
    failing = false
    const before = { dashboard: dashboard.requests.length, leads: leads.requests.length }
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Hamza Iqbal')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(dashboard.requests.length).toBeGreaterThan(before.dashboard)
    expect(leads.requests.length).toBeGreaterThan(before.leads)
  })

  it('shows the alert when the list cannot be reached or is refused (AC-7)', async () => {
    server.use(dashboardHandler().handler, leadsHandler(() => HttpResponse.error()).handler)
    const { unmount } = renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the dashboard')
    unmount()

    server.use(leadsHandler(() => apiError(403, 'You do not have permission to do this')).handler)
    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the dashboard')
  })

  it('sends a person whose session ended to sign in again, back to the dashboard (Error behavior)', async () => {
    server.use(dashboardHandler(() => apiError(401, 'Please sign in to continue')).handler, leadsHandler().handler)

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fadmin'))
  })

  it('opens the inbox filtered to New from the count card (spec M2-05 AC-8)', async () => {
    server.use(dashboardHandler().handler, leadsHandler().handler)

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    expect(await screen.findByRole('link', { name: /New leads/ })).toHaveAttribute('href', '/admin/leads?status=new')
  })
})

describe('DashboardLeads, the Open quotations card (spec M4-08 AC-10)', () => {
  it('shows the API count and opens the quotations sent and waiting', async () => {
    const dashboard = dashboardHandler(() => HttpResponse.json(dashboardCounts(7, 4)))
    server.use(dashboard.handler, leadsHandler().handler)

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    const card = await screen.findByRole('link', { name: /Open quotations/ })
    expect(card).toHaveAttribute('href', '/admin/quotations?status=sent')
    expect(card).toHaveTextContent('4')
    expect(card).toHaveTextContent('Sent and waiting for the customer')
    expect(card).toHaveTextContent('View quotations')
    expect(dashboard.requests).toHaveLength(1)
  })

  it('fails and retries with the New leads card', async () => {
    let fail = true
    const dashboard = dashboardHandler(() =>
      fail ? apiError(500, 'Server error') : HttpResponse.json(dashboardCounts(7, 2)),
    )
    server.use(dashboard.handler, leadsHandler().handler)

    renderWithQuery(<DashboardLeads copy={copy} today="2026-11-17" />)

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }, { timeout: 5000 }))
    expect(screen.queryByRole('link', { name: /Open quotations/ })).not.toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('link', { name: /Open quotations/ })).toHaveTextContent('2')
  })
})
