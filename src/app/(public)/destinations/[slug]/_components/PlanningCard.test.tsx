import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranDetail } from '@/test/handlers/destinations'

import PlanningCard from './PlanningCard'

const aside = () => screen.getByRole('complementary', { name: 'Plan your trip' })

function facts() {
  const definitions = within(aside())
    .getAllByRole('definition')
    .map((item) => item.textContent)
  return Object.fromEntries(
    within(aside())
      .getAllByRole('term')
      .map((term, index) => [term.textContent, definitions[index]]),
  )
}

describe('PlanningCard (spec M1-03 AC-7)', () => {
  it('shows the heading, the season sentence and the strip', () => {
    render(<PlanningCard destination={naranDetail} tripCount={3} tripsFrom={16500} />)

    expect(
      within(aside()).getByRole('heading', { level: 2, name: 'Plan your Naran & Kaghan Valley trip' }),
    ).toBeInTheDocument()
    expect(within(aside()).getByText('Best time to go')).toBeInTheDocument()
    expect(
      within(aside()).getByText(
        'Best from May to September. Possible in April and October. Most hotels are closed from November to March.',
      ),
    ).toBeInTheDocument()
  })

  it('hides the season without twelve months', () => {
    render(<PlanningCard destination={{ ...naranDetail, seasonMonths: [] }} tripCount={3} tripsFrom={16500} />)

    expect(within(aside()).queryByText('Best time to go')).not.toBeInTheDocument()
  })

  it('shows the lowest trip price and the counts', () => {
    render(<PlanningCard destination={naranDetail} tripCount={3} tripsFrom={16500} />)

    expect(facts()).toEqual({
      Region: 'Khyber Pakhtunkhwa',
      Trips: '3 trips',
      'Trips from': 'PKR 16,500',
      Hotels: '2 partners',
    })
  })

  it('hides empty facts', () => {
    render(<PlanningCard destination={{ ...naranDetail, hotels: [] }} tripCount={null} tripsFrom={null} />)

    expect(facts()).toEqual({ Region: 'Khyber Pakhtunkhwa' })
  })

  it('links the quote form and WhatsApp', () => {
    render(<PlanningCard destination={naranDetail} tripCount={3} tripsFrom={16500} />)

    expect(within(aside()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&destination=naran-kaghan-valley',
    )
    expect(within(aside()).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
    expect(within(aside()).getByText('We reply on WhatsApp or by phone.')).toBeInTheDocument()
  })

  it('shows the map card in the aside', () => {
    render(<PlanningCard destination={naranDetail} tripCount={3} tripsFrom={16500} />)

    expect(within(aside()).getByText('34.91° N, 73.65° E')).toBeInTheDocument()
  })
})
