import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { visitsHandler } from '@/test/handlers/visits'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import VisitorsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const open = (search: Record<string, string | string[]> = {}) => VisitorsPage({ searchParams: Promise.resolve(search) })
const signInAs = (role: Parameters<typeof staffUser>[0]) =>
  server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/visitors (spec M7-08 AC-1, AC-3)', () => {
  it('is titled Visitors', () => {
    expect(metadata.title).toBe('Visitors | Turaco Ventures')
  })

  it('lists the visits for an admin, with the filters from the URL', async () => {
    signInAs('admin')
    const list = visitsHandler()
    server.use(list.handler)

    renderWithQuery(await open({ visitor: 'guest', bots: 'true' }))

    await waitFor(() => expect(list.requests).toHaveLength(1))
    expect(new URL(list.requests[0]!.url).searchParams.toString()).toBe(
      'page=1&pageSize=20&visitor=guest&includeBots=true',
    )
    expect(await screen.findByRole('heading', { level: 1, name: 'Visitors' })).toBeInTheDocument()
  })

  it.each(['sales', 'operations', 'accounts'] as const)('sends %s to /403', async (role) => {
    signInAs(role)

    expect(await redirectTarget(open())).toBe('/403')
  })
})
