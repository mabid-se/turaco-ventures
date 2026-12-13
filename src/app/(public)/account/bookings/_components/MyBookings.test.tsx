import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { hunzaRequest, myBookingRequestsHandler, serverError } from '@/test/handlers/account'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import MyBookings from './MyBookings'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), usePathname: () => '/account/bookings' }))
const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace: vi.fn(), refresh: vi.fn() } as unknown as ReturnType<
    typeof useRouter
  >)
})

const CONFIRMED = hunzaRequest({
  id: 'r2',
  status: 'confirmed',
  item: { id: 'i2', slug: 'murree', name: 'Murree & Nathia Gali winter getaway', coverImageUrl: null },
  travelStartDate: '2026-12-18',
  travelEndDate: '2026-12-20',
  people: 3,
  quotation: { id: 'q19', number: 'QT-2026-0019' },
  createdAt: '2026-11-18T09:00:00.000Z',
})
const VEHICLE = hunzaRequest({
  id: 'r3',
  status: 'cancelled',
  kind: 'vehicle',
  item: { id: 'i3', slug: 'hiace', name: 'Toyota Hiace Grand Cabin', coverImageUrl: null },
  travelEndDate: null,
})
const ALL = [hunzaRequest(), CONFIRMED, VEHICLE]
const COUNTS = { pending: 1, confirmed: 1, cancelled: 1 } as Record<string, number>

/** Answers the list and the chip counts (pageSize 1 per status), as the API would. */
const bookings = (rows = ALL, counts = COUNTS) =>
  myBookingRequestsHandler((request) => {
    const query = new URL(request.url).searchParams
    const status = query.get('status')
    if (query.get('pageSize') === '1') {
      return HttpResponse.json(page([], { pageSize: 1, total: status ? (counts[status] ?? 0) : rows.length }))
    }
    return HttpResponse.json(page(rows.filter((row) => !status || row.status === status)))
  })

describe('MyBookings (spec M5-05 AC-6, AC-10)', () => {
  it('shows the status chips with counts and a row per request, newest first (AC-6)', async () => {
    server.use(bookings().handler)

    renderWithQuery(<MyBookings status={null} page={1} />)

    const chips = within(await screen.findByRole('group', { name: 'Status' }))
    expect(await chips.findByRole('button', { name: 'All 3' })).toHaveAttribute('aria-pressed', 'true')
    expect(chips.getByRole('button', { name: 'Pending 1' })).toHaveAttribute('aria-pressed', 'false')
    expect(chips.getByRole('button', { name: 'Confirmed 1' })).toBeInTheDocument()
    expect(chips.getByRole('button', { name: 'Cancelled 1' })).toBeInTheDocument()
    const rows = within(screen.getByRole('list', { name: 'Your booking requests' })).getAllByRole('link')
    expect(rows[0]).toHaveAttribute('href', '/account/bookings/9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b')
    expect(rows[0]).toHaveTextContent(
      'TripPendingHunza & Attabad Lake in winterDecember 24th to 28th, 2026 · 2 peopleSent December 9th, 2026',
    )
    expect(rows[1]).toHaveTextContent('Confirmed')
    expect(rows[1]).toHaveTextContent('Sent November 18th, 2026 · QT-2026-0019')
    expect(rows[2]).toHaveTextContent('VehicleCancelledToyota Hiace Grand CabinDecember 24th, 2026 · 2 people')
  })

  it('filters by status through the URL and asks the API for that status (AC-6)', async () => {
    const list = bookings()
    server.use(list.handler)

    renderWithQuery(<MyBookings status="confirmed" page={1} />)

    expect(await screen.findByRole('button', { name: 'Confirmed 1' })).toHaveAttribute('aria-pressed', 'true')
    const rows = within(await screen.findByRole('list', { name: 'Your booking requests' })).getAllByRole('link')
    expect(rows).toHaveLength(1)
    const listQuery = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((q) => q.get('pageSize') === '20')
    expect(listQuery?.get('status')).toBe('confirmed')
    await userEvent.click(screen.getByRole('button', { name: 'Pending 1' }))
    expect(push).toHaveBeenCalledWith('/account/bookings?status=pending')
    await userEvent.click(screen.getByRole('button', { name: 'All 3' }))
    expect(push).toHaveBeenCalledWith('/account/bookings')
  })

  it('says so when a chip has no requests (AC-10)', async () => {
    server.use(bookings([hunzaRequest()], { pending: 1, confirmed: 0, cancelled: 0 }).handler)

    renderWithQuery(<MyBookings status="cancelled" page={1} />)

    expect(await screen.findByText('No requests with this status.')).toBeInTheDocument()
  })

  it('explains how to send a first request when there are none (AC-10)', async () => {
    server.use(bookings([], { pending: 0, confirmed: 0, cancelled: 0 }).handler)

    renderWithQuery(<MyBookings status={null} page={1} />)

    expect(await screen.findByRole('heading', { name: 'No booking requests yet' })).toBeInTheDocument()
    expect(
      screen.getByText('On a trip, hotel or vehicle page, choose "Request booking". Your requests show up here.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse trips' })).toHaveAttribute('href', '/trips')
    expect(screen.queryByRole('group', { name: 'Status' })).not.toBeInTheDocument()
  })

  it('shows skeletons while loading, then an error with Try again that asks again (AC-10)', async () => {
    let fail = true
    server.use(
      myBookingRequestsHandler(async (request) => {
        if (fail) return serverError()
        const query = new URL(request.url).searchParams
        if (query.get('pageSize') === '1') return HttpResponse.json(page([], { pageSize: 1, total: 3 }))
        return HttpResponse.json(page(ALL))
      }).handler,
    )

    renderWithQuery(<MyBookings status={null} page={1} />)

    expect(screen.getByRole('status', { name: 'Loading your bookings' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load your bookings')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('list', { name: 'Your booking requests' })).toBeInTheDocument()
  })
})
