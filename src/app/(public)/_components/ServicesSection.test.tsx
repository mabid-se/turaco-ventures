import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import ServicesSection from './ServicesSection'

describe('ServicesSection (spec M1-01 AC-9)', () => {
  it('shows the transport and hotel cards with their links', () => {
    render(<ServicesSection />)

    const section = screen.getByRole('region', { name: 'Transport and hotels, booked for you' })
    const transport = within(section).getByRole('article', { name: 'Vehicles with drivers' })
    expect(within(transport).getByText('Drivers who know the mountain roads')).toBeInTheDocument()
    expect(within(transport).getByRole('link', { name: 'View vehicles' })).toHaveAttribute('href', '/transport')
    expect(within(transport).getByRole('link', { name: 'Get a quote for transport' })).toHaveAttribute(
      'href',
      '/request-quote?need=transport',
    )

    const hotels = within(section).getByRole('article', { name: 'Hotel bookings' })
    expect(within(hotels).getByText('Family rooms, budget and premium options')).toBeInTheDocument()
    expect(within(hotels).getByRole('link', { name: 'View hotels' })).toHaveAttribute('href', '/hotels')
    expect(within(hotels).getByRole('link', { name: 'Get a quote for hotels' })).toHaveAttribute(
      'href',
      '/request-quote?need=hotel',
    )
  })
})
