import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  hotelOptionsHandler,
  KARIM,
  updateHotelHandler,
  updateVehicleHandler,
  vehicleOptionsHandler,
  vendorDetailHandler,
} from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VendorDetail from './VendorDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

// Sonner keeps its toasts in one module-wide store: clear it, so a test never sees the last test's toast.
afterEach(() => {
  toast.dismiss()
})

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

type Vendor = typeof KARIM

/** Renders Karim's page; `vendor` is read on every detail request, so a test can change what the API answers next. */
function showVendorPage({ vendor = KARIM, canEdit = true }: { vendor?: Vendor; canEdit?: boolean } = {}) {
  const state = { vendor }
  server.use(
    vendorDetailHandler(() => HttpResponse.json(state.vendor)).handler,
    hotelOptionsHandler().handler,
    vehicleOptionsHandler().handler,
  )
  renderWithQuery(
    <>
      <VendorDetail id={KARIM.id} canEdit={canEdit} />
      <Toaster />
    </>,
  )
  return state
}

const linked = () => screen.getByRole('region', { name: 'Hotels and vehicles' })
const loaded = () => screen.findByRole('heading', { level: 1, name: 'Karim Hotel Skardu' })

async function pick(field: 'Link a hotel' | 'Link a vehicle', option: string) {
  await userEvent.click(within(linked()).getByRole('combobox', { name: field }))
  const list = await screen.findByRole('listbox', { name: field })
  await userEvent.click(within(list).getByRole('option', { name: option }))
}

