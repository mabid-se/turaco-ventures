import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import type { QuotationChanges } from '@/lib/quotation-builder'
import { NARAN_TRIP } from '@/test/handlers/admin-trips'
import { changeStatusHandler } from '@/test/handlers/quotation-actions'
import {
  builderHandlers,
  draftQuotation,
  QUOTATION_ID,
  quotationHandler,
  savedPlan,
  updateQuotationHandler,
} from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { rememberSave } from '@/test/remember-save'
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

  it('keeps what is typed when the quotation cannot be asked again after a save (spec M9-05 AC-10)', async () => {
    let asked = 0
    const quotation = quotationHandler(() => {
      asked += 1
      return asked === 1 ? HttpResponse.json(draftQuotation()) : apiError(500, 'No')
    })
    showEdit({ quotation })
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })
    await openStep('Discount and notes')
    const discount = () => screen.getByRole('textbox', { name: 'Discount' })
    await userEvent.clear(discount())
    await userEvent.type(discount(), '5000')
    await userEvent.click(saveButton())
    await screen.findByText('QT-2026-0014 saved')
    await userEvent.type(discount(), '1')

    await waitFor(() => expect(asked).toBeGreaterThan(1))
    await waitFor(() => expect(saveButton()).toBeEnabled())
    expect(discount()).toHaveValue('50001')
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

  it('saves a changed plan alone, with the saved totals and no new prices (spec M9-10 AC-5, AC-6)', async () => {
    const calls = showEdit({ quotation: quotationHandler(() => HttpResponse.json(draftQuotation(savedPlan))) })
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })
    await openStep('Plan')

    await userEvent.clear(screen.getByRole('textbox', { name: 'Title (optional)' }))
    await userEvent.click(screen.getAllByRole('button', { name: 'Remove line 1' })[1]!)
    // Longer than the pause before the totals are asked for.
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(amountOf('Total')).toHaveTextContent('PKR 262,000')
    expect(calls.preview.requests).toHaveLength(0)
    await userEvent.click(saveButton())

    expect(await screen.findByText('QT-2026-0014 saved')).toBeInTheDocument()
    expect(await bodyOf(calls.update.requests[0]!)).toEqual({
      title: null,
      inclusions: savedPlan.inclusions.slice(0, 2),
    })
    await waitFor(() => expect(saveButton()).toBeDisabled())
    expect(screen.getByRole('textbox', { name: 'Title (optional)' })).toHaveValue('')
    expect(calls.preview.requests).toHaveLength(0)
  })

  it('says when the quotation is too large and keeps the form (spec M9-10 Error behavior)', async () => {
    showEdit({ update: updateQuotationHandler(() => apiError(413, 'Request is too large')) })
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })
    await openStep('Plan')
    await userEvent.type(screen.getByRole('textbox', { name: 'Title (optional)' }), 'Long')
    await userEvent.click(saveButton())

    expect(await screen.findByText('Request is too large')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Title (optional)' })).toHaveValue('Long')
    expect(saveButton()).toBeEnabled()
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

describe('EditQuotation, status and the read view (spec M4-11 AC-4, AC-6, AC-10)', () => {
  it('offers "Mark as sent" and "Duplicate" beside the title of a draft, off while changes are unsaved', async () => {
    showEdit()
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })

    expect(screen.getByRole('button', { name: 'Mark as sent' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Duplicate' })).toBeEnabled()
    await openStep('Discount and notes')
    await userEvent.type(screen.getByRole('textbox', { name: 'Notes and terms (optional)' }), 'Heater')

    expect(screen.getByRole('button', { name: 'Mark as sent' })).toBeDisabled()
    expect(screen.getByText('Save the draft first.')).toBeInTheDocument()
  })

  it('turns into the read view once the draft is marked as sent', async () => {
    const status = changeStatusHandler()
    showEdit()
    rememberSave<object>(status, (saved) => quotationHandler(() => HttpResponse.json(saved)))
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })

    await userEvent.click(screen.getByRole('button', { name: 'Mark as sent' }))
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Mark as sent' }))

    expect(await screen.findByText(/^Sent on December 9th, 2026\./)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark accepted' })).toBeInTheDocument()
  })

  it('shows a quotation that is not a draft in the read view, with no builder', async () => {
    showEdit({
      quotation: quotationHandler(() =>
        HttpResponse.json(draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z' })),
      ),
    })

    expect(await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toHaveTextContent('Sent')
    expect(screen.getByRole('table', { name: 'Services' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument()
  })

  it.each(['operations', 'accounts'] as const)(
    'shows %s a draft in the read view, read only, with no buttons',
    async (role) => {
      showEdit({ role })

      expect(await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toHaveTextContent('Draft')
      expect(screen.getByText('Read only')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Mark as sent' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Duplicate' })).not.toBeInTheDocument()
    },
  )
})

describe('EditQuotation, Share (spec M4-04 AC-1, AC-8)', () => {
  it('offers Share beside the title of a draft, with the PDF and the link', async () => {
    showEdit()
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })

    await userEvent.click(screen.getByRole('button', { name: 'Share' }))

    expect(screen.getByRole('menuitem', { name: /^Download PDF/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /^Share link/ })).toBeInTheDocument()
  })

  it.each(['operations', 'accounts'] as const)('offers %s only the PDF in the read view', async (role) => {
    showEdit({ role })
    await screen.findByRole('heading', { level: 1, name: /^QT-2026-0014/ })

    await userEvent.click(screen.getByRole('button', { name: 'Share' }))

    expect(screen.getByRole('menuitem', { name: /^Download PDF/ })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: /^Share link/ })).not.toBeInTheDocument()
  })
})

describe('EditQuotation, the page states (spec M4-03 UI states, Error behavior)', () => {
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

    expect(screen.getByRole('status', { name: 'Loading the quotation' })).toHaveAttribute('aria-busy', 'true')
  })
})
