import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import NewQuotation from '@/app/admin/quotations/new/_components/NewQuotation'
import type { Role } from '@/lib/auth'
import type { QuotationBody } from '@/lib/quotation-builder'
import { LEAD_ID, leadHandler } from '@/test/handlers/lead-detail'
import { builderHandlers, previewOf, previewQuotationHandler, quotationLead } from '@/test/handlers/quotations'
import { apiError } from '@/test/handlers/staff-invites'
import { holdAnswer, renderWithQuery } from '@/test/render'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

function showTotals({
  role = 'admin' as Role,
  ...overrides
}: Parameters<typeof builderHandlers>[0] & { role?: Role } = {}) {
  const calls = builderHandlers(overrides)
  calls.use()
  renderWithQuery(<NewQuotation leadId={LEAD_ID} role={role} />)
  return calls
}

const totals = () => screen.getByRole('region', { name: 'Totals' })
const amountOf = (term: string) => within(totals()).getByRole('definition', { name: term })
const withCost = previewQuotationHandler(async (request) =>
  HttpResponse.json(previewOf((await request.json()) as QuotationBody, true)),
)
const hotelAndVehicle = leadHandler(() => HttpResponse.json(quotationLead({ trip: null, departure: null })))

describe('QuotationTotals, live totals (spec M4-03 AC-6)', () => {
  it("shows each line, the subtotal, discount and total from the API's answer", async () => {
    const held = holdAnswer()
    showTotals({
      preview: previewQuotationHandler(async (request) => {
        await held.held
        return HttpResponse.json(previewOf((await request.json()) as QuotationBody))
      }),
    })

    expect(
      await within(await screen.findByRole('region', { name: 'Totals' })).findByText('Updating the totals'),
    ).toBeInTheDocument()
    held.release()

    const lines = await within(totals()).findByRole('list', { name: 'Services' })
    expect(
      within(lines)
        .getAllByRole('listitem')
        .map((line) => line.textContent),
    ).toEqual([
      'Naran, Kaghan & Babusar TopPKR 135,000',
      'Karim Hotel Skardu - Deluxe doublePKR 76,000',
      'Toyota PradoPKR 90,000',
    ])
    expect(amountOf('Subtotal')).toHaveTextContent('PKR 301,000')
    expect(amountOf('Discount')).toHaveTextContent('PKR 0')
    expect(amountOf('Total')).toHaveTextContent('PKR 301,000')
    expect(within(totals()).getByText('From the server, as you edit')).toBeInTheDocument()
  })

  it('asks again after a change and shows the new answer', async () => {
    const calls = showTotals()
    await waitFor(() => expect(amountOf('Total')).toHaveTextContent('PKR 301,000'))
    await userEvent.click(screen.getByRole('button', { name: /^\d Discount and notes/ }))

    await userEvent.type(screen.getByRole('textbox', { name: 'Discount' }), '1000')

    await waitFor(() => expect(amountOf('Total')).toHaveTextContent('PKR 300,000'))
    expect(calls.preview.requests.length).toBeGreaterThanOrEqual(2)
  })
})

describe('QuotationTotals, totals that cannot be worked out (spec M4-03 AC-7)', () => {
  it('marks the fields of a 400 and asks to fix them', async () => {
    showTotals({
      preview: previewQuotationHandler(() =>
        apiError(400, 'Validation failed', [
          { field: 'discount', message: 'The discount cannot be more than the subtotal' },
        ]),
      ),
    })

    expect(
      await within(await screen.findByRole('region', { name: 'Totals' })).findByText(
        'Fix the marked fields to see the totals.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^\d Discount and notes/ }))
    expect(screen.getByRole('textbox', { name: 'Discount' })).toHaveAccessibleDescription(
      /The discount cannot be more than the subtotal/,
    )
  })

  it('offers Try again when the preview fails', async () => {
    let failing = true
    showTotals({
      preview: previewQuotationHandler(async (request) =>
        failing ? HttpResponse.error() : HttpResponse.json(previewOf((await request.json()) as QuotationBody)),
      ),
    })

    expect(
      await within(await screen.findByRole('region', { name: 'Totals' })).findByText('We could not update the totals.'),
    ).toBeInTheDocument()
    failing = false
    await userEvent.click(within(totals()).getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(amountOf('Total')).toHaveTextContent('PKR 301,000'))
  })
})

describe('QuotationTotals, cost and margin (spec M4-03 AC-8)', () => {
  it('shows the super admin the cost total and margin, and each hotel and transport cost', async () => {
    showTotals({ role: 'super_admin', lead: hotelAndVehicle, preview: withCost })

    expect(
      await within(await screen.findByRole('region', { name: 'Totals' })).findByText('Only you see this'),
    ).toBeInTheDocument()
    expect(amountOf('Cost total')).toHaveTextContent('PKR 126,000')
    expect(amountOf('Margin')).toHaveTextContent('PKR 40,000')
    await userEvent.click(screen.getByRole('button', { name: /^\d Services/ }))
    expect(await screen.findByText('Cost PKR 7,000')).toBeInTheDocument()
  })

  it('says when cost and margin are not known', async () => {
    showTotals({ role: 'super_admin', preview: withCost })

    expect(
      await within(await screen.findByRole('region', { name: 'Totals' })).findByText('Cost and margin: not known'),
    ).toBeInTheDocument()
  })

  it('never shows a cost to other roles', async () => {
    showTotals({ role: 'sales', lead: hotelAndVehicle, preview: withCost })
    await waitFor(() => expect(amountOf('Total')).toHaveTextContent('PKR 166,000'))

    expect(within(totals()).queryByText('Only you see this')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^\d Services/ }))
    expect(screen.queryByText(/^Cost PKR/)).not.toBeInTheDocument()
  })
})
