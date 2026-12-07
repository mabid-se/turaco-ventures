import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { vehicleListHandler } from '@/test/handlers/admin-vehicles'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import TransportPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) =>
  TransportPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/transport (spec M3-05)', () => {
  it('is titled Transport', () => {
    expect(metadata.title).toBe('Transport | Turaco Ventures')
  })

  it('reads the tab, chips and page from the URL and drops what it does not know (AC-2)', async () => {
    signInAs('operations')
    const list = vehicleListHandler()
    server.use(list.handler)

    renderWithQuery((await open({ tab: 'archived', type: ['jeep', 'boat'], page: '2' }))!)

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(0))
    const query = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((params) => params.get('pageSize') === '20')!
    expect(query.getAll('type')).toEqual(['jeep'])
    expect(query.get('archived')).toBe('true')
    expect(query.get('page')).toBe('2')
    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })

  it('shows Add vehicle and no Read only tag to an admin (M4-10 AC-3)', async () => {
    signInAs('admin')
    server.use(vehicleListHandler().handler)

    renderWithQuery((await open())!)

    expect(screen.getByRole('link', { name: 'Add vehicle' })).toBeInTheDocument()
    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })

  it.each(['sales', 'accounts'] as const)('shows the list read only to %s (AC-9, M4-10 AC-6)', async (role) => {
    signInAs(role)
    server.use(vehicleListHandler().handler)

    renderWithQuery((await open())!)

    expect(screen.getByText('Read only')).toBeInTheDocument()
  })
})
