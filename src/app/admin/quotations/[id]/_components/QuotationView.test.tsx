import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { Role } from '@/lib/auth'
import type { QuotationDetail } from '@/lib/quotation-builder'
import { draftQuotation, savedPlan } from '@/test/handlers/quotations'

import QuotationView from './QuotationView'
import { axeViolations } from '@/test/axe'

const SENT = draftQuotation({
  status: 'sent',
  sentAt: '2026-11-16T10:00:00.000Z',
  createdAt: '2026-11-16T09:30:00.000Z',
  notes: 'Heater in every room.',
  costTotal: 220000,
  margin: 42000,
  items: draftQuotation().items.map((item) => ({ ...item, unitCost: item.kind === 'hotel' ? 5500 : null })),
})

const show = (quotation: QuotationDetail = SENT, role: Role = 'admin') =>
  render(<QuotationView quotation={quotation} role={role} actions={<button type="button">Action</button>} />)

const details = () => screen.getByRole('region', { name: 'Details' })
const totals = () => screen.getByRole('region', { name: 'Totals' })
const valueOf = (region: HTMLElement, term: string) => within(region).getByRole('definition', { name: term })

describe('QuotationView, the read view (spec M4-11 AC-4)', () => {
  it('shows the number, the status, the lead and the actions', () => {
    show()

    expect(screen.getByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toHaveTextContent('Sent')
    expect(screen.getByRole('link', { name: 'Back to TV 2611.58' })).toHaveAttribute(
      'href',
      expect.stringContaining('/admin/leads/'),
    )
    const lead = screen.getByRole('complementary', { name: 'Lead' })
    expect(within(lead).getByText('TV 2611.58 Hamza Iqbal')).toBeInTheDocument()
    expect(within(lead).getByText('+92 301 4567890')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument()
  })

  it('shows the details: type, travel start, valid until, made by and sent on', () => {
    show()

    expect(valueOf(details(), 'Type')).toHaveTextContent('Trip')
    expect(valueOf(details(), 'Travel start date')).toHaveTextContent('May 6th, 2027')
    expect(valueOf(details(), 'Valid until')).toHaveTextContent('December 15th, 2026')
    expect(valueOf(details(), 'Made by')).toHaveTextContent('Ayesha Khan, November 16th, 2026')
    expect(valueOf(details(), 'Sent')).toHaveTextContent('November 16th, 2026')
  })

  it('lists the services with quantity, unit price and total, and the notes', () => {
    show()

    const services = screen.getByRole('table', { name: 'Services' })
    expect(
      within(services)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Description', 'Qty', 'Unit price', 'Total'])
    const hotel = within(within(services).getByRole('row', { name: /Karim Hotel Skardu/ }))
    expect(hotel.getByText('8')).toBeInTheDocument()
    expect(hotel.getByText('PKR 6,500')).toBeInTheDocument()
    expect(hotel.getByText('PKR 52,000')).toBeInTheDocument()
    expect(screen.getByText('Heater in every room.')).toBeInTheDocument()
  })

  it('shows the saved totals from the API', () => {
    show()

    expect(within(totals()).getByText('Toyota Prado')).toBeInTheDocument()
    expect(valueOf(totals(), 'Subtotal')).toHaveTextContent('PKR 262,000')
    expect(valueOf(totals(), 'Discount')).toHaveTextContent('PKR 0')
    expect(valueOf(totals(), 'Total')).toHaveTextContent('PKR 262,000')
  })

  it('shows unit costs, cost total and margin to the super admin only', () => {
    show(SENT, 'super_admin')

    const services = screen.getByRole('table', { name: 'Services' })
    expect(within(services).getByRole('columnheader', { name: 'Unit cost' })).toBeInTheDocument()
    expect(
      within(within(services).getByRole('row', { name: /Karim Hotel Skardu/ })).getByText('PKR 5,500'),
    ).toBeInTheDocument()
    expect(within(within(services).getByRole('row', { name: /Toyota Prado/ })).getByText('None')).toBeInTheDocument()
    expect(within(totals()).getByText('Only you see this')).toBeInTheDocument()
    expect(valueOf(totals(), 'Cost total')).toHaveTextContent('PKR 220,000')
    expect(valueOf(totals(), 'Margin')).toHaveTextContent('PKR 42,000')
  })

  it('says "None" when there are no notes and "Not set" without a travel start', () => {
    show(draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z', travelStartDate: null }))

    expect(valueOf(details(), 'Travel start date')).toHaveTextContent('Not set')
    expect(within(screen.getByRole('region', { name: 'Notes and terms' })).getByText('None')).toBeInTheDocument()
  })
})

describe('QuotationView, the status line (spec M4-11 AC-5)', () => {
  it.each([
    [
      draftQuotation({ status: 'sent', sentAt: '2026-11-16T10:00:00.000Z' }),
      "Sent on November 16th, 2026. It can no longer be changed; mark the customer's answer, or duplicate it to change the lines.",
    ],
    [
      draftQuotation({ status: 'accepted', decidedAt: '2026-11-17T10:00:00.000Z' }),
      'Accepted on November 17th, 2026. Duplicate it to quote again.',
    ],
    [
      draftQuotation({ status: 'rejected', decidedAt: '2026-11-17T10:00:00.000Z' }),
      'Rejected on November 17th, 2026. Duplicate it to quote again.',
    ],
    [
      draftQuotation({ status: 'expired', validUntil: '2026-11-16' }),
      'Expired: it was valid until November 16th, 2026. Duplicate it to send a new price.',
    ],
  ])('explains a %s quotation', (quotation, line) => {
    show(quotation)

    expect(screen.getByText(line)).toBeInTheDocument()
  })

  it('has no status line on a draft', () => {
    show(draftQuotation(), 'operations')

    expect(screen.queryByText(/It can no longer be changed|Duplicate it/)).not.toBeInTheDocument()
  })
})

describe('QuotationView, read-only roles (spec M4-11 AC-10)', () => {
  it.each(['operations', 'accounts'] as const)('marks the page "Read only" for %s, a draft too', (role) => {
    show(draftQuotation(), role)

    expect(screen.getByRole('heading', { level: 1, name: /^QT-2026-0014/ })).toHaveTextContent('Draft')
    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Back to TV 2611.58' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Quotations' })).toHaveAttribute('href', '/admin/quotations')
  })

  it('has no "Read only" tag for lead roles', () => {
    show(SENT, 'sales')

    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })
})

describe('QuotationView accessibility (spec M7-01 AC-1, AC-7, AC-11)', () => {
  it('has no problems axe can find', async () => {
    const { container } = show()

    expect(await axeViolations(container)).toEqual([])
  })
})

describe('QuotationView, the plan (spec M9-10 AC-8)', () => {
  const planCard = () => screen.getByRole('region', { name: 'Plan' })

  it('shows the plan with no edit buttons, bullets as a list', () => {
    show({ ...SENT, ...savedPlan })

    expect(valueOf(planCard(), 'Title')).toHaveTextContent(savedPlan.title!)
    expect(valueOf(planCard(), 'Departure city')).toHaveTextContent('Islamabad')
    expect(valueOf(planCard(), 'Persons')).toHaveTextContent('2 adults, 1 child')
    const plan = within(planCard())
    expect(plan.getByText('We reach Naran by evening.')).toBeInTheDocument()
    expect(plan.getByText('7:00 AM: Pickup in Islamabad').tagName).toBe('LI')
    expect(plan.getByText('Night in Naran · Dinner · About 9 hours')).toBeInTheDocument()
    expect(within(plan.getByRole('list', { name: 'Included' })).getAllByRole('listitem')).toHaveLength(2)
    expect(within(plan.getByRole('list', { name: 'Not included' })).getAllByRole('listitem')).toHaveLength(1)
    expect(plan.queryByRole('button')).not.toBeInTheDocument()
  })

  it('numbers from Day 0 and leaves out the empty parts', () => {
    show({ ...SENT, startsNightBefore: true, days: [savedPlan.days[1]!] })

    expect(within(planCard()).getByRole('listitem')).toHaveTextContent('Day 0Naran to Shogran')
    expect(within(planCard()).queryByText('Title')).not.toBeInTheDocument()
    expect(within(planCard()).queryByText('Included')).not.toBeInTheDocument()
  })

  it('shows no plan card without a plan', () => {
    show()

    expect(screen.queryByRole('region', { name: 'Plan' })).not.toBeInTheDocument()
  })
})
