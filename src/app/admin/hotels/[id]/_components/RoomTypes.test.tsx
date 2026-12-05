import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  archiveRateHandler,
  archiveRoomTypeHandler,
  createRateHandler,
  createRoomTypeHandler,
  hotelDetailHandler,
  KARIM_HOTEL,
  updateRateHandler,
  updateRoomTypeHandler,
} from '@/test/handlers/admin-hotels'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import HotelDetail from './HotelDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

/** The hotel page with its rooms card; `detail` answers each `GET` of the hotel, so a save can change what comes back. */
async function showRooms({ canEdit = true, showCost = true, detail = () => HttpResponse.json(KARIM_HOTEL) } = {}) {
  server.use(hotelDetailHandler(detail).handler)
  renderWithQuery(
    <>
      <HotelDetail id={KARIM_HOTEL.id} canEdit={canEdit} showCost={showCost} />
      <Toaster />
    </>,
  )
  await screen.findByRole('region', { name: 'Room types and rates' })
}

const roomsCard = () => screen.getByRole('region', { name: 'Room types and rates' })
const roomTypeButton = (name: string) => within(roomsCard()).getByRole('button', { name: new RegExp(`^${name} Up to`) })

async function openMenuItem(roomType: string, item: string) {
  await userEvent.click(within(roomsCard()).getByRole('button', { name: `Actions for ${roomType}` }))
  await userEvent.click(await screen.findByRole('menuitem', { name: item }))
}

describe('RoomTypes, the card (spec M3-04 AC-6)', () => {
  it('shows each room type as a row that opens to its rates, with the cost price for the super admin', async () => {
    await showRooms()
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    const deluxe = roomTypeButton('Deluxe double')
    expect(deluxe).toHaveTextContent('Up to 2 guests · from PKR 9,500 a night · 2 rates')
    expect(deluxe).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(deluxe)
    expect(deluxe).toHaveAttribute('aria-expanded', 'true')
    const rates = within(rooms.getByRole('list', { name: 'Rates for Deluxe double' }))
    expect(rates.getByText('Always · cost PKR 7,000')).toBeInTheDocument()
    expect(rates.getByText('June 1st, 2026 to August 31st, 2026 · Summer peak · cost PKR 10,000')).toBeInTheDocument()
    expect(roomTypeButton('Standard twin')).toHaveTextContent('Up to 2 guests · no rate yet')
    expect(
      rooms.getByText('No rate yet. Quotations and the website use a room type only once it has a rate.'),
    ).toBeInTheDocument()
  })

  it('shows rates without actions or cost to read-only roles', async () => {
    await showRooms({ canEdit: false, showCost: false })
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    expect(rooms.queryByRole('button', { name: /Add|Actions for|Change the|Archive the/ })).not.toBeInTheDocument()
  })
})

describe('RoomTypes, room types (spec M3-04 AC-7, AC-9)', () => {
  it('adds a room type and toasts', async () => {
    const create = createRoomTypeHandler()
    server.use(create.handler)
    await showRooms()
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    await userEvent.click(rooms.getByRole('button', { name: 'Add room type' }))
    const dialog = await screen.findByRole('dialog', { name: 'Add room type' })
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Suite')
    await userEvent.clear(within(dialog).getByRole('spinbutton', { name: 'Guests per room' }))
    await userEvent.type(within(dialog).getByRole('spinbutton', { name: 'Guests per room' }), '3')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add room type' }))

    expect(await screen.findByText('Room type added')).toBeInTheDocument()
    expect(screen.getByText('Add a nightly rate for it.')).toBeInTheDocument()
    expect(await create.requests[0]!.json()).toEqual({ name: 'Suite', capacity: 3 })
  })

  it('renames a room type, and shows the name clash in the dialog', async () => {
    let answers = 0
    const update = updateRoomTypeHandler(async (request) => {
      answers += 1
      if (answers === 1) return apiError(409, 'Room type name already used')
      return HttpResponse.json({ ...KARIM_HOTEL.roomTypes[0]!, ...((await request.json()) as object) })
    })
    server.use(update.handler)
    await showRooms()

    await openMenuItem('Deluxe double', 'Rename or change guests')
    const dialog = await screen.findByRole('dialog', { name: 'Rename or change guests' })
    const name = within(dialog).getByRole('textbox', { name: 'Name' })
    expect(name).toHaveValue('Deluxe double')
    await userEvent.clear(name)
    await userEvent.type(name, 'Family room')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(await within(dialog).findByText('This hotel already has a room type called Family room')).toBeInTheDocument()

    await userEvent.clear(name)
    await userEvent.type(name, 'Deluxe king')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Room type saved')).toBeInTheDocument()
    expect(await update.requests[1]!.json()).toEqual({ name: 'Deluxe king', capacity: 2 })
  })

  it('confirms, archives a room type and its row leaves the card', async () => {
    const archive = archiveRoomTypeHandler()
    server.use(archive.handler)
    await showRooms({
      detail: () =>
        HttpResponse.json(
          archive.requests.length > 0 ? { ...KARIM_HOTEL, roomTypes: KARIM_HOTEL.roomTypes.slice(0, 2) } : KARIM_HOTEL,
        ),
    })
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    await openMenuItem('Standard twin', 'Archive room type')
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Standard twin?' })
    expect(within(dialog).getByText('Its rates are archived too.')).toBeInTheDocument()
    expect(
      within(dialog).getByText(
        'Standard twin leaves the hotel card on the website and can no longer be quoted. Archived room types cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Room type archived')).toBeInTheDocument()
    await waitFor(() => expect(rooms.queryByRole('button', { name: /^Standard twin/ })).not.toBeInTheDocument())
  })
})

