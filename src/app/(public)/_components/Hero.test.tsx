import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Hero from './Hero'

describe('Hero (spec M1-01 AC-2)', () => {
  it('shows the heading, intro, quote and WhatsApp links and three highlights', () => {
    render(
      <Hero>
        <p>Next departure slot</p>
      </Hero>,
    )

    const hero = screen.getByRole('region', { name: 'Destination photos' })
    expect(within(hero).getByText('Explore')).toBeInTheDocument()
    expect(within(hero).getByRole('heading', { level: 1, name: 'The mountains are calling you' })).toBeInTheDocument()
    expect(within(hero).getByText(/Weekly group departures from Islamabad/)).toBeInTheDocument()
    expect(within(hero).getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(within(hero).getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
    const highlights = within(hero)
      .getAllByRole('listitem')
      .map((item) => item.textContent)
    expect(highlights).toEqual([
      'Departures every Thursday',
      'Pickup from Islamabad',
      'Guide and first aid on every trip',
    ])
    expect(within(hero).getByText('Next departure slot')).toBeInTheDocument()
  })
})
