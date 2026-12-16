import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranTrip } from '@/test/handlers/trips'

import PriceCard from './PriceCard'
import { renderWithQuery } from '@/test/render'

const aside = () => screen.getByRole('complementary', { name: 'Price and booking' })
const facts = () => {
  const values = within(aside()).getAllByRole('definition')
  return within(aside())
    .getAllByRole('term')
    .map((term, index) => `${term.textContent}: ${values[index]?.textContent}`)
}

describe('PriceCard (spec M1-04 AC-8)', () => {
  it('shows the price per person and the facts', () => {
    renderWithQuery(<PriceCard trip={naranTrip} />)

    expect(within(aside()).getByText('Per person, from Lahore')).toBeInTheDocument()
    expect(within(aside()).getByText('PKR 16,500')).toBeInTheDocument()
    expect(facts()).toEqual(['Duration: 3 days, 2 nights', 'Departs: Lahore', 'Next departure: October 29th, 2026'])
  })

  it('names every departure city (spec M1-08 AC-4)', () => {
    renderWithQuery(<PriceCard trip={{ ...naranTrip, departureCities: ['Lahore', 'Islamabad'] }} />)

    expect(within(aside()).getByText('Per person, from Lahore or Islamabad')).toBeInTheDocument()
    expect(facts()).toContain('Departs: Lahore or Islamabad')
  })

  it('shows Price on request without a price and hides Next departure without departures', () => {
    renderWithQuery(<PriceCard trip={{ ...naranTrip, startingPrice: null, departures: [] }} />)

    expect(within(aside()).getByText('Price on request')).toBeInTheDocument()
    expect(
      within(aside()).getByText('The price depends on your group size and dates. We send it with your quote.'),
    ).toBeInTheDocument()
    expect(facts()).toEqual(['Duration: 3 days, 2 nights', 'Departs: Lahore'])
  })

  it('links the quote form and WhatsApp', () => {
    renderWithQuery(<PriceCard trip={naranTrip} />)

    expect(within(aside()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&trip=naran-kaghan-babusar',
    )
    expect(within(aside()).getByRole('link', { name: 'WhatsApp +92 305 3554532' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
    expect(within(aside()).getByText('No payment now. We reply on WhatsApp or by phone.')).toBeInTheDocument()
  })

  it('links every destination of the trip', () => {
    renderWithQuery(<PriceCard trip={naranTrip} />)

    expect(within(aside()).getByRole('link', { name: /Naran & Kaghan Valley/ })).toHaveAttribute(
      'href',
      '/destinations/naran-kaghan-valley',
    )
    expect(within(aside()).getByRole('link', { name: /Babusar Pass/ })).toHaveAttribute(
      'href',
      '/destinations/babusar-pass',
    )
  })
})
