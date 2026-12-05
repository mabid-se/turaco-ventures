import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { createHotelHandler, hotelDestinationsHandler, hotelVendorsHandler, SKARDU } from '@/test/handlers/admin-hotels'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import NewHotel from './NewHotel'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
  server.use(hotelDestinationsHandler().handler, hotelVendorsHandler().handler)
})
afterEach(() => toast.dismiss())

function showNewHotel() {
  const create = createHotelHandler()
  server.use(create.handler)
  renderWithQuery(
    <>
      <NewHotel />
      <Toaster />
    </>,
  )
  return create
}

describe('NewHotel, "Add hotel" (spec M3-04 AC-3)', () => {
  it('shows Details only, with the mockup line and nothing saved yet', () => {
    showNewHotel()

    expect(screen.getByRole('heading', { level: 1, name: 'Add hotel' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Save the details first. Photos, room types and rates open after that. A new hotel stays unpublished until you publish it.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Room types and rates' })).not.toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Published' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'No rating' })).toBeChecked()
  })

  it('shows every missing field and sends nothing', async () => {
    const create = showNewHotel()
    const details = within(screen.getByRole('region', { name: 'Details' }))

    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    for (const message of ["Enter the hotel's name", 'Pick the destination', 'Enter the address']) {
      expect(await details.findByText(message)).toBeInTheDocument()
    }
    expect(create.requests).toHaveLength(0)
  })

  it('adds the hotel with the picked destination, rating, vendor and amenity, toasts and opens its page', async () => {
    const create = showNewHotel()
    const details = within(screen.getByRole('region', { name: 'Details' }))

    await userEvent.type(details.getByRole('textbox', { name: 'Name' }), 'Lake View Lodge')
    await userEvent.click(details.getByRole('combobox', { name: 'Destination' }))
    expect(await screen.findByRole('option', { name: 'Kumrat Valley (draft)' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('option', { name: 'Skardu' }))
    await userEvent.type(details.getByRole('textbox', { name: 'Address' }), 'Naran Bazaar')
    await userEvent.click(details.getByRole('radio', { name: '4 stars' }))
    await userEvent.click(details.getByRole('button', { name: 'Add an amenity' }))
    await userEvent.type(details.getByRole('textbox', { name: 'Amenities (optional) 1' }), 'Parking')
    await userEvent.click(details.getByRole('combobox', { name: 'Vendor (optional)' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Karim Hotel Skardu · TVN-001' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    expect(await screen.findByText('Hotel added')).toBeInTheDocument()
    expect(screen.getByText('Add photos and a room type with a rate, then publish it.')).toBeInTheDocument()
    expect(await create.requests[0]!.json()).toEqual({
      name: 'Lake View Lodge',
      destinationId: SKARDU.id,
      address: 'Naran Bazaar',
      starRating: 4,
      amenities: ['Parking'],
      vendorId: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
      isPublished: false,
      isPricePublic: false,
    })
    expect(push).toHaveBeenCalledWith('/admin/hotels/new-hotel-id')
  })
})
