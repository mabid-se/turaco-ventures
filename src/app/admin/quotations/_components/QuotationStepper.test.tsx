import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import NewQuotation from '@/app/admin/quotations/new/_components/NewQuotation'
import { LEAD_ID, leadHandler } from '@/test/handlers/lead-detail'
import { builderHandlers, quotationLead } from '@/test/handlers/quotations'
import { renderWithQuery } from '@/test/render'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }))

// Below 1024 px the builder is a stepper (spec M4-03 UI states).
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(width < 64rem)',
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
})
afterEach(() => vi.unstubAllGlobals())

function showStepper(overrides: Parameters<typeof builderHandlers>[0] = {}) {
  const calls = builderHandlers(overrides)
  calls.use()
  renderWithQuery(<NewQuotation leadId={LEAD_ID} role="admin" />)
  return calls
}

const bar = () => screen.getByRole('group', { name: 'Step actions' })
const next = () => userEvent.click(within(bar()).getByRole('button', { name: 'Next' }))
const back = () => userEvent.click(within(bar()).getByRole('button', { name: 'Back' }))
const circles = () => within(screen.getByRole('navigation', { name: 'Quotation steps' })).getAllByRole('button')
const heading = () => screen.getByRole('heading', { level: 2 })

describe('QuotationStepper, below 1024 px (spec M4-03 AC-3, UI states)', () => {
  it('shows one step at a time, a trip in two, with Back, Next and the total in the bottom bar', async () => {
    showStepper()

    expect(await screen.findByRole('heading', { level: 2 })).toHaveTextContent('Details')
    expect(within(bar()).queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
    await waitFor(() => expect(bar()).toHaveTextContent('PKR 301,000'))

    await next()
    expect(heading()).toHaveTextContent('Trip: who travels')
    expect(screen.getByRole('combobox', { name: 'Trip' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Price a person' })).not.toBeInTheDocument()

    await next()
    expect(heading()).toHaveTextContent('Trip: the price')
    expect(screen.getByRole('textbox', { name: 'Price a person' })).toBeInTheDocument()
    expect(screen.getByText('Services, 2 of 4')).toBeInTheDocument()

    await back()
    expect(heading()).toHaveTextContent('Trip: who travels')
  })

  it("checks a step's fields before Next", async () => {
    const lead = quotationLead()
    showStepper({
      lead: leadHandler(() =>
        HttpResponse.json(
          quotationLead({ trip: null, departure: null, items: [{ ...lead.items[0]!, roomType: null }] }),
        ),
      ),
    })
    await screen.findByRole('heading', { level: 2 })

    await next()
    await next()

    expect(await screen.findByText('Choose a room type')).toBeInTheDocument()
    expect(heading()).toHaveTextContent('Hotel')
  })

  it('reviews the services with Change, Add a service, the totals and the save button', async () => {
    showStepper()
    await screen.findByRole('heading', { level: 2 })
    for (let step = 1; step < 10; step += 1) await next()

    expect(heading()).toHaveTextContent('Review')
    expect(screen.getByRole('region', { name: 'Totals' })).toBeInTheDocument()
    expect(within(bar()).getByRole('button', { name: 'Create quotation' })).toBeInTheDocument()
    const changes = screen.getAllByRole('button', { name: /^Change/ })
    expect(changes).toHaveLength(3)

    await userEvent.click(screen.getByRole('button', { name: 'Change Karim Hotel Skardu · Deluxe double' }))
    expect(heading()).toHaveTextContent('Hotel')

    for (let step = 4; step < 10; step += 1) await next()
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Add a service' })).getByRole('button', { name: 'Extra' }),
    )
    expect(heading()).toHaveTextContent('Extra')
    expect(screen.getByText('Services, 5 of 5')).toBeInTheDocument()
  })

  it('shows five circles and goes to a stage from its circle, checking the steps between (spec M9-10)', async () => {
    showStepper()
    await screen.findByRole('heading', { level: 2 })
    expect(circles().map((circle) => circle.getAttribute('aria-label'))).toEqual([
      '1: Details',
      '2: Services',
      '3: Plan',
      '4: Discount and notes',
      '5: Review',
    ])
    expect(circles()[0]).toHaveAttribute('aria-current', 'step')

    await userEvent.click(circles()[2]!)

    expect(heading()).toHaveTextContent('Title and people')
    expect(circles()[2]).toHaveAttribute('aria-current', 'step')
    await userEvent.click(circles()[0]!)
    expect(heading()).toHaveTextContent('Details')
  })

  it('takes the plan in three short steps: title and people, days, included (spec M9-10 Q2 A)', async () => {
    showStepper()
    await screen.findByRole('heading', { level: 2 })
    await userEvent.click(circles()[2]!)

    expect(screen.getByText('Plan, 1 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy the trip' })).toBeInTheDocument()
    await next()
    expect(screen.getByText('Plan, 2 of 3')).toBeInTheDocument()
    expect(heading()).toHaveTextContent('Days')
    await userEvent.click(screen.getByRole('button', { name: 'Add a day' }))
    await userEvent.click(screen.getByRole('button', { name: /^Day 1/ }))
    await next()
    expect(await screen.findByText("Enter the day's title")).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /^Title/ })).toHaveFocus()
    await userEvent.type(screen.getByRole('textbox', { name: /^Title/ }), 'Drive')
    await next()
    expect(heading()).toHaveTextContent('Included and not included')
    await next()
    expect(heading()).toHaveTextContent('Discount and notes')
  })
})
