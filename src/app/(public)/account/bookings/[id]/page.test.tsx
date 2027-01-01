import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { apiError, cancelBookingRequestHandler, hunzaRequest, myBookingRequestHandler } from '@/test/handlers/account'
import { customerUser, meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import BookingRequestPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account/bookings/9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

const ID = '9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b'
const params = (id = ID) => ({ params: Promise.resolve({ id }) })

beforeEach(() => {
  setRequestCookie(SESSION_COOKIE)
  server.use(meHandler(() => HttpResponse.json(customerUser)).handler)
})
afterEach(() => {
  setRequestCookie('')
  toast.dismiss()
})

const renderPage = async (id = ID) =>
  renderWithQuery(
    <>
      {(await BookingRequestPage(params(id)))!}
      <Toaster />
    </>,
  )

describe('/account/bookings/[id] (spec M5-05 AC-7 to AC-10)', () => {
  it('is titled "Booking request"', () => {
    expect(metadata.title).toBe('Booking request | Turaco Ventures')
  })

  it('shows the item, dates, people, sent date, quotation, note and what happens next (AC-7)', async () => {
    server.use(myBookingRequestHandler().handler)

    await renderPage()

    const request = within(await screen.findByRole('region', { name: 'Hunza & Attabad Lake in winter' }))
    expect(request.getByText('Trip')).toBeInTheDocument()
    expect(request.getByRole('link', { name: 'See the trip page' })).toHaveAttribute(
      'href',
      '/trips/hunza-attabad-winter',
    )
    expect(request.getByText('December 24th to 28th, 2026')).toBeInTheDocument()
    expect(request.getByText('2')).toBeInTheDocument()
    expect(request.getByText('December 9th, 2026')).toBeInTheDocument()
    expect(request.getByText('Not yet')).toBeInTheDocument()
    expect(request.getByText('Vegetarian meals for one of us, please.')).toBeInTheDocument()
    const next = within(screen.getByRole('region', { name: 'What happens next' }))
    expect(next.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      'Request sentDecember 9th, 2026',
      'We check availabilityHotels, vehicles and the guide for your dates',
      'We confirm on WhatsApp or by phoneWith your quotation and the advance payment',
    ])
    expect(within(screen.getByRole('heading', { level: 1 })).getByText('Pending')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All bookings' })).toHaveAttribute('href', '/account/bookings')
  })

  it('shows the confirmed banner and the quotation link, with no cancel (AC-7)', async () => {
    server.use(
      myBookingRequestHandler(() =>
        HttpResponse.json(hunzaRequest({ status: 'confirmed', quotation: { id: 'q31', number: 'QT-2026-0031' } })),
      ).handler,
    )

    await renderPage()

    await waitFor(() => expect(screen.queryByRole('status', { name: /^Loading/ })).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent(
      'We confirmed this requestYour quotation QT-2026-0031 has the price and the advance payment.',
    )
    expect(screen.getByRole('link', { name: 'QT-2026-0031' })).toHaveAttribute('href', '/account/quotes/QT-2026-0031')
    expect(screen.queryByRole('button', { name: 'Cancel request' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'What happens next' })).not.toBeInTheDocument()
  })

  it('shows who cancelled: us with the reason, or the customer (UI states)', async () => {
    server.use(
      myBookingRequestHandler(() =>
        HttpResponse.json(
          hunzaRequest({
            status: 'cancelled',
            cancelledAt: '2026-12-10T07:00:00.000Z',
            cancelReason: 'The huts at Attabad are full on those dates.',
          }),
        ),
      ).handler,
    )

    await renderPage()

    await waitFor(() => expect(screen.queryByRole('status', { name: /^Loading/ })).not.toBeInTheDocument())
    expect(await screen.findByRole('status')).toHaveTextContent(
      'We cancelled this request on December 10th, 2026"The huts at Attabad are full on those dates."',
    )
  })

  it('asks first, cancels once while "Cancelling…", then says the customer cancelled (AC-8)', async () => {
    let cancelled = false
    server.use(
      myBookingRequestHandler(() =>
        HttpResponse.json(
          cancelled ? hunzaRequest({ status: 'cancelled', cancelledAt: '2026-12-10T08:00:00.000Z' }) : hunzaRequest(),
        ),
      ).handler,
    )
    const { held, release } = holdAnswer()
    const cancel = cancelBookingRequestHandler(async () => {
      await held
      cancelled = true
      return HttpResponse.json(hunzaRequest({ status: 'cancelled', cancelledAt: '2026-12-10T08:00:00.000Z' }))
    })
    server.use(cancel.handler)

    await renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel request' }))

    const confirm = within(await screen.findByRole('alertdialog', { name: 'Cancel this request?' }))
    expect(
      confirm.getByText('We stop working on it. You can send a new request from the trip page any time.'),
    ).toBeInTheDocument()
    expect(confirm.getByRole('button', { name: 'Keep request' })).toBeInTheDocument()
    await userEvent.click(confirm.getByRole('button', { name: 'Cancel request' }))

    expect(await screen.findByRole('button', { name: 'Cancelling…' })).toBeDisabled()
    release()
    expect(await screen.findByText('You cancelled this request on December 10th, 2026')).toBeInTheDocument()
    expect(screen.getByText('Send a new request from the trip page any time.')).toBeInTheDocument()
    expect(cancel.requests).toHaveLength(1)
  })

  it('explains a request staff confirmed meanwhile and reloads it (AC-9)', async () => {
    let confirmed = false
    const detail = myBookingRequestHandler(() =>
      HttpResponse.json(confirmed ? hunzaRequest({ status: 'confirmed' }) : hunzaRequest()),
    )
    server.use(
      detail.handler,
      cancelBookingRequestHandler(() => {
        confirmed = true
        return apiError(409, 'Only pending requests can be cancelled')
      }).handler,
    )

    await renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel request' }))
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancel request' }),
    )

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('This request is already confirmed')
    expect(alert).toHaveTextContent(
      'Only pending requests can be cancelled. To change or cancel a confirmed booking, message us on WhatsApp.',
    )
    expect(await screen.findByText('We confirmed this request')).toBeInTheDocument()
    expect(detail.requests.length).toBeGreaterThan(1)
  })

  it('shows Booking request not found for one that is not theirs (AC-10)', async () => {
    server.use(myBookingRequestHandler(() => apiError(404, 'Booking request not found')).handler)

    await renderPage('not-mine')

    expect(await screen.findByRole('heading', { name: 'Booking request not found' })).toBeInTheDocument()
    expect(
      screen.getByText('This request is not in your account. It may belong to another account, or the link is old.'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'All bookings' }).at(-1)).toHaveAttribute('href', '/account/bookings')
  })

  it('sends staff to their profile', async () => {
    server.use(meHandler(() => HttpResponse.json(staffUser('sales'))).handler)

    expect(await redirectTarget(BookingRequestPage(params()))).toBe('/account/profile')
  })
})
