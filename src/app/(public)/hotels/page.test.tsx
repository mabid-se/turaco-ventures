import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ListingSkeleton } from '@/app/(public)/_components/listing/ListingSection'

import HotelsHeader, { HotelsCta } from './_components/HotelsHeader'
import { metadata, revalidate } from './page'

describe('Hotels page (spec M1-05 AC-1)', () => {
  it('exports the title, description and canonical URL and refreshes every five minutes', () => {
    expect(metadata.title).toBe('Hotels in Naran, Hunza, Skardu, Swat and Neelum | Turaco Ventures')
    expect(metadata.description).toBe(
      'Partner hotels across northern Pakistan: family rooms, cottages and lake-view huts. See rates per night in PKR and get a quote on WhatsApp.',
    )
    expect(metadata.alternates?.canonical).toBe('/hotels')
    expect(metadata.robots).toBeUndefined()
    expect(revalidate).toBe(300)
  })

  it('shows the band with breadcrumb, eyebrow, h1 and intro', () => {
    render(<HotelsHeader />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(breadcrumb).getByText('Hotels')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Where you stay')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Hotels we book' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Partner hotels in the north that our team has stayed in. Book rooms on their own, or as part of a trip.',
      ),
    ).toBeInTheDocument()
  })

  it('ends with the call to action', () => {
    render(<HotelsCta />)

    const cta = screen.getByRole('region', { name: 'Rooms for a family or a group?' })
    expect(
      within(cta).getByText(
        'Tell us the destination, dates and number of people. We check availability and send rooms and prices on WhatsApp.',
      ),
    ).toBeInTheDocument()
    expect(within(cta).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=hotel',
    )
    expect(within(cta).getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })

  it('shows three skeleton cards while the list loads (AC-5)', () => {
    render(<ListingSkeleton title="Hotels" loading="Loading hotels" />)

    const results = screen.getByRole('region', { name: 'Hotels' })
    expect(within(results).getByRole('status')).toHaveTextContent('Loading hotels')
    expect(results).toHaveAttribute('aria-busy', 'true')
  })
})
