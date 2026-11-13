import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranTrip } from '@/test/handlers/trips'

import TripHero from './TripHero'

const band = () => screen.getByRole('region', { name: naranTrip.title })
const chips = () =>
  within(screen.getByRole('list', { name: 'Trip type and who it suits' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

describe('TripHero (spec M1-04 AC-5)', () => {
  it('shows the breadcrumb, chips, h1 and facts', () => {
    render(<TripHero trip={naranTrip} />)

    const breadcrumb = within(band()).getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Trips' })).toHaveAttribute('href', '/trips')
    expect(within(breadcrumb).getByText(naranTrip.title)).toHaveAttribute('aria-current', 'page')
    expect(chips()).toEqual(['Every Thursday', 'Friends and solo', 'Families', 'Visitors from abroad'])
    expect(screen.getByRole('heading', { level: 1, name: naranTrip.title })).toBeInTheDocument()
    const facts = within(screen.getByRole('list', { name: 'Trip facts' })).getAllByRole('listitem')
    expect(facts.map((fact) => fact.textContent)).toEqual([
      'Naran & Kaghan Valley, Khyber Pakhtunkhwa',
      '3 days, 2 nights',
      'Departs from Lahore',
    ])
    expect(within(facts[0]!).getByRole('link')).toHaveAttribute('href', '/destinations/naran-kaghan-valley')
  })

  it('shows Flexible dates for a flexible trip and no schedule chip for a both trip without a label', () => {
    const { rerender } = render(<TripHero trip={{ ...naranTrip, type: 'flexible', scheduleLabel: null }} />)
    expect(chips()[0]).toBe('Flexible dates')

    rerender(<TripHero trip={{ ...naranTrip, type: 'both', scheduleLabel: null }} />)
    expect(chips()[0]).toBe('Friends and solo')
  })

  it('leaves out the destination fact when the trip has none', () => {
    render(<TripHero trip={{ ...naranTrip, destinations: [] }} />)

    expect(
      within(screen.getByRole('list', { name: 'Trip facts' }))
        .getAllByRole('listitem')
        .map((fact) => fact.textContent),
    ).toEqual(['3 days, 2 nights', 'Departs from Lahore'])
  })
})