describe('VendorLinks, link a hotel (spec M3-02b AC-1 to AC-3)', () => {
  it('offers the active hotels by name and destination, with the vendor of one linked elsewhere, but not its own', async () => {
    showVendorPage()
    await loaded()

    await userEvent.click(within(linked()).getByRole('combobox', { name: 'Link a hotel' }))
    const list = await screen.findByRole('listbox', { name: 'Link a hotel' })

    expect(
      within(list)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual([
      'Apricot Garden Hotel · Hunza Valley',
      'Attabad Lakeside Huts · Hunza Valley · now Hunza Apricot Guest House',
    ])
    expect(linked()).toHaveTextContent('Hotels linked to another vendor move to this one.')
  })

  it('links a free hotel with one request, a toast, and the hotel in the list', async () => {
    const update = updateHotelHandler()
    server.use(update.handler)
    const state = showVendorPage()
    await loaded()
    await pick('Link a hotel', 'Apricot Garden Hotel · Hunza Valley')

    state.vendor = {
      ...KARIM,
      hotels: [...KARIM.hotels, { id: 'h-apricot', name: 'Apricot Garden Hotel', slug: 'apricot-garden-hotel' }],
    }
    await userEvent.click(within(linked()).getByRole('button', { name: 'Link hotel' }))

    expect(await screen.findByText('Hotel linked')).toBeInTheDocument()
    expect(screen.getByText('Apricot Garden Hotel now belongs to this vendor.')).toBeInTheDocument()
    expect(update.requests).toHaveLength(1)
    expect(new URL(update.requests[0]!.url).pathname).toBe('/api/v1/admin/hotels/h-apricot')
    expect(await update.requests[0]!.json()).toEqual({ vendorId: KARIM.id })
    expect(await within(linked()).findByRole('link', { name: 'Apricot Garden Hotel' })).toBeInTheDocument()
    expect(linked()).toHaveTextContent('2 hotels · 0 vehicles')
  })

  it('warns that a hotel linked elsewhere moves, and says "Move and link"', async () => {
    const update = updateHotelHandler()
    server.use(update.handler)
    showVendorPage()
    await loaded()

    await pick('Link a hotel', 'Attabad Lakeside Huts · Hunza Valley · now Hunza Apricot Guest House')

    expect(within(linked()).getByRole('status')).toHaveTextContent(
      'Attabad Lakeside Huts is linked to Hunza Apricot Guest House. Linking moves it to this vendor.',
    )
    await userEvent.click(within(linked()).getByRole('button', { name: 'Move and link' }))
    expect(await screen.findByText('Attabad Lakeside Huts now belongs to this vendor.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ vendorId: KARIM.id })
  })

  it('keeps the choice and shows the network line when linking fails', async () => {
    server.use(updateHotelHandler(() => HttpResponse.error()).handler)
    showVendorPage()
    await loaded()
    await pick('Link a hotel', 'Apricot Garden Hotel · Hunza Valley')

    await userEvent.click(within(linked()).getByRole('button', { name: 'Link hotel' }))

    expect(
      await within(linked()).findByText('We could not reach the server. Please try again in a minute.'),
    ).toBeInTheDocument()
    expect(within(linked()).getByRole('combobox', { name: 'Link a hotel' })).toHaveTextContent('Apricot Garden Hotel')
    expect(screen.queryByText('Hotel linked')).not.toBeInTheDocument()
  })
})

describe('VendorLinks, unlink (spec M3-02b AC-4)', () => {
  it('unlinks a hotel with a toast, and the hotel leaves the list', async () => {
    const update = updateHotelHandler()
    server.use(update.handler)
    const state = showVendorPage()
    await loaded()

    state.vendor = { ...KARIM, hotels: [] }
    await userEvent.click(within(linked()).getByRole('button', { name: 'Unlink Karim Hotel Skardu' }))

    expect(await screen.findByText('Hotel unlinked')).toBeInTheDocument()
    expect(screen.getByText('Karim Hotel Skardu has no vendor now.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ vendorId: null })
    expect(await within(linked()).findByText('No hotels linked.')).toBeInTheDocument()
  })
})

describe('VendorLinks, vehicles (spec M3-02b AC-5)', () => {
  it('asks for the Transport type before vehicles can be linked', async () => {
    showVendorPage()
    await loaded()

    expect(linked()).toHaveTextContent("Add the Transport type in Details to link this vendor's vehicles here")
    expect(within(linked()).queryByRole('combobox', { name: 'Link a vehicle' })).not.toBeInTheDocument()
  })

  it('links and unlinks a vehicle for a Transport vendor', async () => {
    const update = updateVehicleHandler()
    server.use(update.handler)
    const transport = { ...KARIM, types: ['hotel', 'transport'] as Vendor['types'] }
    const state = showVendorPage({ vendor: transport })
    await loaded()
    await pick('Link a vehicle', 'Toyota Prado · 4x4 jeep')

    state.vendor = { ...transport, vehicles: [{ id: 'c-prado', name: 'Toyota Prado', slug: 'toyota-prado' }] }
    await userEvent.click(within(linked()).getByRole('button', { name: 'Link vehicle' }))

    expect(await screen.findByText('Vehicle linked')).toBeInTheDocument()
    expect(screen.getByText('Toyota Prado now belongs to this vendor.')).toBeInTheDocument()
    expect(new URL(update.requests[0]!.url).pathname).toBe('/api/v1/admin/vehicles/c-prado')

    state.vendor = transport
    await userEvent.click(await within(linked()).findByRole('button', { name: 'Unlink Toyota Prado' }))
    expect(await screen.findByText('Vehicle unlinked')).toBeInTheDocument()
    expect(await update.requests[1]!.json()).toEqual({ vendorId: null })
  })
})

describe('VendorLinks, read only (spec M3-02b Authorization behavior)', () => {
  it('lists the links without Link or Unlink to a role that only reads', async () => {
    showVendorPage({ canEdit: false })
    await loaded()

    expect(within(linked()).getByRole('link', { name: 'Karim Hotel Skardu' })).toBeInTheDocument()
    expect(within(linked()).queryByRole('combobox')).not.toBeInTheDocument()
    expect(within(linked()).queryByRole('button', { name: /Unlink/ })).not.toBeInTheDocument()
  })
})
