import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  archiveVehicleHandler,
  PRADO,
  updateVehicleHandler,
  vehicleDetailHandler,
  vehicleVendorsHandler,
} from '@/test/handlers/admin-vehicles'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VehicleDetail from './VehicleDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
  server.use(vehicleVendorsHandler().handler)
})
afterEach(() => toast.dismiss())

function showVehicle({ canEdit = true, answer }: { canEdit?: boolean; answer?: () => Response } = {}) {
  server.use(vehicleDetailHandler(answer).handler)
  renderWithQuery(
    <>
      <VehicleDetail id={PRADO.id} canEdit={canEdit} showCost />
      <Toaster />
    </>,
  )
}

const section = (name: string) => screen.getByRole('region', { name })

async function openDetailsDialog() {
  await userEvent.click(
    await within(await screen.findByRole('region', { name: 'Details' })).findByRole('button', { name: 'Edit details' }),
  )
  return screen.findByRole('dialog', { name: 'Edit details' })
}

describe('VehicleDetail, the page (spec M3-05 AC-8)', () => {
  it('shows the header, At a glance and the ready checks', async () => {
    showVehicle()

    expect(await screen.findByRole('heading', { level: 1, name: 'Toyota Prado' })).toBeInTheDocument()
    expect(
      screen.getByText('4x4 jeep · 6 passengers · vendor TVN-003 · Changed November 29th, 2026'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on website' })).toHaveAttribute('href', '/transport')
    const glance = within(screen.getByRole('complementary', { name: 'At a glance' }))
    expect(glance.getByText('From PKR 18,000 a day')).toBeInTheDocument()
    expect(glance.getByText('4x4 jeep · up to 6 passengers')).toBeInTheDocument()
    expect(glance.getByText('Karim Prado Skardu · TVN-003')).toBeInTheDocument()
    expect(glance.getByText('2 day rates · 3 photos')).toBeInTheDocument()
    expect(glance.getByText('November 29th, 2026')).toBeInTheDocument()
    const checks = within(glance.getByRole('list', { name: 'Ready for the website' })).getAllByRole('listitem')
    expect(checks.map((check) => check.textContent)).toEqual([
      'Description and features: done',
      'A cover photo: done',
      'A day rate: done',
      'Captions on every photo (2 of 3): not yet',
    ])
  })

  it('shows the Details, Photos and Day rates sections with their summaries', async () => {
    showVehicle()

    await screen.findByRole('heading', { level: 1, name: 'Toyota Prado' })
    const details = within(section('Details'))
    expect(details.getByText('4x4 jeep · 6 passengers · vendor TVN-003 · Published')).toBeInTheDocument()
    expect(details.getByText(PRADO.description)).toBeInTheDocument()
    expect(details.getByText('Luggage carrier on the roof')).toBeInTheDocument()
    expect(within(section('Photos')).getByText('On the road to Deosai')).toBeInTheDocument()
    expect(within(section('Day rates')).getByText('2 day rates · from PKR 18,000 a day')).toBeInTheDocument()
  })

  it('opens the photo editor from "Edit photos" (AC-5)', async () => {
    showVehicle()

    await userEvent.click(
      await within(await screen.findByRole('region', { name: 'Photos' })).findByRole('button', { name: 'Edit photos' }),
    )

    expect(await screen.findByRole('dialog', { name: 'Edit photos' })).toBeInTheDocument()
  })
})

describe('VehicleDetail, who added it (spec M3-10 AC-7)', () => {
  it('shows who added it under the title', async () => {
    showVehicle()
    expect(await screen.findByText('Added by Hina Raza')).toBeInTheDocument()
  })
})

describe('VehicleDetail, Details (spec M3-05 AC-4)', () => {
  it('shows the saved values, saves only the changed fields and toasts', async () => {
    const update = updateVehicleHandler()
    server.use(update.handler)
    showVehicle()

    const dialog = await openDetailsDialog()
    expect(within(dialog).getByText('No changes yet')).toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: '4x4 jeep' })).toBeChecked()
    expect(within(dialog).getByRole('textbox', { name: 'Passenger seats' })).toHaveValue('6')
    expect(await within(dialog).findByRole('combobox', { name: 'Vendor (optional)' })).toHaveTextContent(
      'Karim Prado Skardu · TVN-003',
    )
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Show price publicly' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Details saved')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ isPricePublic: false })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit details' })).not.toBeInTheDocument())
  })

  it('keeps the dialog open with the API message when the save fails', async () => {
    server.use(updateVehicleHandler(() => apiError(400, 'Pick a vendor with the Transport type')).handler)
    showVehicle()

    const dialog = await openDetailsDialog()
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Published' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await within(dialog).findByText('Pick a vendor with the Transport type')).toBeInTheDocument()
  })
})

describe('VehicleDetail, roles and states (spec M3-05 AC-9)', () => {
  it('archives from the page, toasts and goes back to the list', async () => {
    const archive = archiveVehicleHandler()
    server.use(archive.handler)
    showVehicle()

    await userEvent.click(await screen.findByRole('button', { name: 'Archive vehicle' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive Toyota Prado?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Vehicle archived')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/admin/transport')
  })

  it('shows "Read only" and no edit, add or archive buttons for read-only roles', async () => {
    showVehicle({ canEdit: false })

    await screen.findByRole('heading', { level: 1, name: 'Toyota Prado' })
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Edit|Archive|^Add|^Change/ })).not.toBeInTheDocument()
  })

  it('shows "Vehicle not found" for an unknown id', async () => {
    showVehicle({ answer: () => apiError(404, 'Vehicle not found') })

    expect(await screen.findByText('Vehicle not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to transport' })).toHaveAttribute('href', '/admin/transport')
  })

  it('shows the load error with "Try again"', async () => {
    showVehicle({ answer: () => HttpResponse.json({ message: 'Down' }, { status: 500 }) })

    expect(await screen.findByText('We could not load this vehicle')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
