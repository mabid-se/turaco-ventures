import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import NewQuotation from '@/app/admin/quotations/new/_components/NewQuotation'
import { KARIM_HOTEL } from '@/test/handlers/admin-hotels'
import { LEAD_ID, leadDetail, leadHandler } from '@/test/handlers/lead-detail'
import { builderHandlers, quotationLead } from '@/test/handlers/quotations'
import { renderWithQuery } from '@/test/render'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

function showBuilder(overrides: Parameters<typeof builderHandlers>[0] = {}) {
  const calls = builderHandlers(overrides)
  calls.use()
  renderWithQuery(<NewQuotation leadId={LEAD_ID} role="admin" />)
  return calls
}

const steps = () => screen.getByRole('navigation', { name: 'Quotation steps' })
const step = (name: string) => within(steps()).getByRole('button', { name: new RegExp(`^\\d ${name}`) })
const services = () => screen.getByRole('region', { name: 'Services' })
const addService = (kind: string) =>
  userEvent.click(within(screen.getByRole('group', { name: 'Add a service' })).getByRole('button', { name: kind }))

describe('QuotationBuilder, the steps (spec M4-03 AC-3)', () => {
  it('opens one step at a time, the closed ones with their summary', async () => {
    showBuilder()

    await screen.findByRole('heading', { level: 2, name: 'Details' })
    expect(step('Details')).toHaveAttribute('aria-pressed', 'true')
    expect(step('Details')).toHaveTextContent('Trip · May 6th, 2027')
    expect(await within(steps()).findByText('3 services · PKR 301,000')).toBeInTheDocument()
    expect(step('Discount and notes')).toHaveTextContent('Discount PKR 0')

    await userEvent.click(step('Services'))

    expect(step('Services')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { level: 2, name: 'Services' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Details' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next: plan' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Plan' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next: discount and notes' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Discount and notes' })).toBeInTheDocument()
  })

  it('keeps the lead summary and the totals beside the steps', async () => {
    showBuilder()

    expect(await screen.findByText('The lead asked for')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Totals' })).toBeInTheDocument()
  })
})

describe('QuotationBuilder, details and services (spec M4-03 AC-4)', () => {
  it('offers the type as four cards, the travel start and the validity', async () => {
    showBuilder()

    const type = await screen.findByRole('group', { name: 'Type' })
    expect(
      within(type)
        .getAllByRole('radio')
        .map((radio) => radio.getAttribute('value')),
    ).toEqual(['trip', 'hotel', 'transport', 'custom'])
    expect(screen.getByRole('button', { name: 'Valid until' })).toHaveAccessibleDescription(
      'Empty: 7 days after it is made.',
    )
    await userEvent.click(within(type).getByRole('radio', { name: 'Hotel' }))
    expect(step('Details')).toHaveTextContent('Hotel · May 6th, 2027')
  })

  it('opens one service at a time, adds a service open and removes it', async () => {
    showBuilder()
    await userEvent.click(await screen.findByRole('button', { name: /^\d Services/ }))

    expect(within(services()).getByRole('combobox', { name: 'Trip' })).toBeInTheDocument()
    await userEvent.click(within(services()).getByRole('button', { name: /^Karim Hotel Skardu · Deluxe double/ }))
    expect(within(services()).queryByRole('combobox', { name: 'Trip' })).not.toBeInTheDocument()
    expect(within(services()).getByRole('combobox', { name: 'Hotel' })).toHaveTextContent(KARIM_HOTEL.name)

    await addService('Extra')

    expect(within(services()).getByRole('textbox', { name: 'Description' })).toBeInTheDocument()
    expect(within(services()).queryByRole('combobox', { name: 'Hotel' })).not.toBeInTheDocument()
    await userEvent.click(within(services()).getByRole('button', { name: 'Remove service' }))
    expect(within(services()).queryByRole('textbox', { name: 'Description' })).not.toBeInTheDocument()
    expect(within(services()).getAllByRole('button', { expanded: false })).toHaveLength(3)
  })

  it('turns "Add a service" off at 50 services', async () => {
    const hotel = quotationLead().items[0]!
    const items = Array.from({ length: 50 }, (_, index) => ({ ...hotel, id: `item-${index}` }))
    showBuilder({ lead: leadHandler(() => HttpResponse.json(leadDetail({ trip: null, departure: null, items }))) })
    await userEvent.click(await screen.findByRole('button', { name: /^\d Services/ }))

    for (const kind of ['Trip', 'Hotel', 'Transport', 'Extra']) {
      expect(
        within(screen.getByRole('group', { name: 'Add a service' })).getByRole('button', { name: kind }),
      ).toBeDisabled()
    }
  })
})
