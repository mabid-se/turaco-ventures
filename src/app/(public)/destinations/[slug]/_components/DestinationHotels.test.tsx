import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import QuoteDialog from '@/app/(public)/_components/quick-quote/QuoteDialog'
import { naranHotels } from '@/test/handlers/destinations'
import { quoteOptions } from '@/test/handlers/quote'
import { renderWithQuery } from '@/test/render'

import DestinationCta from './DestinationCta'
import DestinationHotels from './DestinationHotels'

const NAME = 'Naran & Kaghan Valley'
const PROPS = { name: NAME, slug: 'naran-kaghan-valley' }
const section = () => screen.getByRole('region', { name: `Hotels in ${NAME}` })

describe('DestinationHotels (spec M1-03 AC-9, M1-05 AC-6)', () => {
  it('shows each hotel on the hotel card, whose Get a quote opens the quick quote with it (spec M4-07 AC-8)', async () => {
    renderWithQuery(
      <QuoteDialog options={quoteOptions} isProduction={false}>
        <DestinationHotels {...PROPS} hotels={naranHotels} />
      </QuoteDialog>,
    )

    expect(within(section()).getByText('Where you stay')).toBeInTheDocument()
    expect(within(section()).getAllByRole('article')).toHaveLength(2)
    expect(within(section()).queryByRole('link', { name: /Get a quote/ })).not.toBeInTheDocument()

    await userEvent.click(within(section()).getByRole('button', { name: 'Get a quote for Riverside Hotel' }))

    const dialog = await screen.findByRole('dialog', { name: 'Request a quote' })
    // The form's code loads when the dialog opens (spec M7-02 AC-6).
    expect(await within(dialog).findByRole('combobox', { name: 'Which hotel' }, { timeout: 5000 })).toHaveTextContent(
      'Riverside Hotel',
    )
  })

  it('links all hotels in the destination', () => {
    renderWithQuery(<DestinationHotels {...PROPS} hotels={naranHotels} />)

    expect(within(section()).getByRole('link', { name: `All hotels in ${NAME}` })).toHaveAttribute(
      'href',
      '/hotels?destination=naran-kaghan-valley',
    )
  })

  it('shows the empty state', () => {
    renderWithQuery(<DestinationHotels {...PROPS} hotels={[]} />)

    expect(within(section()).getByText('No partner hotels listed yet')).toBeInTheDocument()
    expect(
      within(section()).getByText(`We can still book rooms in ${NAME} for you. Mention it in your quote request.`),
    ).toBeInTheDocument()
    expect(within(section()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=hotel',
    )
  })
})

describe('DestinationCta (spec M1-03 AC-9)', () => {
  it('ends the page with the quote form and WhatsApp', () => {
    render(<DestinationCta name={NAME} />)

    const cta = screen.getByRole('region', { name: `Planning ${NAME} for your group?` })
    expect(within(cta).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip',
    )
    expect(within(cta).getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })
})
