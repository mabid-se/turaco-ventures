import { screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { meHandler, staffUser } from '@/test/handlers/me'
import {
  bankAccountsHandler,
  hotelOptionsHandler,
  KARIM,
  vehicleOptionsHandler,
  vendorDetailHandler,
} from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import VendorPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => VendorPage({ params: Promise.resolve({ id: KARIM.id }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/vendors/[id] (spec M3-02 AC-9, AC-12)', () => {
  it('is titled Vendor', () => {
    expect(metadata.title).toBe('Vendor | Turaco Ventures')
  })

  it('shows the vendor with Edit to operations', async () => {
    signInAs('operations')
    server.use(vendorDetailHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
  })

  it.each(['admin', 'sales', 'accounts'] as const)('shows the vendor read only to %s', async (role) => {
    signInAs(role)
    server.use(vendorDetailHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })).toBeInTheDocument()
    expect(screen.getByText('Read only')).toBeInTheDocument()
  })

  it.each([
    ['accounts', true],
    ['super_admin', true],
    ['operations', false],
  ] as const)('shows %s the bank accounts, with Edit: %s (spec M3-02b AC-10)', async (role, canEditAccounts) => {
    signInAs(role)
    server.use(
      vendorDetailHandler().handler,
      bankAccountsHandler().handler,
      hotelOptionsHandler().handler,
      vehicleOptionsHandler().handler,
    )

    renderWithQuery((await open())!)

    const card = await screen.findByRole('region', { name: 'Bank accounts and wallets' })
    expect(await within(card).findByText('Meezan Bank')).toBeInTheDocument()
    expect(within(card).queryAllByRole('button', { name: 'Edit bank accounts and wallets' }).length > 0).toBe(
      canEditAccounts,
    )
  })

  it.each(['admin', 'sales'] as const)('never shows %s the bank accounts (spec M3-02b AC-10)', async (role) => {
    signInAs(role)
    server.use(vendorDetailHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Bank accounts and wallets' })).not.toBeInTheDocument()
  })
})
