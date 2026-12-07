import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import NewDestinationPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/destinations/new (spec M3-03 AC-4, AC-12)', () => {
  it('is titled Add destination', () => {
    expect(metadata.title).toBe('Add destination | Turaco Ventures')
  })

  it.each(['sales', 'accounts'] as const)('sends %s to /403 (M4-10 AC-6)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(NewDestinationPage())).toBe('/403')
  })

  it.each(['super_admin', 'admin', 'operations'] as const)('shows the form to %s (M4-10 AC-2)', async (role) => {
    signInAs(role)

    renderWithQuery((await NewDestinationPage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Add destination' })).toBeInTheDocument()
  })
})
