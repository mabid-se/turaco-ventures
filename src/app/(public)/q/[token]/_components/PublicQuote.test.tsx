import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { publicQuote } from '@/test/handlers/public-quote'

import PublicQuote from './PublicQuote'

type Quote = typeof publicQuote

const renderQuote = (change: Partial<Quote> = {}) => render(<PublicQuote quote={{ ...publicQuote, ...change }} />)

describe('PublicQuote (spec M4-06)', () => {
  it('AC-1 shows the band, the trip facts, the notes, the terms and the total', () => {
    renderQuote()

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('QT-2026-0014')
    expect(within(heading).getByText('Valid')).toBeInTheDocument()
    expect(screen.getByText('Prepared for Hamza Iqbal · issued November 16th, 2026')).toBeInTheDocument()

    const trip = screen.getByRole('region', { name: 'Your trip' })
    expect(within(trip).getByText('A trip')).toBeInTheDocument()
    expect(within(trip).getByText('December 4th, 2026')).toBeInTheDocument()
    expect(within(trip).getByText('Hamza Iqbal')).toBeInTheDocument()
    expect(within(trip).getByText('December 1st, 2026')).toBeInTheDocument()

    expect(screen.getByText('Prices include driver, fuel and tolls.')).toBeInTheDocument()
    const terms = screen.getByRole('list', { name: 'Terms' })
    expect(within(terms).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Prices in Pakistani rupees. Valid until December 1st, 2026.')).toBeInTheDocument()
  })

  it('M9-10 AC-1, AC-6 lists only the service names, in the order the API sends them', () => {
    renderQuote()

    const services = screen.getByRole('list', { name: 'Services' })
    const lines = within(services).getAllByRole('listitem')
    expect(lines.map((line) => line.textContent)).toEqual([
      'Naran, Kaghan & Babusar Top (adults)',
      'Naran, Kaghan & Babusar Top (children)',
      'Pine Park Shogran - Deluxe double',
    ])
  })

  it("M9-10 AC-2 shows the API's total once, with no subtotal or discount, on a discounted quote", () => {
    renderQuote({ discount: 3_000 })

    const total = screen.getByRole('complementary', { name: 'Total' })
    expect(within(total).getAllByText('Total')).toHaveLength(1)
    expect(within(total).getByText('PKR 186,500')).toBeInTheDocument()
    expect(within(total).getAllByText(/PKR/)).toHaveLength(1)
    expect(within(total).queryByText('Subtotal')).not.toBeInTheDocument()
    expect(within(total).queryByText('Discount')).not.toBeInTheDocument()
  })

  it('AC-1 leaves out the travel date and notes the API leaves empty', () => {
    renderQuote({ travelStartDate: null, notes: null })

    expect(screen.queryByText('Travel date')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Notes' })).not.toBeInTheDocument()
  })

  it.each([
    ['sent', 'Valid', null],
    ['draft', 'Draft', 'This is a draft'],
    ['accepted', 'Accepted', 'You accepted this quotation on November 17th, 2026'],
    ['rejected', 'Declined', 'This quotation was declined'],
    ['expired', 'Expired', 'This quotation expired on December 1st, 2026'],
  ] as const)('AC-3 a %s quote shows %s and its line', (status, badge, line) => {
    renderQuote({ status, decidedOn: status === 'accepted' ? '2026-11-17' : null })

    expect(within(screen.getByRole('heading', { level: 1 })).getByText(badge)).toBeInTheDocument()
    if (line === null) {
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    } else {
      expect(screen.getByRole('status')).toHaveTextContent(line)
    }
  })

  it('AC-3 an accepted quote without a decided day shows no date', () => {
    renderQuote({ status: 'accepted', decidedOn: null })

    expect(screen.getByRole('status')).toHaveTextContent(/^You accepted this quotation/)
    expect(screen.getByRole('status')).not.toHaveTextContent(' on ')
  })

  it.each([
    ['hotel', 'A hotel stay'],
    ['transport', 'Transport'],
    ['custom', 'A custom package'],
  ] as const)('AC-1 a %s quote is "%s"', (type, label) => {
    renderQuote({ type })

    expect(within(screen.getByRole('region', { name: 'Your trip' })).getByText(label)).toBeInTheDocument()
  })

  it('AC-4 asks on WhatsApp with the quote number and calls the call number', () => {
    renderQuote()

    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532?text=Assalam%20o%20Alaikum%2C%20about%20my%20quotation%20QT-2026-0014',
    )
    expect(screen.getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute('href', 'tel:+923305978097')
  })
})
