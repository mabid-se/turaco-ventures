import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { redirect } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { meHandler, staffUser } from '@/test/handlers/me'
import { tripCostsHandler } from '@/test/handlers/trip-costs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import TripCostsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  redirect: vi.fn((link: string) => {
    throw new Error(`redirect ${link}`)
  }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => TripCostsPage({ params: Promise.resolve({ id: NARAN_TRIP.id }), searchParams: Promise.resolve({}) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/trips/[id]/costs (spec M9-01 AC-1, AC-10)', () => {
  it('shows the costs to the super admin', async () => {
    signInAs('super_admin')
    server.use(tripCostsHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Trip costs' })).toBeInTheDocument()
    expect(metadata.title).toBe('Trip costs | Turaco Ventures')
  })

  it.each(['admin', 'sales', 'operations', 'accounts'] as const)('sends %s to the 403 page', async (role) => {
    signInAs(role)

    await expect(open()).rejects.toThrow('redirect /403')
    expect(redirect).toHaveBeenCalledWith('/403')
  })
})
