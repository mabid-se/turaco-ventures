import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { tripListHandler } from '@/test/handlers/admin-trips'
import { meHandler, staffUser } from '@/test/handlers/me'
import { acceptedQuotationsHandler } from '@/test/handlers/accepted-quotations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import NewTripRunPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)

beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(acceptedQuotationsHandler().handler, tripListHandler().handler)
})
afterEach(() => setRequestCookie(''))

describe('/admin/trip-runs/new (spec M6-01 AC-4, AC-11)', () => {
  it('is titled New trip run', () => {
    expect(metadata.title).toBe('New trip run | Turaco Ventures')
  })

  it.each(['admin', 'sales', 'accounts'] as const)('sends %s to /403', async (role) => {
    signInAs(role)

    expect(await redirectTarget(NewTripRunPage())).toBe('/403')
  })

  it.each(['super_admin', 'operations'] as const)('shows the form to %s', async (role) => {
    signInAs(role)

    renderWithQuery((await NewTripRunPage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'New trip run' })).toBeInTheDocument()
  })
})
