import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { createHotelHandler, hotelDestinationsHandler, hotelVendorsHandler, SKARDU } from '@/test/handlers/admin-hotels'
import {
  fileUrl,
  photoFile,
  presignHandler,
  saveImagesHandler,
  STORAGE_URL,
  storageHandlers,
} from '@/test/handlers/photos'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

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
        'Add the details and photos. Room types and rates open after saving. A new hotel stays unpublished until you publish it.',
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
    expect(push).toHaveBeenCalledWith('/admin/hotels/karim-hotel-skardu')
  })
})

type Answer = (request: Request) => Response | Promise<Response>

/** The photo routes: upload link, storage and the image list of the new hotel. */
function photoRoutes({ presign, save }: { presign?: Answer; save?: Answer } = {}) {
  const saving = saveImagesHandler('hotels', save)
  server.use(presignHandler(presign).handler, ...storageHandlers().handlers, saving.handler)
  return saving
}

const pick = (...files: File[]) =>
  userEvent.upload(within(screen.getByRole('region', { name: 'Photos' })).getByLabelText('Choose photos'), files)

async function fillDetails() {
  const details = within(screen.getByRole('region', { name: 'Details' }))
  await userEvent.type(details.getByRole('textbox', { name: 'Name' }), 'Lake View Lodge')
  await userEvent.click(details.getByRole('combobox', { name: 'Destination' }))
  await userEvent.click(await screen.findByRole('option', { name: 'Skardu' }))
  await userEvent.type(details.getByRole('textbox', { name: 'Address' }), 'Naran Bazaar')
}

describe('NewHotel, photos on the Add page (spec M7-14)', () => {
  it('shows a Photos section under Details with the photo list (AC-1)', () => {
    showNewHotel()

    const photos = within(screen.getByRole('region', { name: 'Photos' }))
    expect(photos.getByLabelText('Choose photos')).toBeInTheDocument()
    expect(photos.getByText('No photos yet. Add at least one: the cover shows on the hotel card.')).toBeInTheDocument()
  })

  it('adds the hotel, then saves its photos in one call, toasts and opens its page (AC-4)', async () => {
    const saving = photoRoutes()
    const create = showNewHotel()

    await pick(photoFile('lodge.jpg'), photoFile('lake.jpg'))
    expect(await screen.findByText('2 of 20 photos')).toBeInTheDocument()
    await fillDetails()
    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    expect(await screen.findByText('Hotel added')).toBeInTheDocument()
    expect(screen.getByText('2 photos saved. Add a room type with a rate, then publish it.')).toBeInTheDocument()
    expect(create.requests).toHaveLength(1)
    expect(saving.bodies).toEqual([
      {
        images: [
          { url: fileUrl(), caption: null },
          { url: fileUrl(), caption: null },
        ],
      },
    ])
    expect(push).toHaveBeenCalledWith('/admin/hotels/karim-hotel-skardu')
  })

  it('sends no photo call when there are no photos (AC-5)', async () => {
    const saving = photoRoutes()
    showNewHotel()

    await fillDetails()
    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    expect(await screen.findByText('Add photos and a room type with a rate, then publish it.')).toBeInTheDocument()
    expect(saving.bodies).toHaveLength(0)
  })

  it('waits for running uploads, then adds the hotel (AC-3)', async () => {
    const upload = holdAnswer()
    const saving = photoRoutes({
      presign: async () => {
        await upload.held
        return HttpResponse.json(
          { uploadUrl: STORAGE_URL, fileUrl: fileUrl(), expiresAt: '2026-12-15T10:05:00.000Z' },
          { status: 201 },
        )
      },
    })
    const create = showNewHotel()

    await pick(photoFile())
    await fillDetails()
    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    expect(await screen.findByRole('button', { name: 'Uploading photos' })).toBeDisabled()
    expect(create.requests).toHaveLength(0)

    upload.release()
    expect(await screen.findByText('Hotel added')).toBeInTheDocument()
    expect(create.requests).toHaveLength(1)
    expect(saving.bodies).toHaveLength(1)
  })

  it('keeps the photos and saves none when the details are refused (AC-6)', async () => {
    const saving = photoRoutes()
    const create = createHotelHandler(() => apiError(409, 'A hotel with this name already exists'))
    server.use(create.handler)
    renderWithQuery(<NewHotel />)

    await pick(photoFile())
    expect(await screen.findByText('1 of 20 photos')).toBeInTheDocument()
    await fillDetails()
    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    expect(await screen.findByText('A hotel with this name already exists')).toBeInTheDocument()
    expect(screen.getByText('1 of 20 photos')).toBeInTheDocument()
    expect(saving.bodies).toHaveLength(0)
    expect(push).not.toHaveBeenCalled()
  })

  it('opens the hotel anyway and says so when the photo save fails (AC-7)', async () => {
    photoRoutes({ save: () => apiError(500, 'Something went wrong') })
    showNewHotel()

    await pick(photoFile())
    expect(await screen.findByText('1 of 20 photos')).toBeInTheDocument()
    await fillDetails()
    await userEvent.click(screen.getByRole('button', { name: 'Add hotel' }))

    expect(await screen.findByText('Photos not saved')).toBeInTheDocument()
    expect(
      screen.getByText('Lake View Lodge is saved, but its photos are not. Add them again from its page.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/hotels/karim-hotel-skardu'))
  })

  it('asks before Cancel drops added photos (AC-8)', async () => {
    photoRoutes()
    showNewHotel()

    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/admin/hotels')
    await pick(photoFile())
    expect(await screen.findByText('1 of 20 photos')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Cancel' }))

    const confirm = await screen.findByRole('alertdialog', { name: 'Discard your changes?' })
    expect(push).not.toHaveBeenCalled()
    await userEvent.click(within(confirm).getByRole('button', { name: 'Discard' }))
    expect(push).toHaveBeenCalledWith('/admin/hotels')
  })
})
