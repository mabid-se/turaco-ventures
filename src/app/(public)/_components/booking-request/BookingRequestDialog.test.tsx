import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apiError, createBookingRequestHandler } from '@/test/handlers/account'
import type { Me } from '@/hooks/use-me'
import { customerUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import BookingRequestDialog, { type BookingItem } from './BookingRequestDialog'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T08:00:00Z'))
})
afterEach(() => vi.useRealTimers())

const NARAN: BookingItem = {
  kind: 'trip',
  id: 't1',
  name: 'Naran, Kaghan & Babusar Top',
  line: '3 days, 2 nights · from Islamabad · PKR 16,500 per person',
}
const amna = { ...customerUser, phone: '+923001234567' }

const renderDialog = async (item: BookingItem = NARAN, user: Pick<Me, 'name' | 'phone' | 'email'> = amna) => {
  const view = renderWithQuery(<BookingRequestDialog item={item} user={user} open onOpenChange={vi.fn()} />)
  // The form's code loads when the dialog opens (spec M7-02 AC-6), so it appears a moment later.
  await screen.findByRole('button', { name: 'Send request' }, { timeout: 5000 })
  return view
}

const pickStart = async (day = /December 24th, 2026/) => {
  const field = screen.getByRole('button', { name: /^(Departure date|Check-in|From)$/ })
  await userEvent.click(field)
  await userEvent.click(
    within(await screen.findByRole('dialog', { name: /^Choose the/ })).getByRole('button', { name: day }),
  )
}

describe('BookingRequestDialog (spec M5-05 AC-2 to AC-5)', () => {
  it('shows the item, the trip date labels, who we reply to and "No payment now" (AC-2)', async () => {
    await renderDialog()

    const dialog = within(screen.getByRole('dialog', { name: 'Request a booking' }))
    expect(
      dialog.getByText('Choose your dates. We check availability and confirm on WhatsApp or by phone.'),
    ).toBeInTheDocument()
    expect(dialog.getByText('Naran, Kaghan & Babusar Top')).toBeInTheDocument()
    expect(dialog.getByText('3 days, 2 nights · from Islamabad · PKR 16,500 per person')).toBeInTheDocument()
    expect(dialog.getByRole('button', { name: 'Departure date' })).toBeInTheDocument()
    expect(dialog.getByRole('button', { name: 'Return date (optional)' })).toBeInTheDocument()
    expect(dialog.getByLabelText('People')).toHaveValue(1)
    expect(dialog.getByText('Everyone travelling, children too. Up to 50.')).toBeInTheDocument()
    expect(dialog.getByLabelText('Anything we should know? (optional)')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Request a booking' })).toHaveTextContent(
      'We reply to Amna Siddiqui on +92 300 1234567. Change in your profile',
    )
    expect(dialog.getByRole('link', { name: 'Change in your profile' })).toHaveAttribute('href', '/account/profile')
    expect(dialog.getByText('No payment now')).toBeInTheDocument()
  })

  it('is a card with a gap around it on phones (spec M9-06 AC-2)', async () => {
    await renderDialog()

    const dialog = screen.getByRole('dialog', { name: 'Request a booking' })
    expect(dialog).toHaveClass('inset-x-4', 'bottom-4', 'rounded-2xl', 'max-h-viewport-lg')
    expect(dialog).not.toHaveClass('rounded-b-none')
  })

  it.each([
    ['hotel', 'Check-in', 'Check-out (optional)'],
    ['vehicle', 'From', 'To (optional)'],
  ] as const)('names the dates for a %s (UI states)', async (kind, start, end) => {
    await renderDialog({ ...NARAN, kind })

    expect(screen.getByRole('button', { name: start })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: end })).toBeInTheDocument()
  })

  it('says we reply by email when there is no phone, and still sends (Q1 A)', async () => {
    await renderDialog(NARAN, { ...customerUser, phone: null })

    expect(screen.getByRole('dialog', { name: 'Request a booking' })).toHaveTextContent(
      'We reply by email to amna.siddiqui@example.com. Add a phone in your profile for a faster answer.',
    )
    expect(screen.getByRole('button', { name: 'Send request' })).toBeEnabled()
  })

  it('shows the field errors and sends nothing (AC-3)', async () => {
    const create = createBookingRequestHandler()
    server.use(create.handler)
    await renderDialog()

    await userEvent.clear(screen.getByLabelText('People'))
    await userEvent.type(screen.getByLabelText('People'), '60')
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))

    expect(await screen.findByText('Choose a start date')).toBeInTheDocument()
    expect(screen.getByText('Enter 1 to 50 people')).toBeInTheDocument()
    expect(screen.getByLabelText('People')).toHaveAttribute('aria-invalid', 'true')
    expect(create.bodies).toHaveLength(0)
  })

  it('sends once while "Sending…", then says we got it with a way to My bookings (AC-4)', async () => {
    const { held, release } = holdAnswer()
    const create = createBookingRequestHandler(async () => {
      await held
      return HttpResponse.json({}, { status: 201 })
    })
    server.use(create.handler)
    await renderDialog()

    await pickStart()
    await userEvent.clear(screen.getByLabelText('People'))
    await userEvent.type(screen.getByLabelText('People'), '2')
    await userEvent.type(screen.getByLabelText('Anything we should know? (optional)'), 'Vegetarian meals')
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))

    expect(await screen.findByRole('button', { name: 'Sending…' })).toBeDisabled()
    release()
    expect(await screen.findByRole('heading', { name: 'We got your request' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'We check availability and confirm on WhatsApp or by phone, usually within a day. Follow it in My bookings.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See my bookings' })).toHaveAttribute('href', '/account/bookings')
    expect(within(screen.getByRole('status')).getByRole('button', { name: 'Close' })).toBeInTheDocument()
    expect(create.bodies).toEqual([
      { tripId: 't1', travelStartDate: '2026-12-24', people: 2, notes: 'Vegetarian meals' },
    ])
  })

  it('says a request is already pending on 409 (AC-5)', async () => {
    server.use(createBookingRequestHandler(() => apiError(409, 'You already have a pending request')).handler)
    await renderDialog()

    await pickStart()
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))

    expect(
      await screen.findByRole('heading', { name: 'You already have a pending request for this' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See my bookings' })).toHaveAttribute('href', '/account/bookings')
    expect(screen.getByRole('link', { name: 'WhatsApp us' })).toHaveAttribute('href', expect.stringContaining('wa.me'))
  })

  it.each([
    [429, 'Too many requests. Please wait a minute and try again, or message us on WhatsApp.'],
    [500, 'We could not reach the server. Please try again in a minute, or message us on WhatsApp.'],
    [404, 'This trip is no longer available. Message us on WhatsApp.'],
  ])('keeps the form and explains a %i (AC-5, error behavior)', async (status, line) => {
    server.use(createBookingRequestHandler(() => apiError(status)).handler)
    await renderDialog()

    await pickStart()
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(line)
    expect(screen.getByRole('button', { name: 'Departure date' })).toHaveTextContent('December 24th, 2026')
  })

  it('puts API field errors under their fields (AC-3)', async () => {
    server.use(
      createBookingRequestHandler(() =>
        HttpResponse.json(
          {
            statusCode: 400,
            message: 'Invalid',
            errors: [{ field: 'people', message: 'Too many people for this trip' }],
          },
          { status: 400 },
        ),
      ).handler,
    )
    await renderDialog()

    await pickStart()
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }))

    expect(await screen.findByText('Too many people for this trip')).toBeInTheDocument()
  })
})
