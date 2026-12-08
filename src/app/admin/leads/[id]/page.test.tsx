import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LEAD_ID, leadHandler, staffOptionsHandler } from '@/test/handlers/lead-detail'
import { meHandler, staffUser } from '@/test/handlers/me'
import { listQuotationsHandler } from '@/test/handlers/quotations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import LeadPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => LeadPage({ params: Promise.resolve({ id: LEAD_ID }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/leads/[id] (spec M2-05)', () => {
  it('is titled Lead', () => {
    expect(metadata.title).toBe('Lead | Turaco Ventures')
  })

  it.each(['operations', 'accounts'] as const)('sends %s to /403 (AC-1)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })

  it('shows the lead to a sales person, who changes only the status (AC-10, AC-12)', async () => {
    signInAs('sales')
    const staff = staffOptionsHandler()
    server.use(leadHandler().handler, staff.handler, listQuotationsHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Hamza Iqbal' })).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Assigned to' })).not.toBeInTheDocument()
    expect(staff.requests).toHaveLength(0)
  })
})
