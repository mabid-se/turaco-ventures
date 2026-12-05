import { screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { PRADO, vehicleDetailHandler, withoutVehicleCost } from '@/test/handlers/admin-vehicles'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import VehiclePage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => VehiclePage({ params: Promise.resolve({ id: PRADO.id }) })
const rates = () => within(screen.getByRole('region', { name: 'Day rates' }))

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/transport/[id] (spec M3-05 AC-6, AC-8, AC-9)', () => {
  it('is titled Vehicle', () => {
    expect(metadata.title).toBe('Vehicle | Turaco Ventures')
  })

  it('shows the vehicle with Edit and the cost prices to the super admin', async () => {
    signInAs('super_admin')
    server.use(vehicleDetailHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Toyota Prado' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
    expect(rates().getByText('Always · cost PKR 14,000')).toBeInTheDocument()
  })

  it('shows operations the vehicle with Edit and no cost prices', async () => {
    signInAs('operations')
    server.use(vehicleDetailHandler(() => HttpResponse.json(withoutVehicleCost(PRADO))).handler)

    renderWithQuery((await open())!)

    await screen.findByRole('heading', { level: 1, name: 'Toyota Prado' })
    expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
    expect(rates().getByText('Always')).toBeInTheDocument()
    expect(screen.queryByText(/cost PKR/)).not.toBeInTheDocument()
  })

  it.each(['admin', 'sales', 'accounts'] as const)('shows the vehicle read only to %s', async (role) => {
    signInAs(role)
    server.use(vehicleDetailHandler(() => HttpResponse.json(withoutVehicleCost(PRADO))).handler)

    renderWithQuery((await open())!)

    expect(await screen.findByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add day rate' })).not.toBeInTheDocument()
  })
})
