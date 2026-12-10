import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { murreeItinerary } from '@/test/handlers/account'

import TripPlan from './TripPlan'

describe('TripPlan (spec M5-03 AC-4 to AC-6)', () => {
  it('shows each day with its date, title, details, timed stops, meals, night and time on the road (AC-4)', () => {
    render(<TripPlan trip={murreeItinerary()} />)

    expect(
      screen.getByText('Times are a guide; weather and roads may change them. Your driver confirms each morning.'),
    ).toBeInTheDocument()
    const day = within(screen.getByRole('article', { name: 'Islamabad to Murree' }))
    expect(day.getByText('Day 1, Friday, December 18th, 2026')).toBeInTheDocument()
    expect(
      day.getByText('We leave Islamabad after breakfast and spend the afternoon on Mall Road.'),
    ).toBeInTheDocument()
    // The stops come first in the day, before the meals, night and road line.
    expect(day.getAllByRole('listitem')[0]).toHaveTextContent('7:00 AMPickup in Islamabad')
    expect(day.getByText('Breakfast and dinner')).toBeInTheDocument()
    expect(day.getByText('Night in Murree')).toBeInTheDocument()
    expect(day.getByText('2 hours on the road')).toBeInTheDocument()
    const second = within(screen.getByRole('article', { name: 'Nathia Gali and the Pipeline Track' }))
    expect(second.getByText('Day 2, Saturday, December 19th, 2026')).toBeInTheDocument()
    expect(second.queryByRole('list')).not.toBeInTheDocument()
  })

  it('numbers the days without dates when the trip has none (AC-6)', () => {
    const trip = murreeItinerary({ startDate: null, endDate: null })
    trip.days = trip.days.map((day) => ({ ...day, date: null }))
    render(<TripPlan trip={trip} />)

    expect(screen.getByText('Day 1')).toBeInTheDocument()
    expect(screen.getByText('Day 2')).toBeInTheDocument()
    expect(screen.getByText('Dates to be confirmed')).toBeInTheDocument()
  })

  it('shows the trip facts with the quotation and trip page links, and the help card (AC-5)', () => {
    render(<TripPlan trip={murreeItinerary()} />)

    const facts = within(screen.getByRole('region', { name: 'Trip facts' }))
    expect(facts.getByText('December 18th to 20th, 2026')).toBeInTheDocument()
    expect(facts.getByText('3')).toBeInTheDocument()
    expect(facts.getByRole('link', { name: 'QT-2026-0019' })).toHaveAttribute(
      'href',
      '/account/quotes/7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
    )
    expect(facts.getByRole('link', { name: 'See the trip page' })).toHaveAttribute(
      'href',
      '/trips/murree-nathia-gali-winter',
    )
    const help = within(screen.getByRole('region', { name: 'Need to change something?' }))
    expect(help.getByText('Dates, people or rooms: tell us and we will update your plan.')).toBeInTheDocument()
    expect(help.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('about%20my%20trip%20QT-2026-0019'),
    )
    expect(help.getByRole('link', { name: 'Call +92 330 5978097' })).toHaveAttribute('href', 'tel:+923305978097')
  })
})
