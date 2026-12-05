import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { tripDetailKey } from '@/hooks/use-admin-trips'
import type { TripDetail } from '@/lib/trips-admin'
import { createDepartureHandler, updateDepartureHandler } from '@/test/handlers/admin-trip-content'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import Departures from './Departures'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))

beforeEach(() => {
  // Today in Pakistan is Saturday, December 5th, 2026.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-05T09:00:00.000Z') })
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

function showDepartures(trip: TripDetail = NARAN_TRIP, canEdit = true) {
  const view = renderWithQuery(
    <>
      <Departures trip={trip} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  view.client.setQueryData(tripDetailKey(trip.id), trip)
  return view
}

const card = () => within(screen.getByRole('region', { name: 'Departures' }))
const rows = () => within(card().getByRole('list', { name: 'Departures, by date' })).getAllByRole('listitem')

async function pickDate(dialog: HTMLElement, day: RegExp) {
  await userEvent.click(within(dialog).getByRole('button', { name: 'Start date' }))
  const calendar = await screen.findByRole('dialog', { name: 'Choose the start date' })
  await userEvent.click(within(calendar).getByRole('button', { name: day }))
}

describe('Departures, the card (spec M3-07 AC-7, AC-10, AC-11)', () => {
  it('lists every departure by date with its days, seats, price and status', () => {
    showDepartures({ ...NARAN_TRIP, departures: [...NARAN_TRIP.departures].reverse() })

    expect(rows()).toHaveLength(4)
    const past = rows()[0]!
    expect(within(past).getByText('October 1st, 2026 · Thursday to Saturday')).toBeInTheDocument()
    expect(within(past).getByText('25 of 25 taken')).toBeInTheDocument()
    expect(within(past).getByText('PKR 16,500 (base)')).toBeInTheDocument()
    expect(within(past).getByText('Completed')).toBeInTheDocument()
    expect(within(rows()[1]!).getByText('Cancelled')).toBeInTheDocument()
    expect(within(rows()[3]!).getByText('PKR 18,000 Own price')).toBeInTheDocument()
    expect(within(rows()[3]!).getByText('Scheduled')).toBeInTheDocument()
  })

  it('says a flexible trip has no fixed departures, hides "Add departure" and keeps older dates', () => {
    showDepartures({ ...NARAN_TRIP, type: 'flexible' })

    expect(
      card().getByText(
        'A flexible trip has no fixed departures. Change the trip type to Scheduled or Both in Details to add dates.',
      ),
    ).toBeInTheDocument()
    expect(card().queryByRole('button', { name: 'Add departure' })).not.toBeInTheDocument()
    expect(rows()).toHaveLength(4)
  })

  it('shows no Add or Change for read-only roles', () => {
    showDepartures(NARAN_TRIP, false)

    expect(rows()).toHaveLength(4)
    expect(card().queryByRole('button', { name: /Add departure|^Change the/ })).not.toBeInTheDocument()
  })

  it('says there are no departures yet', () => {
    showDepartures({ ...NARAN_TRIP, departures: [] })

    expect(card().getByText('No departures yet. Add the dates people can join.')).toBeInTheDocument()
    expect(card().getByRole('button', { name: 'Add departure' })).toBeInTheDocument()
  })
})

describe('Departures, the dialog (spec M3-07 AC-8, AC-9)', () => {
  it('adds a departure from today or later, says when it ends, and toasts', async () => {
    const create = createDepartureHandler()
    server.use(create.handler)
    const { client } = showDepartures()

    await userEvent.click(card().getByRole('button', { name: 'Add departure' }))
    const dialog = await screen.findByRole('dialog', { name: 'Add departure' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save departure' }))
    expect(await within(dialog).findByText('Pick the start date')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter 1 to 500 seats')).toBeInTheDocument()

    await pickDate(dialog, /December 17th, 2026/)
    expect(within(dialog).getByText('Ends December 19th, 2026 (3 days, Thursday to Saturday).')).toBeInTheDocument()
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Seats in total' }), '20')
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Seats taken (optional)' }), '6')
    expect(within(dialog).getByText('Empty: the base price, PKR 16,500.')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save departure' }))

    expect(await screen.findByText('Departure saved')).toBeInTheDocument()
    expect(screen.getByText('December 17th, 2026: 6 of 20 seats taken.')).toBeInTheDocument()
    expect(await create.requests[0]!.json()).toEqual({
      startDate: '2026-12-17',
      seatsTotal: 20,
      seatsTaken: 6,
      priceOverride: null,
    })
    await waitFor(() =>
      expect(client.getQueryData<TripDetail>(tripDetailKey(NARAN_TRIP.id))?.departures).toHaveLength(5),
    )
  })

  it('changes a departure, sending only what changed', async () => {
    const update = updateDepartureHandler()
    server.use(update.handler)
    showDepartures()

    await userEvent.click(card().getByRole('button', { name: 'Change the May 13th, 2027 departure' }))
    const dialog = await screen.findByRole('dialog', { name: 'Change departure' })
    expect(within(dialog).getByText('Ends May 15th, 2027 (3 days, Thursday to Saturday).')).toBeInTheDocument()
    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Own price per person (optional)' }))
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Cancelled' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save departure' }))

    expect(await screen.findByText('May 13th, 2027: 4 of 25 seats taken.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ priceOverride: null, status: 'cancelled' })
    expect(new URL(update.requests[0]!.url).pathname).toBe('/api/v1/admin/departures/d-later')
  })

  it('keeps seats taken within the total', async () => {
    showDepartures()

    await userEvent.click(card().getByRole('button', { name: 'Change the May 6th, 2027 departure' }))
    const dialog = await screen.findByRole('dialog', { name: 'Change departure' })
    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Seats in total' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Seats in total' }), '20')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save departure' }))

    expect(await within(dialog).findByText('Seats taken cannot be more than the seats in total')).toBeInTheDocument()
  })

  it('says which date clashes on a 409', async () => {
    server.use(createDepartureHandler(() => apiError(409, 'This trip already has a departure on this date')).handler)
    showDepartures()

    await userEvent.click(card().getByRole('button', { name: 'Add departure' }))
    const dialog = await screen.findByRole('dialog', { name: 'Add departure' })
    await pickDate(dialog, /December 17th, 2026/)
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Seats in total' }), '20')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save departure' }))

    expect(
      await within(dialog).findByText(
        'This trip already has a departure on December 17th, 2026. Pick another date, or change that departure.',
      ),
    ).toBeInTheDocument()
  })
})
