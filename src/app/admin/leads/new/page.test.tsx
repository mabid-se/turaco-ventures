import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import NewLeadPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/leads/new (spec M4-02)', () => {
  it('is titled Add lead', () => {
    expect(metadata.title).toBe('Add lead | Turaco Ventures')
  })

  it.each(['operations', 'accounts'] as const)('sends %s to /403', async (role) => {
    signInAs(role)

    expect(await redirectTarget(NewLeadPage())).toBe('/403')
  })

  it('shows sales the form, with the lead assigned to them (AC-2, AC-3)', async () => {
    signInAs('sales')

    renderWithQuery((await NewLeadPage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Add lead' })).toBeInTheDocument()
    expect(screen.getByText('Leads you add are assigned to you.')).toBeInTheDocument()
  })
})
