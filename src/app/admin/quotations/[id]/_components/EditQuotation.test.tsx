import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import type { QuotationChanges } from '@/lib/quotation-builder'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import {
  builderHandlers,
  draftQuotation,
  QUOTATION_ID,
  quotationHandler,
  updateQuotationHandler,
} from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { renderWithQuery } from '@/test/render'

import EditQuotation from './EditQuotation'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))
afterEach(() => toast.dismiss())

function showEdit({
  role = 'admin' as Role,
  ...overrides
}: Parameters<typeof builderHandlers>[0] & { role?: Role } = {}) {
  const calls = builderHandlers(overrides)
  calls.use()
  renderWithQuery(
    <>
      <EditQuotation id={QUOTATION_ID} role={role} />
      <Toaster />
    </>,
  )
  return calls
}

const totals = () => screen.getByRole('region', { name: 'Totals' })
const amountOf = (term: string) => within(totals()).getByRole('definition', { name: term })
const saveButton = () => screen.getByRole('button', { name: 'Save draft' })
const openStep = (name: string) => userEvent.click(screen.getByRole('button', { name: new RegExp(`^\\d ${name}`) }))
const bodyOf = async (request: Request) => (await request.clone().json()) as QuotationChanges

describe('EditQuotation, a draft (spec M4-03 AC-10)', () => {
  it('fills the builder from the saved services and shows the saved totals until something changes', async () => {
    const calls = showEdit()

    expect(await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toHaveTextContent('Draft')
    expect(amountOf('Total')).toHaveTextContent('PKR 262,000')
    expect(saveButton()).toBeDisabled()
    await openStep('Services')
    expect(screen.getByRole('combobox', { name: 'Trip' })).toHaveTextContent(NARAN_TRIP.title)
    expect(screen.getByRole('textbox', { name: 'Child price (optional)' })).toHaveValue('30000')
    await userEvent.click(await screen.findByRole('button', { name: /^Karim Hotel Skardu · Deluxe double/ }))
    expect(screen.getByRole('textbox', { name: 'Price a room a night' })).toHaveValue('6500')
    expect(screen.getByText('Your price, for this quotation only.')).toBeInTheDocument()
    expect(calls.preview.requests).toHaveLength(0)
  })

  it('previews after a change and saves only the changed parts', async () => {
    const calls = showEdit()
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })
    await openStep('Discount and notes')

    await userEvent.clear(screen.getByRole('textbox', { name: 'Discount' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Discount' }), '5000')

    await waitFor(() => expect(calls.preview.requests).toHaveLength(1))
    expect(saveButton()).toBeEnabled()
    await userEvent.click(saveButton())

    expect(await screen.findByText('QT-2026-0014 saved')).toBeInTheDocument()
    expect(calls.update.requests).toHaveLength(1)
    expect(await bodyOf(calls.update.requests[0]!)).toEqual({ discount: 5000 })
    await waitFor(() => expect(saveButton()).toBeDisabled())
  })

  it('sends every service when one changed', async () => {
    const calls = showEdit()
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })
    await openStep('Services')
    await userEvent.click(await screen.findByRole('button', { name: /^Karim Hotel Skardu · Deluxe double/ }))

    await userEvent.clear(screen.getByRole('spinbutton', { name: 'Nights' }))
    await userEvent.type(screen.getByRole('spinbutton', { name: 'Nights' }), '3')
    await userEvent.click(saveButton())

    await waitFor(() => expect(calls.update.requests).toHaveLength(1))
    expect(await bodyOf(calls.update.requests[0]!)).toEqual({
      items: [
        { kind: 'trip', tripId: NARAN_TRIP.id, departureId: 'd-next', adults: 2, children: 1, childUnitPrice: 30000 },
        { kind: 'hotel', roomTypeId: 'rt-deluxe', rooms: 2, nights: 3, unitPrice: 6500 },
        { kind: 'vehicle', vehicleId: draftQuotation().items[3]!.choices!.vehicleId, vehicles: 1, days: 5 },
      ],
    })
  })

  it('says when only a draft can be changed, with Reload', async () => {
    showEdit({ update: updateQuotationHandler(() => apiError(409, 'Only a draft quotation can be changed')) })
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })
    await openStep('Discount and notes')
    await userEvent.type(screen.getByRole('textbox', { name: 'Notes and terms (optional)' }), 'Heater')

    await userEvent.click(saveButton())

    expect(await screen.findByText('Only a draft quotation can be changed')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
  })
})

describe('EditQuotation, the page states (spec M4-03 UI states, Error behavior)', () => {
  it('does not change a quotation that is not a draft', async () => {
    showEdit({ quotation: quotationHandler(() => HttpResponse.json(draftQuotation({ status: 'sent' }))) })

    expect(await screen.findByRole('heading', { name: 'QT-2026-0014 is Sent' })).toBeInTheDocument()
    expect(screen.getByText('Only a draft quotation can be changed.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument()
  })

  it('says when the quotation is not found', async () => {
    showEdit({ quotation: quotationHandler(() => apiError(404, 'Quotation not found')) })

    expect(await screen.findByRole('heading', { name: 'Quotation not found' })).toBeInTheDocument()
    expect(screen.getByText('It may be on a lead that is not yours, or the link is wrong.')).toBeInTheDocument()
  })

  it('offers Try again when the quotation could not load', async () => {
    let failing = true
    showEdit({
      quotation: quotationHandler(() => (failing ? apiError(500, 'Down') : HttpResponse.json(draftQuotation()))),
    })

    expect(await screen.findByText('We could not load this quotation')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toBeInTheDocument()
  })

  it('shows a loading state first', () => {
    showEdit()

    expect(screen.getByLabelText('Loading the quotation')).toHaveAttribute('aria-busy', 'true')
  })
})
