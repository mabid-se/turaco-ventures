import { screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hotelDetailHandler, KARIM_HOTEL, withoutCost } from '@/test/handlers/admin-hotels'
import { meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import HotelPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

type StaffRole = Parameters<typeof staffUser>[0]
const signInAs = (role: StaffRole) => server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
const open = () => HotelPage({ params: Promise.resolve({ id: KARIM_HOTEL.id }) })
const rooms = () => screen.getByRole('region', { name: 'Room types and rates' })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/hotels/[id] (spec M3-04 AC-10, AC-11)', () => {
  it('is titled Hotel', () => {
    expect(metadata.title).toBe('Hotel | Turaco Ventures')
  })

  it('shows the hotel with Edit and the cost prices to the super admin', async () => {
    signInAs('super_admin')
    server.use(hotelDetailHandler().handler)

    renderWithQuery((await open())!)

    expect(await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
    expect(within(rooms()).getByText('Always · cost PKR 7,000')).toBeInTheDocument()
  })

  it.each(['operations', 'admin'] as const)(
    'shows %s the hotel with Edit, Archive and no cost prices (M4-10 AC-4, AC-5)',
    async (role) => {
      signInAs(role)
      server.use(hotelDetailHandler(() => HttpResponse.json(withoutCost(KARIM_HOTEL))).handler)

      renderWithQuery((await open())!)

      await screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })
      expect(screen.getAllByRole('button', { name: 'Edit details' }).length).toBeGreaterThan(0)
      expect(screen.getByRole('button', { name: 'Archive hotel' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Add room type' })).toBeInTheDocument()
      expect(
        within(within(rooms()).getByRole('list', { name: 'Rates for Deluxe double' })).getByText('Always'),
      ).toBeInTheDocument()
      expect(screen.queryByText(/cost PKR/)).not.toBeInTheDocument()
    },
  )

  it.each(['sales', 'accounts'] as const)('shows the hotel read only to %s (M4-10 AC-6)', async (role) => {
    signInAs(role)
    server.use(hotelDetailHandler(() => HttpResponse.json(withoutCost(KARIM_HOTEL))).handler)

    renderWithQuery((await open())!)

    expect(await screen.findByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit details' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add room type' })).not.toBeInTheDocument()
  })
})
