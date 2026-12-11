import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { tripRunListHandler } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import TripRunsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) => TripRunsPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/trip-runs (spec M6-01)', () => {
  it('is titled Trip runs', () => {
    expect(metadata.title).toBe('Trip runs | Turaco Ventures')
  })

  it('reads the search, status, start-date range and page from the URL, dropping unknown values (AC-3)', async () => {
    signInAs('operations')
    const list = tripRunListHandler()
    server.use(list.handler)

    renderWithQuery(await open({ q: 'Hunza', status: ['planned', 'lost'], from: '2026-12-10', to: 'soon', page: '2' }))

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(0))
    const query = new URL(list.requests[0]!.url).searchParams
    expect(query.get('q')).toBe('Hunza')
    expect(query.getAll('status')).toEqual(['planned'])
    expect(query.get('from')).toBe('2026-12-10')
    expect(query.has('to')).toBe(false)
    expect(query.get('page')).toBe('2')
  })

  it('opens the list read only to sales (AC-11)', async () => {
    signInAs('sales')
    server.use(tripRunListHandler().handler)

    renderWithQuery(await open())

    expect(screen.getByRole('heading', { level: 1, name: 'Trip runs' })).toBeInTheDocument()
    expect(screen.getByText('Read only')).toBeInTheDocument()
  })
})
