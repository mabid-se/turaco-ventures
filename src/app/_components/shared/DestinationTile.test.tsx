import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { featuredDestinations } from '@/test/handlers/public'

import DestinationTile from './DestinationTile'

const [hunza, , neelum, , kumrat] = featuredDestinations as [
  (typeof featuredDestinations)[number],
  (typeof featuredDestinations)[number],
  (typeof featuredDestinations)[number],
  (typeof featuredDestinations)[number],
  (typeof featuredDestinations)[number],
]

describe('DestinationTile (spec M1-01 AC-8)', () => {
  it('shows name, region and trip count, and links to the destination', () => {
    render(<DestinationTile destination={neelum} />)

    const link = screen.getByRole('link', { name: /Neelum Valley/ })
    expect(link).toHaveAttribute('href', '/destinations/neelum-valley')
    expect(screen.getByText('Azad Kashmir · 4 trips')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Neelum Valley' })).toBeInTheDocument()
  })

  it('shows the best season on the large tile only', () => {
    const { unmount } = render(<DestinationTile destination={hunza} isLarge />)
    expect(screen.getByText('Best April to October')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Hunza Valley/ })).toHaveAttribute('data-size', 'large')
    unmount()

    render(<DestinationTile destination={hunza} />)
    expect(screen.queryByText('Best April to October')).not.toBeInTheDocument()
  })

  it('says 1 trip for one and shows the neutral block without a photo', () => {
    render(<DestinationTile destination={kumrat} />)

    expect(screen.getByText('KPK · 1 trip')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
