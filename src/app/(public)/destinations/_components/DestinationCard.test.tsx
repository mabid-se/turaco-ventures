import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { destinationList } from '@/test/handlers/destinations'

import DestinationCard from './DestinationCard'

/** The card's facts as { term: definition }, read from the description list's roles. */
function facts() {
  const definitions = screen.getAllByRole('definition').map((item) => item.textContent)
  return Object.fromEntries(screen.getAllByRole('term').map((term, index) => [term.textContent, definitions[index]]))
}

const naran = destinationList[1]!
const skardu = destinationList[2]!

describe('DestinationCard (spec M1-03 AC-2)', () => {
  it('links the name to the detail page and shows the summary', () => {
    render(<DestinationCard destination={naran} />)

    const card = screen.getByRole('article')
    expect(within(card).getByRole('heading', { level: 3, name: 'Naran & Kaghan Valley' })).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Naran & Kaghan Valley' })).toHaveAttribute(
      'href',
      '/destinations/naran-kaghan-valley',
    )
    expect(within(card).getByText('Naran & Kaghan Valley summary')).toBeInTheDocument()
    expect(within(card).getByRole('img', { name: 'Naran & Kaghan Valley' })).toBeInTheDocument()
  })

  it('shows the full region name', () => {
    render(<DestinationCard destination={naran} />)

    expect(screen.getByText('Khyber Pakhtunkhwa')).toBeInTheDocument()
  })

  it('shows the departure badge only with a schedule', () => {
    const { rerender } = render(
      <DestinationCard
        destination={naran}
        summary={{ scheduleLabel: 'Every Thursday', lowestPrice: null, nextDeparture: null }}
      />,
    )
    expect(screen.getByText('Every Thursday')).toBeInTheDocument()

    rerender(<DestinationCard destination={naran} />)
    expect(screen.queryByText('Every Thursday')).not.toBeInTheDocument()
  })

  it('shows best season and trip count with their fallbacks', () => {
    const { rerender } = render(<DestinationCard destination={naran} />)
    expect(facts()).toEqual({ 'Best season': 'May–Sep', Trips: '3 trips' })

    rerender(<DestinationCard destination={skardu} />)
    expect(facts()).toEqual({ 'Best season': 'Ask us', Trips: 'On request' })

    rerender(<DestinationCard destination={{ ...naran, tripCount: 1 }} />)
    expect(facts().Trips).toBe('1 trip')
  })

  it('shows the From price and next departure only when known', () => {
    const { rerender } = render(
      <DestinationCard
        destination={naran}
        summary={{ scheduleLabel: null, lowestPrice: 16500, nextDeparture: '2026-12-03' }}
      />,
    )
    expect(facts().From).toBe('PKR 16,500')
    expect(screen.getByText(/^Next:/)).toHaveTextContent('Next: December 3rd, 2026')
    expect(screen.getByText('December 3rd, 2026')).toHaveAttribute('datetime', '2026-12-03')

    rerender(<DestinationCard destination={naran} />)
    expect(screen.queryByText('From')).not.toBeInTheDocument()
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument()
  })

  it('shows the neutral block without a photo', () => {
    render(<DestinationCard destination={{ ...naran, coverImageUrl: null }} />)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Naran & Kaghan Valley' })).toBeInTheDocument()
  })
})
