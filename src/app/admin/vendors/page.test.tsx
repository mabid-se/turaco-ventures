import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { vendorListHandler } from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import VendorsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) => VendorsPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/vendors (spec M3-02)', () => {
  it('is titled Vendors', () => {
    expect(metadata.title).toBe('Vendors | Turaco Ventures')
  })

  it('reads the tab, filters and page from the URL and drops what it does not know (AC-5)', async () => {
    signInAs('operations')
    const list = vendorListHandler()
    server.use(list.handler)

    renderWithQuery((await open({ tab: 'archived', type: ['hotel', 'spaceship'], page: '2' }))!)

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(0))
    const query = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((params) => params.get('pageSize') === '20')!
    expect(query.getAll('type')).toEqual(['hotel'])
    expect(query.get('archived')).toBe('true')
    expect(query.get('page')).toBe('2')
    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })

  it.each(['admin', 'sales', 'accounts'] as const)('shows the list read only to %s (AC-12)', async (role) => {
    signInAs(role)
    server.use(vendorListHandler().handler)

    renderWithQuery((await open())!)

    expect(screen.getByText('Read only')).toBeInTheDocument()
  })
})
