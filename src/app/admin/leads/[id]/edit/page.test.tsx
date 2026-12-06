import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LEAD_ID, leadHandler } from '@/test/handlers/lead-detail'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import EditLeadPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => EditLeadPage({ params: Promise.resolve({ id: LEAD_ID }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/leads/[id]/edit (spec M4-02)', () => {
  it('is titled Edit lead', () => {
    expect(metadata.title).toBe('Edit lead | Turaco Ventures')
  })

  it.each(['operations', 'accounts'] as const)('sends %s to /403', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })

  it("opens the lead's details for sales (AC-7)", async () => {
    signInAs('sales')
    server.use(leadHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('textbox', { name: 'Name' })).toHaveValue('Hamza Iqbal')
  })
})
