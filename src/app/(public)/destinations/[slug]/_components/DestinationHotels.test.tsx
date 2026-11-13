import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranHotels } from '@/test/handlers/destinations'

import DestinationCta from './DestinationCta'
import DestinationHotels from './DestinationHotels'

const NAME = 'Naran & Kaghan Valley'
const section = () => screen.getByRole('region', { name: `Hotels in ${NAME}` })

describe('DestinationHotels (spec M1-03 AC-9)', () => {
  it('shows each hotel on the hotel card with its quote link', () => {
    render(<DestinationHotels name={NAME} slug="naran-kaghan-valley" hotels={naranHotels} />)

    expect(within(section()).getByText('Where you stay')).toBeInTheDocument()
    expect(within(section()).getAllByRole('article')).toHaveLength(2)
    expect(within(section()).getByRole('link', { name: 'Get a quote for Riverside Hotel' })).toHaveAttribute(
      'href',
      `/request-quote?need=hotel&destination=naran-kaghan-valley&hotel=${naranHotels[0]!.id}`,
    )
  })

  it('links all hotels in the destination', () => {
    render(<DestinationHotels name={NAME} slug="naran-kaghan-valley" hotels={naranHotels} />)

    expect(within(section()).getByRole('link', { name: `All hotels in ${NAME}` })).toHaveAttribute(
      'href',
      '/hotels?destination=naran-kaghan-valley',
    )
  })

  it('shows the empty state', () => {
    render(<DestinationHotels name={NAME} slug="naran-kaghan-valley" hotels={[]} />)

    expect(within(section()).getByText('No partner hotels listed yet')).toBeInTheDocument()
    expect(
      within(section()).getByText(`We can still book rooms in ${NAME} for you. Mention it in your quote request.`),
    ).toBeInTheDocument()
    expect(within(section()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=hotel&destination=naran-kaghan-valley',
    )
  })
})

describe('DestinationCta (spec M1-03 AC-9)', () => {
  it('ends the page with the quote form and WhatsApp', () => {
    render(<DestinationCta name={NAME} slug="naran-kaghan-valley" />)

    const cta = screen.getByRole('region', { name: `Planning ${NAME} for your group?` })
    expect(within(cta).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&destination=naran-kaghan-valley',
    )
    expect(within(cta).getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })
})
