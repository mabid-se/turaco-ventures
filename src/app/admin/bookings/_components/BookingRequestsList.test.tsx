import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { BOOKING_REQUEST_CHIPS } from '@/lib/booking-request'
import { parseContentList } from '@/lib/content-list'
import {
  adminBooking,
  bookingRequestHandler,
  confirmedBooking,
  listBookingRequestsHandler,
} from '@/test/handlers/booking-requests'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import BookingRequestsList from './BookingRequestsList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
beforeEach(() => window.history.replaceState(null, '', '/admin/bookings'))
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>
const listAnswer =
  (rows = [adminBooking(), confirmedBooking], total = rows.length): Answer =>
  (request) => {
    const query = new URL(request.url).searchParams
    if (query.get('pageSize') === '1') return HttpResponse.json(page([], { pageSize: 1, total: 3 }))
    return HttpResponse.json(page(rows, { total }))
  }

function showList({ search = '', answer = listAnswer(), role = 'admin' as Role } = {}) {
  const list = listBookingRequestsHandler(answer)
  server.use(list.handler, bookingRequestHandler().handler)
  renderWithQuery(
    <BookingRequestsList initial={parseContentList(new URLSearchParams(search), BOOKING_REQUEST_CHIPS)} role={role} />,
  )
  return { list }
}
const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const table = () => screen.getByRole('table', { name: 'Booking requests' })

describe('BookingRequestsList, the list (spec M5-06 AC-2)', () => {
  it('shows the title, the waiting count with the intro and the columns, newest first', async () => {
    const { list } = showList()

    expect(screen.getByRole('heading', { level: 1, name: 'Booking requests' })).toBeInTheDocument()
    expect(await screen.findByText('3 waiting')).toBeInTheDocument()
    expect(
      screen.getByText(
        /newest first\. Customers send these from a trip, hotel or vehicle page; confirm on WhatsApp or by phone, then here\./,
      ),
    ).toBeInTheDocument()
    await screen.findByRole('row', { name: /Bilal Ahmed/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Received', 'Customer', 'Request', 'Dates', 'People', 'Status'])
    expect(listQueries(list.requests).at(-1)?.toString()).toBe('page=1&pageSize=20')
    const pendingCount = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((q) => q.get('pageSize') === '1')
    expect(pendingCount?.getAll('status')).toEqual(['pending'])
  })

  it('shows each row: when, who, what, dates, people and status', async () => {
    showList()

    const bilal = within(await screen.findByRole('row', { name: /Bilal Ahmed/ }))
    expect(bilal.getByText('BR-2026-0012')).toBeInTheDocument()
    expect(bilal.getByText('December 10th, 2026')).toBeInTheDocument()
    expect(bilal.getByText('9:42 AM')).toBeInTheDocument()
    expect(bilal.getByText('+92 321 5550147')).toBeInTheDocument()
    expect(bilal.getByText('Hotel')).toBeInTheDocument()
    expect(bilal.getByText('Lake View Lodge')).toBeInTheDocument()
    expect(bilal.getByText('December 26th to 28th, 2026')).toBeInTheDocument()
    expect(bilal.getByText('4')).toBeInTheDocument()
    expect(bilal.getByText('Pending')).toBeInTheDocument()
    const amna = within(screen.getByRole('row', { name: /Amna Siddiqui/ }))
    expect(amna.getByText('amna@example.com')).toBeInTheDocument()
    expect(amna.getByText('Confirmed')).toBeInTheDocument()
  })

  it('shows cards below 1024 px, and a row or card opens the request in the sheet with its id in the URL (AC-4)', async () => {
    showList()

    await screen.findByRole('row', { name: /Bilal Ahmed/ })
    const cards = within(screen.getByRole('list', { name: 'Booking requests' }))
    expect(cards.getByRole('button', { name: /Bilal Ahmed/ })).toHaveTextContent('Lake View Lodge')
    await userEvent.click(within(table()).getByRole('button', { name: 'Bilal Ahmed' }))

    expect(await screen.findByRole('dialog', { name: /Booking request/ })).toBeInTheDocument()
    expect(window.location.search).toBe('?id=BR-2026-0012')
  })

  it('marks the title "Read only" for accounts (AC-9)', async () => {
    showList({ role: 'accounts' })

    await screen.findByRole('row', { name: /Bilal Ahmed/ })
    expect(within(screen.getByRole('heading', { level: 1 })).getByText('Read only')).toBeInTheDocument()
  })
})

describe('BookingRequestsList, search, chips and pages (spec M5-06 AC-3)', () => {
  it('asks the API for the URL state and keeps each change in the URL', async () => {
    const { list } = showList({ search: 'q=bilal&status=cancelled&statusMode=exclude' })

    await screen.findByRole('row', { name: /Bilal Ahmed/ })
    expect(listQueries(list.requests).at(-1)?.toString()).toBe(
      'page=1&pageSize=20&q=bilal&status=cancelled&statusMode=exclude',
    )
    expect(screen.getByRole('button', { name: 'Status: not Cancelled' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Kind' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Vehicle' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(listQueries(list.requests).at(-1)?.getAll('kind')).toEqual(['vehicle']))
    expect(window.location.search).toBe('?q=bilal&status=cancelled&statusMode=exclude&kind=vehicle')
  })

  it('searches by number, name, email or phone (M9-02 AC-9)', async () => {
    const { list } = showList()

    const search = screen.getByRole('searchbox', { name: 'Search booking requests' })
    expect(search).toHaveAttribute('placeholder', 'Number, name, email or phone')
    await userEvent.type(search, '0321')
    await waitFor(() => expect(listQueries(list.requests).at(-1)?.get('q')).toBe('0321'))
  })

  it('shows the pages with the range', async () => {
    showList({ answer: listAnswer([adminBooking(), confirmedBooking], 8) })

    expect(await screen.findByText(/Showing 1 to 8 of 8/)).toBeInTheDocument()
  })
})

describe('BookingRequestsList, the states (spec M5-06 AC-10)', () => {
  it('says how requests arrive when there are none', async () => {
    showList({ answer: listAnswer([], 0) })

    expect(await screen.findByText('No booking requests yet')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Signed-in customers send them with "Request booking" on a trip, hotel or vehicle page. New ones show here at once.',
      ),
    ).toBeInTheDocument()
  })

  it('shows "No requests match" and clears the filters', async () => {
    const { list } = showList({ search: 'q=zzz', answer: listAnswer([], 0) })

    expect(await screen.findByText('No requests match')).toBeInTheDocument()
    expect(screen.getByText('Try another search, or clear the filters.')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!)
    await waitFor(() => expect(listQueries(list.requests).at(-1)?.toString()).toBe('page=1&pageSize=20'))
  })

  it('says the list could not load and tries again', async () => {
    const { list } = showList({ answer: () => HttpResponse.json({}, { status: 500 }) })

    expect(await screen.findByText('We could not load the booking requests')).toBeInTheDocument()
    const before = list.requests.length
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(before))
  })
})
