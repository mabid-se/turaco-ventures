import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BOOKING_ID, bookingRequestHandler, listBookingRequestsHandler } from '@/test/handlers/booking-requests'
import { meHandler, staffUser } from '@/test/handlers/me'
import { listQuotationsHandler } from '@/test/handlers/quotations'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import BookingsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const open = (search: Record<string, string | string[]> = {}) => BookingsPage({ searchParams: Promise.resolve(search) })
beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(meHandler(() => HttpResponse.json(staffUser('operations'))).handler)
})
afterEach(() => setRequestCookie(''))

describe('/admin/bookings (spec M5-06 AC-3)', () => {
  it('is titled Booking requests', () => {
    expect(metadata.title).toBe('Booking requests | Turaco Ventures')
  })

  it('reads the search, chips and page from the URL and drops unknown values', async () => {
    const list = listBookingRequestsHandler()
    server.use(list.handler)

    renderWithQuery(await open({ q: 'amna', status: ['pending', 'lost'], kind: 'trip', page: '2' }))

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
    const query = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((q) => q.get('pageSize') === '20')
    expect(query?.toString()).toBe('page=2&pageSize=20&q=amna&status=pending&kind=trip')
  })

  it('opens the sheet for ?id=', async () => {
    const detail = bookingRequestHandler()
    server.use(listBookingRequestsHandler().handler, detail.handler, listQuotationsHandler().handler)

    renderWithQuery(await open({ id: BOOKING_ID }))

    expect(await screen.findByRole('dialog', { name: /^Booking request/ })).toBeInTheDocument()
    await waitFor(() => expect(detail.requests).toHaveLength(1))
  })
})
