import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import MapCard from './MapCard'

describe('MapCard (spec M1-03 AC-7)', () => {
  it('shows the name and coordinates and links Google Maps in a new tab', () => {
    render(<MapCard name="Naran & Kaghan Valley" latitude={34.9097} longitude={73.6508} />)

    expect(screen.getByText('Naran & Kaghan Valley')).toBeInTheDocument()
    expect(screen.getByText('34.91° N, 73.65° E')).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Open in Google Maps (opens in a new tab)' })
    expect(link).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=34.9097%2C73.6508')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener')
  })

  it('hides the map without coordinates', () => {
    const { rerender } = render(<MapCard name="Naran" latitude={34.9} longitude={null} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()

    rerender(<MapCard name="Naran" />)
    expect(screen.queryByText('Naran')).not.toBeInTheDocument()
  })
})
