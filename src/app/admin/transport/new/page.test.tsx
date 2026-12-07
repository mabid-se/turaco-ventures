import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { vehicleVendorsHandler } from '@/test/handlers/admin-vehicles'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import NewVehiclePage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)

beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(vehicleVendorsHandler().handler)
})
afterEach(() => setRequestCookie(''))

describe('/admin/transport/new (spec M3-05 AC-3, AC-9)', () => {
  it('is titled Add vehicle', () => {
    expect(metadata.title).toBe('Add vehicle | Turaco Ventures')
  })

  it.each(['sales', 'accounts'] as const)('sends %s to /403 (M4-10 AC-6)', async (role) => {
    signInAs(role)

    expect(await redirectTarget(NewVehiclePage())).toBe('/403')
  })

  it.each(['super_admin', 'admin', 'operations'] as const)('shows the form to %s (M4-10 AC-2)', async (role) => {
    signInAs(role)

    renderWithQuery((await NewVehiclePage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Add vehicle' })).toBeInTheDocument()
  })
})
