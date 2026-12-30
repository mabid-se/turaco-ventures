import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { olderQuote, publicQuote } from '@/test/handlers/public-quote'

import PublicQuote from './PublicQuote'

type Quote = typeof publicQuote

const renderQuote = (change: Partial<Quote> = {}) => render(<PublicQuote quote={{ ...publicQuote, ...change }} />)

/** The guest details as [term, value]. */
const facts = () => {
  const guest = within(screen.getByRole('region', { name: 'Guest details' }))
  const values = guest.getAllByRole('definition')
  return guest.getAllByRole('term').map((term, index) => [term.textContent, values[index]!.textContent])
}
const partNames = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

describe('PublicQuote (spec M4-06)', () => {
  it('M9-10 AC-9 shows the title, the guest details, the welcome, the notes, the terms and the closing words', () => {
    renderQuote()

    const title = screen.getByRole('heading', { level: 1 })
    expect(title).toHaveTextContent('5-Day Family Trip to Naran and Shogran')
    expect(within(title).getByText('Valid')).toBeInTheDocument()
    expect(screen.getByText('Your quotation · QT-2026-0014')).toBeInTheDocument()
    expect(screen.getByText('Prepared for Hamza Iqbal · issued November 16th, 2026')).toBeInTheDocument()

    expect(facts()).toEqual([
      ['Guest', 'Hamza Iqbal'],
      ['Expected departure', 'December 4th, 2026'],
      ['Departing from', 'Islamabad'],
      ['Persons', '2 adults + 1 child'],
      ['Valid until', 'December 1st, 2026'],
    ])
    expect(screen.getByText(publicQuote.welcome)).toBeInTheDocument()
    expect(screen.getByText('Prices include driver, fuel and tolls.')).toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Terms' })).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('We look forward to travelling with you.')).toBeInTheDocument()
    expect(screen.getByText('Team Turaco Ventures')).toBeInTheDocument()
    expect(screen.getByText('Prices in Pakistani rupees. Valid until December 1st, 2026.')).toBeInTheDocument()
  })

  it('M9-10 AC-9 puts the parts in the order of the PDF', () => {
    renderQuote()

    expect(partNames()).toEqual(['Guest details', 'Day by day', 'Included', 'Not included', 'Total', 'Notes', 'Terms'])
  })

  it('M9-10 AC-9 shows each day with its number, date, bullets, meals, night and travel time', () => {
    renderQuote()

    const [first, second] = within(screen.getByRole('region', { name: 'Day by day' })).getAllByRole('article')
    const day = within(first!)
    expect(day.getByText('Day 1 · December 4th, 2026')).toBeInTheDocument()
    expect(day.getByRole('heading', { level: 3, name: 'Islamabad to Naran' })).toBeInTheDocument()
    expect(day.getByText('We reach Naran by evening.')).toBeInTheDocument()
    expect(day.getByText('6:00 PM: Check in at Naran').tagName).toBe('LI')
    expect(
      within(day.getByRole('list', { name: 'Day 1 facts' }))
        .getAllByRole('listitem')
        .map((fact) => fact.textContent),
    ).toEqual(['Breakfast and dinner', 'Night in Naran', 'About 9 hours'])
    expect(within(second!).queryByRole('list')).not.toBeInTheDocument()
  })

  it('M9-10 AC-9 numbers a Day 0 as the API does and shows no date it does not send', () => {
    renderQuote({ days: [{ ...publicQuote.days[0]!, dayNumber: 0, date: null }] })

    expect(screen.getByText('Day 0')).toBeInTheDocument()
  })

  it('M9-10 AC-9 lists the included and not included lines in place of the services', () => {
    renderQuote()

    const lines = (name: string) =>
      within(screen.getByRole('region', { name }))
        .getAllByRole('listitem')
        .map((line) => line.textContent)
    expect(lines('Included')).toEqual(['Private Toyota Hiace with driver', 'Breakfast every morning'])
    expect(lines('Not included')).toEqual(['Lunch and snacks'])
    expect(screen.queryByText('Pine Park Shogran - Deluxe double')).not.toBeInTheDocument()
  })

  it.each([
    ['for 2 adults + 1 child', {}],
    [
      'PKR 40,000 a person for 12 adults',
      { adults: 12, children: 0, pricePerPerson: { amount: 40_000, isExact: true } },
    ],
    [
      'about PKR 62,167 a person for 3 adults',
      { adults: 3, children: null, pricePerPerson: { amount: 62_167, isExact: false } },
    ],
  ] as const)('M9-10 AC-9 says "%s" under the total', (line, change) => {
    renderQuote(change)

    const total = within(screen.getByRole('complementary', { name: 'Total' }))
    expect(total.getByText('PKR 186,500')).toBeInTheDocument()
    expect(total.getByText(line)).toBeInTheDocument()
  })

  it('M9-10 AC-9 gives an empty part no heading', () => {
    renderQuote({
      ...{ travelStartDate: null, departureCity: null, adults: null, children: null, notes: null, days: [] },
      inclusions: [{ kind: 'included', text: 'Guide' }],
    })

    expect(facts().map(([term]) => term)).toEqual(['Guest', 'Valid until'])
    expect(partNames()).toEqual(['Guest details', 'Included', 'Total', 'Terms'])
    expect(screen.queryByText(/^for /)).not.toBeInTheDocument()
  })

  it('M9-10 AC-10 shows an older quotation by its number, without days, its services under Included', () => {
    render(<PublicQuote quote={olderQuote} />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quotation QT-2026-0001')
    expect(screen.queryByRole('region', { name: 'Day by day' })).not.toBeInTheDocument()
    expect(screen.queryByText('Persons')).not.toBeInTheDocument()
    const included = within(screen.getByRole('region', { name: 'Included' })).getAllByRole('listitem')
    expect(included.map((line) => line.textContent)).toEqual(olderQuote.items.map((item) => item.description))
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

  it('AC-4 asks on WhatsApp with the quote number and calls the call number', () => {
    renderQuote()

    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532?text=Assalam%20o%20Alaikum%2C%20about%20my%20quotation%20QT-2026-0014',
    )
    expect(screen.getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute('href', 'tel:+923305978097')
  })
})
