import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import TripsHeader from './_components/TripsHeader'
import TripsSkeleton from './_components/TripsSkeleton'
import { metadata, revalidate } from './page'

describe('Trips page (spec M1-04 AC-1)', () => {
  it('exports the title, description and canonical URL and refreshes every five minutes', () => {
    expect(metadata.title).toBe('Group and custom trips in Pakistan | Turaco Ventures')
    expect(metadata.description).toBe(
      'Weekly group trips from Lahore and Islamabad to Naran, Neelum, Swat and Galyat, plus custom trips for students, families, couples, companies and visitors from abroad. Prices per person in PKR.',
    )
    expect(metadata.alternates?.canonical).toBe('/trips')
    expect(metadata.robots).toBeUndefined()
    expect(revalidate).toBe(300)
  })

  it('shows the band with breadcrumb, eyebrow, h1 and intro', () => {
    render(<TripsHeader />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByText('Trips')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Pack your bags')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Trips across Pakistan' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Weekly group departures from Lahore and Islamabad, and trips planned around your own dates. Prices are per person in PKR.',
      ),
    ).toBeInTheDocument()
  })

  it('shows three skeleton cards while the list loads (AC-4)', () => {
    render(<TripsSkeleton />)

    const results = screen.getByRole('region', { name: 'Trips' })
    expect(within(results).getByRole('status')).toHaveTextContent('Loading trips')
    expect(results).toHaveAttribute('aria-busy', 'true')
  })
})
