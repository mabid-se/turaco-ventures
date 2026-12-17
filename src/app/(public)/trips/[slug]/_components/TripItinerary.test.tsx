import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { naranTrip } from '@/test/handlers/trips'

import TripItinerary from './TripItinerary'

const WEEKDAYS = { 0: 'Thursday night', 1: 'Friday', 2: 'Saturday', 3: 'Sunday' }
const days = () => within(screen.getByRole('region', { name: 'Day by day' })).getAllByRole('article')

describe('TripItinerary (spec M1-04 AC-6, Decision Q4)', () => {
  it('shows Day 0 first and every day with its weekday', () => {
    render(<TripItinerary days={naranTrip.itineraryDays} weekdays={WEEKDAYS} />)

    expect(days().map((day) => within(day).getByRole('heading', { level: 3 }).textContent)).toEqual([
      'Lahore to Islamabad',
      'Islamabad to Naran',
      'Saif-ul-Malook and Babusar Top',
      'Naran to Lahore',
    ])
    expect(within(days()[0]!).getByText('Day 0, Thursday night')).toBeInTheDocument()
    expect(within(days()[1]!).getByText('Day 1, Friday')).toBeInTheDocument()
  })

  it('shows the details, the timed stops, the meals, the night and the travel time', () => {
    render(<TripItinerary days={naranTrip.itineraryDays} weekdays={WEEKDAYS} />)

    const day = days()[1]!
    expect(within(day).getByText('The road climbs through Abbottabad.')).toBeInTheDocument()
    expect(within(day).getByText('We reach Naran by evening.')).toBeInTheDocument()
    const stops = within(within(day).getByRole('list', { name: 'Stops on day 1' })).getAllByRole('listitem')
    expect(stops.map((stop) => stop.textContent)).toEqual(['7:00 AM Pickup in Islamabad', '6:00 PM Check in at Naran'])
    const meta = within(within(day).getByRole('list', { name: 'Day 1 at a glance' })).getAllByRole('listitem')
    expect(meta.map((item) => item.textContent)).toEqual([
      'Breakfast and dinner',
      'Night in Naran',
      '6-8 hours of travel',
    ])
  })

  it('shows day details written in the text editor formatted (spec M3-03 AC-7, M7-15 AC-8)', () => {
    const [night, first, ...rest] = naranTrip.itineraryDays
    const marked = {
      ...first!,
      details: '<p>Pack <strong>warm clothes</strong>.</p><ol><li>Pickup</li><li>Lunch at Balakot</li></ol>',
    }
    render(<TripItinerary days={[night!, marked, ...rest]} weekdays={WEEKDAYS} />)

    const day = within(days()[1]!)
    expect(day.getByText('warm clothes').tagName).toBe('STRONG')
    expect(day.getByText('Lunch at Balakot').tagName).toBe('LI')
  })

  it('hides the stops and the line that have no values', () => {
    render(<TripItinerary days={naranTrip.itineraryDays} weekdays={WEEKDAYS} />)

    const lastDay = days()[3]!
    expect(within(lastDay).queryByRole('list', { name: 'Stops on day 3' })).not.toBeInTheDocument()
    expect(
      within(within(lastDay).getByRole('list', { name: 'Day 3 at a glance' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Breakfast'])
  })

  it('shows Day n only without weekdays', () => {
    render(<TripItinerary days={naranTrip.itineraryDays} weekdays={null} />)

    expect(within(days()[1]!).getByText('Day 1')).toBeInTheDocument()
  })

  it('hides the itinerary without days', () => {
    render(<TripItinerary days={[]} weekdays={null} />)

    expect(screen.queryByRole('region', { name: 'Day by day' })).not.toBeInTheDocument()
  })
})
