import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import {
  adminBooking,
  type AdminBookingRequest,
  BOOKING_ID,
  bookingRequestHandler,
  confirmedBooking,
  updateBookingRequestHandler,
} from '@/test/handlers/booking-requests'
import { listQuotationsHandler, quotationRow } from '@/test/handlers/quotations'
import { page } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import BookingRequestSheet from './BookingRequestSheet'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
afterEach(() => toast.dismiss())

const QT31 = quotationRow({ id: 'q31', number: 'QT-2026-0031', status: 'sent' })
const onClose = vi.fn()

function openSheet({
  request = adminBooking() as AdminBookingRequest,
  role = 'admin' as Role,
  quotations = [QT31],
} = {}) {
  let shown = request
  const detail = bookingRequestHandler(() => HttpResponse.json(shown))
  const pick = listQuotationsHandler(() => HttpResponse.json(page(quotations)))
  server.use(detail.handler, pick.handler)
  renderWithQuery(
    <>
      <BookingRequestSheet id={BOOKING_ID} role={role} onClose={onClose} />
      <Toaster />
    </>,
  )
  return { detail, pick, show: (next: AdminBookingRequest) => (shown = next) }
}
const sheet = () => screen.findByRole('dialog', { name: /^Booking request/ })
const bodyOf = async (requests: Request[]) => Promise.all(requests.map((request) => request.json()))

describe('BookingRequestSheet, the request (spec M5-06 AC-4)', () => {
  it('shows status, received, item, customer, dates, people, note and "No changes yet."', async () => {
    openSheet()

    const view = within(await sheet())
    expect(await view.findByText('Received December 10th, 2026, 9:42 AM')).toBeInTheDocument()
    expect(view.getByText('BR-2026-0012')).toBeInTheDocument()
    expect(view.getByText('Pending')).toBeInTheDocument()
    expect(view.getByText('Hotel')).toBeInTheDocument()
    expect(view.getByText('Lake View Lodge')).toBeInTheDocument()
    expect(view.getByRole('link', { name: 'Open the public page' })).toHaveAttribute('href', '/hotels')
    expect(view.getByText('Bilal Ahmed')).toBeInTheDocument()
    expect(view.getByText('bilal@example.com')).toBeInTheDocument()
    expect(view.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('923215550147'),
    )
    expect(view.getByRole('link', { name: 'Call' })).toHaveAttribute('href', 'tel:+923215550147')
    expect(view.getByText('December 26th to 28th, 2026')).toBeInTheDocument()
    expect(view.getByText('4')).toBeInTheDocument()
    expect(view.getByText('Two rooms next to each other, please.')).toBeInTheDocument()
    expect(view.getByText('No changes yet.')).toBeInTheDocument()
  })

  it('names the last change and links the trip page', async () => {
    openSheet({ request: confirmedBooking })

    const view = within(await sheet())
    expect(await view.findByText('Last change by Sana Malik, November 19th, 2026')).toBeInTheDocument()
    expect(view.getByRole('link', { name: 'Open the public page' })).toHaveAttribute(
      'href',
      '/trips/murree-nathia-gali',
    )
    expect(view.queryByRole('button', { name: 'Confirm request' })).not.toBeInTheDocument()
    expect(view.getByRole('button', { name: 'Cancel request' })).toBeInTheDocument()
  })

  it.each([
    [
      {
        cancelReason: 'The camp closes for winter on November 15th.',
        updatedBy: { id: 's', name: 'Sana Malik', image: null },
      },
      'Cancelled by Sana Malik on November 6th, 2026The customer sees this reason: "The camp closes for winter on November 15th."',
    ],
    [{ cancelReason: null }, 'The customer cancelled this request on November 6th, 2026.'],
  ])('shows who cancelled, with no actions (UI states)', async (overrides, banner) => {
    openSheet({ request: adminBooking({ status: 'cancelled', cancelledAt: '2026-11-06T07:00:00.000Z', ...overrides }) })

    const view = within(await sheet())
    await waitFor(() => expect(view.queryByRole('status', { name: /^Loading/ })).not.toBeInTheDocument())
    expect(await view.findByRole('status')).toHaveTextContent(banner)
    expect(view.queryByRole('button', { name: /Confirm request|Cancel request/ })).not.toBeInTheDocument()
  })

  it('says "Booking request not found" with Close for a 404', async () => {
    server.use(bookingRequestHandler(() => apiError(404, 'Booking request not found')).handler)
    renderWithQuery(<BookingRequestSheet id="gone" role="admin" onClose={onClose} />)

    const view = within(await screen.findByRole('dialog'))
    expect(await view.findByText('Booking request not found')).toBeInTheDocument()
    await userEvent.click(view.getAllByRole('button', { name: 'Close' })[0]!)
    expect(onClose).toHaveBeenCalled()
  })
})

