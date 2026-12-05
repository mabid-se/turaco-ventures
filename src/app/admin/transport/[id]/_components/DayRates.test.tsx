import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  archiveVehicleRateHandler,
  createVehicleRateHandler,
  PRADO,
  updateVehicleRateHandler,
  vehicleDetailHandler,
} from '@/test/handlers/admin-vehicles'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VehicleDetail from './VehicleDetail'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

const card = () => within(screen.getByRole('region', { name: 'Day rates' }))

/** The vehicle page with its Day rates card. */
async function showRates({ canEdit = true, showCost = true, vehicle = PRADO } = {}) {
  server.use(vehicleDetailHandler(() => HttpResponse.json(vehicle)).handler)
  renderWithQuery(
    <>
      <VehicleDetail id={PRADO.id} canEdit={canEdit} showCost={showCost} />
      <Toaster />
    </>,
  )
  await screen.findByRole('region', { name: 'Day rates' })
}

describe('DayRates, the card (spec M3-05 AC-6)', () => {
  it('shows each rate a day, when it is valid, its season and the cost price for the super admin', async () => {
    await showRates()

    const rates = within(card().getByRole('list', { name: 'Day rates for Toyota Prado' })).getAllByRole('listitem')
    expect(rates).toHaveLength(2)
    expect(rates[0]).toHaveTextContent('PKR 18,000 a day')
    expect(rates[1]).toHaveTextContent('PKR 22,000 a day')
    expect(card().getByText('Always · cost PKR 14,000')).toBeInTheDocument()
    expect(card().getByText('Only you see the cost price.')).toBeInTheDocument()
    expect(card().getByText('June 1st, 2027 to August 31st, 2027 · Summer peak · cost PKR 17,000')).toBeInTheDocument()
  })

  it('says the vehicle is not quoted or shown until it has a rate', async () => {
    await showRates({ vehicle: { ...PRADO, rates: [] } })

    expect(
      card().getByText('No day rate yet. Quotations and the website use a vehicle only once it has a rate.'),
    ).toBeInTheDocument()
    expect(card().getByRole('button', { name: 'Add day rate' })).toBeInTheDocument()
  })

  it('shows rates without actions or cost to read-only roles', async () => {
    await showRates({ canEdit: false, showCost: false })

    expect(card().getByText('Always')).toBeInTheDocument()
    expect(card().queryByText('Only you see the cost price.')).not.toBeInTheDocument()
    expect(card().queryByRole('button', { name: /^Change|^Archive|^Add/ })).not.toBeInTheDocument()
  })
})

describe('DayRates, add, change and archive (spec M3-05 AC-7)', () => {
  it('adds an always-valid day rate with the cost price and toasts', async () => {
    const create = createVehicleRateHandler()
    server.use(create.handler)
    await showRates()

    await userEvent.click(card().getByRole('button', { name: 'Add day rate' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Day rate for Toyota Prado' }))
    expect(dialog.getByText('6 passengers · Karim Prado Skardu (TVN-003)')).toBeInTheDocument()
    await userEvent.type(dialog.getByRole('textbox', { name: 'Price per day' }), '19000')
    await userEvent.type(dialog.getByRole('textbox', { name: 'Cost price (optional)' }), '15000')
    await userEvent.click(dialog.getByRole('button', { name: 'Save rate' }))

    expect(await screen.findByText('Rate saved')).toBeInTheDocument()
    expect(screen.getByText('PKR 19,000 a day, always.')).toBeInTheDocument()
    expect(await create.requests[0]!.json()).toEqual({
      pricePerDay: 19000,
      costPrice: 15000,
      validFrom: null,
      validTo: null,
      seasonLabel: null,
    })
  })

  it('changes a dated rate and never sends a cost price for operations', async () => {
    const update = updateVehicleRateHandler()
    server.use(update.handler)
    await showRates({ showCost: false })

    await userEvent.click(card().getByRole('button', { name: 'Change the PKR 22,000 rate' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Day rate for Toyota Prado' }))
    expect(dialog.queryByRole('textbox', { name: 'Cost price (optional)' })).not.toBeInTheDocument()
    const price = dialog.getByRole('textbox', { name: 'Price per day' })
    await userEvent.clear(price)
    await userEvent.type(price, '23000')
    await userEvent.click(dialog.getByRole('button', { name: 'Save rate' }))

    expect(await screen.findByText('PKR 23,000 a day from June 1st, 2027 to August 31st, 2027.')).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({
      pricePerDay: 23000,
      validFrom: '2027-06-01',
      validTo: '2027-08-31',
      seasonLabel: 'Summer peak',
    })
  })

  it('shows the dates clash in the dialog for a 409', async () => {
    server.use(createVehicleRateHandler(() => apiError(409, 'Rates overlap')).handler)
    await showRates()

    await userEvent.click(card().getByRole('button', { name: 'Add day rate' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Day rate for Toyota Prado' }))
    await userEvent.type(dialog.getByRole('textbox', { name: 'Price per day' }), '9000')
    await userEvent.click(dialog.getByRole('button', { name: 'Save rate' }))

    expect(
      await dialog.findByText('Another rate already covers these dates. Only one rate can have no dates.'),
    ).toBeInTheDocument()
  })

  it('confirms and archives a rate', async () => {
    const archive = archiveVehicleRateHandler()
    server.use(archive.handler)
    await showRates()

    await userEvent.click(card().getByRole('button', { name: 'Archive the PKR 22,000 rate' }))
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Archive this rate?' }))
    expect(dialog.getByText('PKR 22,000 a day, June 1st, 2027 to August 31st, 2027.')).toBeInTheDocument()
    expect(
      dialog.getByText(
        'The vehicle falls back to its always-valid rate on those days. Archived rates cannot be restored yet.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Archive' }))

    expect(await screen.findByText('Rate archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
  })
})
