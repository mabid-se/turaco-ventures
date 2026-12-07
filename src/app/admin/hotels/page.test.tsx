import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hotelDestinationsHandler, hotelListHandler, SKARDU } from '@/test/handlers/admin-hotels'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import HotelsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) => HotelsPage({ searchParams: Promise.resolve(search) })

beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(hotelDestinationsHandler().handler)
})
afterEach(() => setRequestCookie(''))

describe('/admin/hotels (spec M3-04)', () => {
  it('is titled Hotels', () => {
    expect(metadata.title).toBe('Hotels | Turaco Ventures')
  })

  it('reads the tab, chips and page from the URL and drops what it does not know (AC-2)', async () => {
    signInAs('operations')
    const list = hotelListHandler()
    server.use(list.handler)

    renderWithQuery((await open({ tab: 'archived', destinationId: [SKARDU.id, 'mars'], page: '2' }))!)

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(0))
    const query = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((params) => params.get('pageSize') === '20')!
    expect(query.getAll('destinationId')).toEqual([SKARDU.id])
    expect(query.get('archived')).toBe('true')
    expect(query.get('page')).toBe('2')
    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })

  it('shows Add hotel and no Read only tag to an admin (M4-10 AC-3)', async () => {
    signInAs('admin')
    server.use(hotelListHandler().handler)

    renderWithQuery((await open())!)

    expect(screen.getByRole('link', { name: 'Add hotel' })).toBeInTheDocument()
    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })

  it.each(['sales', 'accounts'] as const)('shows the list read only to %s (AC-11, M4-10 AC-6)', async (role) => {
    signInAs(role)
    server.use(hotelListHandler().handler)

    renderWithQuery((await open())!)

    expect(screen.getByText('Read only')).toBeInTheDocument()
  })
})