describe('RoomTypes, rates (spec M3-04 AC-8, AC-9)', () => {
  it('adds an always-valid rate with the cost price and toasts', async () => {
    const create = createRateHandler()
    server.use(create.handler)
    await showRooms()
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    await userEvent.click(roomTypeButton('Standard twin'))
    await userEvent.click(rooms.getByRole('button', { name: 'Add rate for Standard twin' }))
    const dialog = await screen.findByRole('dialog', { name: 'Rate for Standard twin' })
    expect(within(dialog).getByText('Karim Hotel Skardu · up to 2 guests')).toBeInTheDocument()
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Price per night' }), '9000')
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Cost price (optional)' }), '7000')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save rate' }))

    expect(await screen.findByText('Rate saved')).toBeInTheDocument()
    expect(screen.getByText('Standard twin: PKR 9,000 a night, always.')).toBeInTheDocument()
    expect(await create.requests[0]!.json()).toEqual({
      pricePerNight: 9000,
      costPrice: 7000,
      validFrom: null,
      validTo: null,
      seasonLabel: null,
    })
  })

  it('changes a dated rate, with its dates open, and never sends a cost price for operations', async () => {
    const update = updateRateHandler()
    server.use(update.handler)
    await showRooms({ showCost: false })
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    await userEvent.click(roomTypeButton('Deluxe double'))
    await userEvent.click(rooms.getByRole('button', { name: 'Change the PKR 13,000 rate' }))
    const dialog = await screen.findByRole('dialog', { name: 'Rate for Deluxe double' })
    expect(within(dialog).queryByRole('textbox', { name: 'Cost price (optional)' })).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Valid from and to (optional)' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    const price = within(dialog).getByRole('textbox', { name: 'Price per night' })
    await userEvent.clear(price)
    await userEvent.type(price, '14000')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save rate' }))

    expect(
      await screen.findByText('Deluxe double: PKR 14,000 a night from June 1st, 2026 to August 31st, 2026.'),
    ).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({
      pricePerNight: 14000,
      validFrom: '2026-06-01',
      validTo: '2026-08-31',
      seasonLabel: 'Summer peak',
    })
  })

  it('shows the dates clash in the dialog for a 409', async () => {
    server.use(createRateHandler(() => apiError(409, 'Rates overlap')).handler)
    await showRooms()
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    await userEvent.click(roomTypeButton('Deluxe double'))
    await userEvent.click(rooms.getByRole('button', { name: 'Add rate for Deluxe double' }))
    const dialog = await screen.findByRole('dialog', { name: 'Rate for Deluxe double' })
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Price per night' }), '9000')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save rate' }))

    expect(
      await within(dialog).findByText('Another rate already covers these dates. Only one rate can have no dates.'),
    ).toBeInTheDocument()
  })

  it('confirms and archives a rate', async () => {
    const archive = archiveRateHandler()
    server.use(archive.handler)
    await showRooms()
    const rooms = within(screen.getByRole('region', { name: 'Room types and rates' }))

    await userEvent.click(roomTypeButton('Deluxe double'))
    await userEvent.click(rooms.getByRole('button', { name: 'Archive the PKR 13,000 rate' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive this rate?' })
    expect(within(dialog).getByText('PKR 13,000 a night, June 1st, 2026 to August 31st, 2026.')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Rate archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })
})
