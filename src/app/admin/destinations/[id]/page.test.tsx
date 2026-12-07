import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { destinationDetailHandler, NARAN } from '@/test/handlers/admin-destinations'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import DestinationPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => DestinationPage({ params: Promise.resolve({ id: NARAN.id }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/destinations/[id] (spec M3-03 AC-11, AC-12)', () => {
  it('is titled Destination', () => {
    expect(metadata.title).toBe('Destination | Turaco Ventures')
  })

  it.each(['operations', 'admin'] as const)(
    'shows the destination with Edit and Archive to %s (M4-10 AC-4)',
    async (role) => {
      signInAs(role)
      server.use(destinationDetailHandler().handler)

      renderWithQuery((await open())!)

      expect(await screen.findByRole('heading', { level: 1, name: 'Naran & Kaghan' })).toBeInTheDocument()
      expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
      expect(screen.getByRole('button', { name: 'Archive destination' })).toBeInTheDocument()
    },
  )

  it.each(['sales', 'accounts'] as const)('shows the destination read only to %s (M4-10 AC-6)', async (role) => {
    signInAs(role)
    server.use(destinationDetailHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
  })
})
