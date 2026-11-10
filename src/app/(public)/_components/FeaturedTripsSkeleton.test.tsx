import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import FeaturedTripsSkeleton from './FeaturedTripsSkeleton'

describe('FeaturedTripsSkeleton (spec M1-01 AC-7)', () => {
  it('announces Loading trips, is busy and keeps the section and its link', () => {
    render(<FeaturedTripsSkeleton />)

    const section = screen.getByRole('region', { name: 'Featured trips' })
    expect(within(section).getByRole('status')).toHaveTextContent('Loading trips')
    expect(section).toHaveAttribute('aria-busy', 'true')
    expect(within(section).getByRole('link', { name: 'See all trips' })).toHaveAttribute('href', '/trips')
  })
})
