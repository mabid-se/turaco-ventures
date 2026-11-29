import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { staffOptionsHandler } from '@/test/handlers/lead-detail'
import { leadsHandler } from '@/test/handlers/leads'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import LeadsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) => LeadsPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/leads (spec M2-05)', () => {
  it('is titled Leads', () => {
    expect(metadata.title).toBe('Leads | Turaco Ventures')
  })

  it.each(['operations', 'accounts'] as const)('sends %s to /403 (AC-1)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })

  it('reads the list from the URL and drops what it does not know (AC-7)', async () => {
    signInAs('admin')
    const leads = leadsHandler()
    server.use(leads.handler, staffOptionsHandler().handler)

    renderWithQuery((await open({ status: ['new', 'lost'], source: 'tiktok', sort: 'name', page: '2' }))!)

    await waitFor(() => expect(leads.requests).toHaveLength(1))
    const query = new URL(leads.requests[0]!.url).searchParams
    expect(query.getAll('status')).toEqual(['new'])
    expect(query.getAll('source')).toEqual([])
    expect([query.get('sort'), query.get('order'), query.get('page')]).toEqual(['name', 'asc', '2'])
    expect(screen.getByRole('button', { name: 'New' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows sales their own leads, without the assignee filter (AC-1, Authorization)', async () => {
    signInAs('sales')
    const staff = staffOptionsHandler()
    server.use(leadsHandler().handler, staff.handler)

    renderWithQuery((await open())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Your leads' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Assigned to/ })).not.toBeInTheDocument()
    expect(staff.requests).toHaveLength(0)
  })
})
