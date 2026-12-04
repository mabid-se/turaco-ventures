import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import CustomTripCta from './_components/CustomTripCta'
import DestinationsHeader from './_components/DestinationsHeader'
import { metadata, revalidate } from './page'

describe('Destinations page (spec M1-03 AC-1)', () => {
  it('exports the title, description and canonical URL and refreshes every minute, so a saved change shows within a minute (spec M3-03 Q3 A)', () => {
    // Spec M1-07 AC-11: the search title and description; AC-1, AC-2: the sharing card with the default image.
    expect(metadata.title).toBe('Best Places to Visit in Pakistan | Turaco Ventures')
    expect(metadata.description).toBe(
      'Hunza, Skardu, Naran, Swat, Neelum, Kumrat and more: best time to visit, tour packages, hotels and transport for each place. Free quote on WhatsApp.',
    )
    expect(metadata.alternates?.canonical).toBe('/destinations')
    expect(metadata.openGraph).toMatchObject({ type: 'website', url: '/destinations', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
    expect(revalidate).toBe(60)
  })

  it('shows the band with breadcrumb, eyebrow and h1', () => {
    render(<DestinationsHeader />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByText('Destinations')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Where we go')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Destinations across Pakistan' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'From the peaks of Gilgit-Baltistan to the desert forts of Cholistan. Each page shows the best season, our trips and the hotels we book there.',
      ),
    ).toBeInTheDocument()
  })

  it('links the call to action to the quote form and WhatsApp', () => {
    render(<CustomTripCta />)

    const cta = screen.getByRole('region', { name: 'Somewhere else in mind?' })
    expect(
      within(cta).getByText(
        'We plan custom trips anywhere in Pakistan, with your dates, your group size and your budget.',
      ),
    ).toBeInTheDocument()
    expect(within(cta).getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(within(cta).getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })
})
