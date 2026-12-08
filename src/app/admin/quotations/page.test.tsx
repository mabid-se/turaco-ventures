import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { listQuotationsHandler } from '@/test/handlers/quotations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import QuotationsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) =>
  QuotationsPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/quotations (spec M4-11)', () => {
  it('is titled Quotations and kept out of search engines by the admin layout', () => {
    expect(metadata.title).toBe('Quotations | Turaco Ventures')
  })

  it('reads the search, chips and page from the URL, drops unknown values and never asks for archived (AC-2)', async () => {
    signInAs('admin')
    const list = listQuotationsHandler()
    server.use(list.handler)

    renderWithQuery(await open({ tab: 'archived', status: ['sent', 'lost'], type: 'hotel', page: '2' }))

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(0))
    const query = new URL(list.requests[0]!.url).searchParams
    expect(query.getAll('status')).toEqual(['sent'])
    expect(query.getAll('type')).toEqual(['hotel'])
    expect(query.get('page')).toBe('2')
    expect(query.has('archived')).toBe(false)
    expect(list.requests).toHaveLength(1)
  })

  it.each(['operations', 'accounts'] as const)('opens the list read only to %s (AC-10)', async (role) => {
    signInAs(role)
    server.use(listQuotationsHandler().handler)

    renderWithQuery(await open())

    expect(screen.getByRole('heading', { level: 1, name: 'Quotations' })).toBeInTheDocument()
    expect(screen.getByText('Read only')).toBeInTheDocument()
  })
})
