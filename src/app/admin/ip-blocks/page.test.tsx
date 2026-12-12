import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ipBlocksHandler, refusedRequestsHandler } from '@/test/handlers/ip-blocks'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import IpBlocksPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const open = (search: Record<string, string | string[]> = {}) => IpBlocksPage({ searchParams: Promise.resolve(search) })
const signInAs = (role: Parameters<typeof staffUser>[0]) =>
  server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/ip-blocks (spec M7-09 AC-1, AC-2)', () => {
  it('is titled Blocked addresses', () => {
    expect(metadata.title).toBe('Blocked addresses | Turaco Ventures')
  })

  it('shows the blocks to an admin, with the filters from the URL', async () => {
    signInAs('admin')
    const list = ipBlocksHandler()
    server.use(list.handler)

    renderWithQuery(await open({ status: 'active' }))

    await waitFor(() => expect(list.requests).toHaveLength(1))
    expect(new URL(list.requests[0]!.url).searchParams.toString()).toBe('page=1&pageSize=20&status=active')
    expect(await screen.findByRole('heading', { level: 1, name: 'Blocked addresses' })).toBeInTheDocument()
  })

  it('opens the Refused requests tab from the URL for the super admin', async () => {
    signInAs('super_admin')
    const list = refusedRequestsHandler()
    server.use(list.handler)

    renderWithQuery(await open({ tab: 'refused', reason: 'turnstile' }))

    await waitFor(() => expect(list.requests).toHaveLength(1))
    expect(new URL(list.requests[0]!.url).searchParams.toString()).toBe('page=1&pageSize=20&reason=turnstile')
  })

  it.each(['sales', 'operations', 'accounts'] as const)('sends %s to /403', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })
})
