import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hotelDestinationsHandler, hotelVendorsHandler } from '@/test/handlers/admin-hotels'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import NewHotelPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)

beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(hotelDestinationsHandler().handler, hotelVendorsHandler().handler)
})
afterEach(() => setRequestCookie(''))

describe('/admin/hotels/new (spec M3-04 AC-3, AC-11)', () => {
  it('is titled Add hotel', () => {
    expect(metadata.title).toBe('Add hotel | Turaco Ventures')
  })

  it.each(['sales', 'accounts'] as const)('sends %s to /403 (M4-10 AC-6)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(NewHotelPage())).toBe('/403')
  })

  it.each(['super_admin', 'admin', 'operations'] as const)('shows the form to %s (M4-10 AC-2)', async (role) => {
    signInAs(role)

    renderWithQuery((await NewHotelPage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Add hotel' })).toBeInTheDocument()
  })
})
