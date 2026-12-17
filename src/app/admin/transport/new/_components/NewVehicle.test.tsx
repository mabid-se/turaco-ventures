import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { createVehicleHandler, vehicleVendorsHandler } from '@/test/handlers/admin-vehicles'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import NewVehicle from './NewVehicle'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

// The text editor is a large package: load it once, with room for a busy machine (as RichTextField's test does).
beforeAll(() => import('@/app/admin/_components/RichTextField/Editor'), 30_000)

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  server.use(vehicleVendorsHandler().handler)
})
afterEach(() => toast.dismiss())

const details = () => within(screen.getByRole('region', { name: 'Details' }))

function showNewVehicle() {
  const create = createVehicleHandler()
  server.use(create.handler)
  renderWithQuery(
    <>
      <NewVehicle />
      <Toaster />
    </>,
  )
  return create
}

describe('NewVehicle, "Add vehicle" (spec M3-05 AC-3)', () => {
  it('shows Details and Photos (spec M7-14 AC-1), with the intro line and nothing saved yet', async () => {
    showNewVehicle()

    expect(screen.getByRole('heading', { level: 1, name: 'Add vehicle' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Add the details and photos. Day rates open after saving. A new vehicle stays unpublished until you publish it.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Day rates' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Photos' })).getByLabelText('Choose photos')).toBeInTheDocument()
    expect(await screen.findByRole('textbox', { name: 'Description' })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Published' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: '4x4 jeep' })).not.toBeChecked()
  })

  it('shows every missing field and sends nothing', async () => {
    const create = showNewVehicle()

    await userEvent.click(screen.getByRole('button', { name: 'Add vehicle' }))

    for (const message of [
      "Enter the vehicle's name",
      'Pick the vehicle type',
      'Enter 1 to 60 seats',
      'Enter the description',
    ]) {
      expect(await details().findByText(message)).toBeInTheDocument()
    }
    expect(create.requests).toHaveLength(0)
  })

  // The description is typed in the browser's text editor, which jsdom cannot drive (an empty editor takes no keys);
  // use-vehicle-form.test sends a whole vehicle, and Maestro `ad06_transport` adds one in a browser.
  it('keeps the picked type, seats, feature and vendor, and only asks for the description', async () => {
    const create = showNewVehicle()

    await userEvent.type(details().getByRole('textbox', { name: 'Name' }), 'Toyota Hiace')
    await userEvent.click(details().getByRole('radio', { name: 'Van (Hiace)' }))
    await userEvent.type(details().getByRole('textbox', { name: 'Passenger seats' }), '14')
    await userEvent.click(details().getByRole('button', { name: 'Add a feature' }))
    await userEvent.type(details().getByRole('textbox', { name: 'Features (optional) 1' }), 'Air conditioning')
    await userEvent.click(details().getByRole('combobox', { name: 'Vendor (optional)' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Karim Prado Skardu · TVN-003' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add vehicle' }))

    expect(await details().findByText('Enter the description')).toBeInTheDocument()
    for (const message of ["Enter the vehicle's name", 'Pick the vehicle type', 'Enter 1 to 60 seats']) {
      expect(details().queryByText(message)).not.toBeInTheDocument()
    }
    expect(details().getByRole('radio', { name: 'Van (Hiace)' })).toBeChecked()
    expect(details().getByRole('combobox', { name: 'Vendor (optional)' })).toHaveTextContent(
      'Karim Prado Skardu · TVN-003',
    )
    expect(create.requests).toHaveLength(0)
  })
})
