import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NARAN_TRIP, tripDetailHandler } from '@/test/handlers/admin-trips'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import TripPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => TripPage({ params: Promise.resolve({ id: NARAN_TRIP.id }) })

beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(tripDetailHandler().handler)
})
afterEach(() => setRequestCookie(''))

describe('/admin/trips/[id] (spec M3-06 AC-7, AC-9)', () => {
  it('is titled Trip', () => {
    expect(metadata.title).toBe('Trip | Turaco Ventures')
  })

  it.each(['super_admin', 'admin', 'operations'] as const)(
    'shows the trip with Edit and Archive to %s (M4-10 AC-4)',
    async (role) => {
      signInAs(role)

      renderWithQuery((await open())!)

      expect(await screen.findByRole('heading', { level: 1, name: NARAN_TRIP.title })).toBeInTheDocument()
      expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
      expect(screen.getByRole('button', { name: 'Archive trip' })).toBeInTheDocument()
      expect(screen.queryByText('Read only')).not.toBeInTheDocument()
    },
  )

  it.each(['sales', 'accounts'] as const)('shows the trip read only to %s (M4-10 AC-6)', async (role) => {
    signInAs(role)

    renderWithQuery((await open())!)

    expect(await screen.findByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
  })
})
