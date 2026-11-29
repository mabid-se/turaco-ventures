import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { invitesHandler, staffListHandler } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import StaffPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = (search: Record<string, string | string[]> = {}) => StaffPage({ searchParams: Promise.resolve(search) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/staff (spec M2-06)', () => {
  it('is titled Staff', () => {
    expect(metadata.title).toBe('Staff | Turaco Ventures')
  })

  it.each(['admin', 'sales', 'operations', 'accounts'] as const)('sends %s to /403 (AC-1)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })

  it('reads the tab, filters and page from the URL and drops what it does not know (AC-4)', async () => {
    signInAs('super_admin')
    const staff = staffListHandler()
    const invites = invitesHandler()
    server.use(staff.handler, invites.handler)

    renderWithQuery((await open({ tab: 'staff', role: ['sales', 'customer'], status: 'gone', page: '2' }))!)

    await waitFor(() => expect(staff.requests.length).toBeGreaterThan(0))
    const list = staff.requests
      .map((request) => new URL(request.url).searchParams)
      .find((query) => query.get('pageSize') === '20')!
    expect(list.getAll('role')).toEqual(['sales'])
    expect(list.getAll('status')).toEqual([])
    expect(list.get('page')).toBe('2')
    expect(screen.getByRole('tab', { name: /^Staff/ })).toHaveAttribute('aria-selected', 'true')
  })
})