describe('BookingRequestSheet, changes (spec M5-06 AC-5 to AC-8)', () => {
  it('confirms once while "Saving…" with the toast (AC-5)', async () => {
    const { held, release } = holdAnswer()
    openSheet()
    const update = updateBookingRequestHandler(async () => {
      await held
      return HttpResponse.json(adminBooking({ status: 'confirmed' }))
    })
    server.use(update.handler)

    await userEvent.click(await within(await sheet()).findByRole('button', { name: 'Confirm request' }))
    expect(await screen.findByRole('button', { name: 'Saving…' })).toBeDisabled()
    release()

    expect(await screen.findByText('Request confirmed')).toBeInTheDocument()
    expect(screen.getByText('The customer sees it on My bookings.')).toBeInTheDocument()
    expect(await bodyOf(update.requests)).toEqual([{ status: 'confirmed' }])
  })

  it('asks for a reason of 5 to 300 characters, keeps it or cancels with it (AC-6)', async () => {
    openSheet()
    const update = updateBookingRequestHandler()
    server.use(update.handler)
    const view = within(await sheet())

    await userEvent.click(await view.findByRole('button', { name: 'Cancel request' }))
    await userEvent.click(view.getByRole('button', { name: 'Keep it' }))
    expect(view.queryByLabelText('Why are we cancelling? The customer sees this.')).not.toBeInTheDocument()

    await userEvent.click(view.getByRole('button', { name: 'Cancel request' }))
    const reason = view.getByLabelText('Why are we cancelling? The customer sees this.')
    await userEvent.type(reason, 'Full')
    await userEvent.click(view.getByRole('button', { name: 'Cancel request' }))
    expect(await view.findByText('Write a reason of 5 to 300 characters.')).toBeInTheDocument()
    expect(update.requests).toHaveLength(0)

    await userEvent.type(reason, ' on those dates')
    await userEvent.click(view.getByRole('button', { name: 'Cancel request' }))
    expect(await screen.findByText('Request cancelled')).toBeInTheDocument()
    expect(await bodyOf(update.requests)).toEqual([{ status: 'cancelled', cancelReason: 'Full on those dates' }])
  })

  it("links one of the customer's quotations at once, then unlinks it (AC-7)", async () => {
    const { pick, show } = openSheet()
    const update = updateBookingRequestHandler(async (request) => {
      const body = (await request.json()) as { quotationId: string | null }
      const next = adminBooking({ quotation: body.quotationId ? { id: 'q31', number: 'QT-2026-0031' } : null })
      show(next)
      return HttpResponse.json(next)
    })
    server.use(update.handler)
    const view = within(await sheet())

    const linkPart = within(await view.findByRole('region', { name: 'Link a quotation' }))
    expect(linkPart.getByText("Picking one links it at once. Only this customer's quotations fit.")).toBeInTheDocument()
    await userEvent.type(linkPart.getByRole('searchbox', { name: 'Search by number or name' }), '0031')
    await waitFor(() => expect(new URL(pick.requests.at(-1)!.url).searchParams.get('q')).toBe('0031'))
    expect(new URL(pick.requests.at(-1)!.url).searchParams.get('customerId')).toBe('c-bilal')
    await userEvent.click(await linkPart.findByRole('button', { name: /QT-2026-0031/ }))

    await userEvent.click(await linkPart.findByRole('button', { name: 'Unlink' }))
    await waitFor(() => expect(update.requests).toHaveLength(2))
    expect(await bodyOf(update.requests)).toEqual([{ quotationId: 'q31' }, { quotationId: null }])
  })

  it('says the customer has no quotations yet (UI states)', async () => {
    openSheet({ quotations: [] })

    expect(
      await within(await sheet()).findByText('No quotations for Bilal Ahmed yet. A quotation starts from a lead.'),
    ).toBeInTheDocument()
  })

  it('explains a 409 with the status it now has and reloads the request (AC-8)', async () => {
    const { detail, show } = openSheet()
    server.use(
      updateBookingRequestHandler(() => {
        show(adminBooking({ status: 'confirmed' }))
        return apiError(409, 'Already changed')
      }).handler,
    )

    await userEvent.click(await within(await sheet()).findByRole('button', { name: 'Confirm request' }))

    expect(
      await screen.findByText('This request is already confirmed. Close and open it again to see the latest.'),
    ).toBeInTheDocument()
    expect(detail.requests.length).toBeGreaterThan(1)
  })

  it.each([
    [422, 'This quotation belongs to another customer'],
    [404, 'Quotation not found'],
    [500, 'We could not reach the server. Please try again in a minute.'],
  ])('explains a %i when linking (AC-8, error behavior)', async (status, line) => {
    openSheet()
    server.use(updateBookingRequestHandler(() => apiError(status, 'Refused')).handler)
    const linkPart = within(await within(await sheet()).findByRole('region', { name: 'Link a quotation' }))

    await userEvent.click(await linkPart.findByRole('button', { name: /QT-2026-0031/ }))

    expect(await screen.findByText(line)).toBeInTheDocument()
  })
})

describe('BookingRequestSheet, read only (spec M5-06 AC-9)', () => {
  it('shows accounts the request and its quotation without any control', async () => {
    const { pick } = openSheet({ request: confirmedBooking, role: 'accounts' })

    const view = within(await sheet())
    expect(await view.findByText('QT-2026-0019')).toBeInTheDocument()
    expect(view.queryByRole('button', { name: /Confirm request|Cancel request|Unlink/ })).not.toBeInTheDocument()
    expect(view.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(pick.requests).toHaveLength(0)
  })
})
