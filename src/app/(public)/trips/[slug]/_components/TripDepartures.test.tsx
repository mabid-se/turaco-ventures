import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranTrip } from '@/test/handlers/trips'

import TripDepartures from './TripDepartures'

const rows = () => within(screen.getByRole('region', { name: 'Upcoming departures' })).getAllByRole('listitem')

describe('TripDepartures (spec M1-04 AC-7, Decision Q5, Decision Day 0)', () => {
  it('shows each departure from the Day 0 night to the last day', () => {
    render(<TripDepartures trip={naranTrip} />)

    expect(rows()).toHaveLength(3)
    expect(rows()[0]).toHaveTextContent('October 29th, 2026 to November 1st, 2026')
    expect(rows()[0]).toHaveTextContent('Thursday night to Sunday')
  })

  it('links Choose this date to the quote form with the departure', () => {
    render(<TripDepartures trip={naranTrip} />)

    expect(within(rows()[0]!).getByRole('link', { name: 'Choose this date: October 29th, 2026' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&trip=naran-kaghan-babusar&departure=2026-10-29',
    )
  })

  it('shows seats left at five or fewer and nothing above that', () => {
    render(<TripDepartures trip={naranTrip} />)

    expect(within(rows()[0]!).getByText('5 seats left')).toBeInTheDocument()
    expect(within(rows()[2]!).queryByText(/seats? left/)).not.toBeInTheDocument()
  })

  it('shows Full with Ask on WhatsApp in place of Choose this date', () => {
    render(<TripDepartures trip={naranTrip} />)

    const full = rows()[1]!
    expect(within(full).getByText('Full')).toBeInTheDocument()
    expect(within(full).queryByRole('link', { name: /Choose this date/ })).not.toBeInTheDocument()
    expect(within(full).getByRole('link', { name: 'Ask on WhatsApp: November 5th, 2026' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })

  it('shows the departure price only when it differs from the trip price', () => {
    render(<TripDepartures trip={naranTrip} />)

    expect(within(rows()[2]!).getByText('PKR 18,000')).toBeInTheDocument()
    expect(within(rows()[0]!).queryByText(/PKR/)).not.toBeInTheDocument()
  })

  it('shows one date and one weekday for a one-day trip', () => {
    render(
      <TripDepartures
        trip={{ ...naranTrip, durationDays: 1, itineraryDays: [], departures: [naranTrip.departures[0]!] }}
      />,
    )

    expect(rows()[0]).toHaveTextContent('October 29th, 2026')
    expect(within(rows()[0]!).getByText('Thursday')).toBeInTheDocument()
    expect(rows()[0]).not.toHaveTextContent(' to ')
  })

  it('shows the empty state with a quote link', () => {
    render(<TripDepartures trip={{ ...naranTrip, departures: [] }} />)

    const section = screen.getByRole('region', { name: 'Upcoming departures' })
    expect(within(section).getByRole('heading', { name: 'No dates announced yet' })).toBeInTheDocument()
    expect(within(section).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&trip=naran-kaghan-babusar',
    )
  })

  it('hides the departures for a flexible trip', () => {
    render(<TripDepartures trip={{ ...naranTrip, type: 'flexible' }} />)

    expect(screen.queryByRole('region', { name: 'Upcoming departures' })).not.toBeInTheDocument()
  })
})
