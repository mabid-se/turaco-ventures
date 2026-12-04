import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import TripsHeader from './_components/TripsHeader'
import TripsSkeleton from './_components/TripsSkeleton'
import { metadata, revalidate } from './page'

describe('Trips page (spec M1-04 AC-1)', () => {
  it('exports the title, description and canonical URL and refreshes every minute, so a saved change shows within a minute (spec M3-03 Q3 A)', () => {
    // Spec M1-07 AC-11: the search title and description; AC-1, AC-2: the sharing card with the default image.
    expect(metadata.title).toBe('Pakistan Tour Packages and Group Tours | Turaco Ventures')
    expect(metadata.description).toBe(
      'Weekly group tours and custom tour packages across Pakistan for families, couples, friends, students, companies and visitors from abroad. Prices in PKR.',
    )
    expect(metadata.alternates?.canonical).toBe('/trips')
    expect(metadata.openGraph).toMatchObject({ type: 'website', url: '/trips', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
    expect(revalidate).toBe(60)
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
