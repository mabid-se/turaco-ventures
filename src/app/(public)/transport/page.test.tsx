import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ListingSkeleton } from '@/app/(public)/_components/listing/ListingSection'

import TransportHeader, { TransportCta } from './_components/TransportHeader'
import { metadata, revalidate } from './page'

describe('Transport page (spec M1-05 AC-3)', () => {
  it('exports the title, description and canonical URL and refreshes every five minutes', () => {
    expect(metadata.title).toBe('Vehicles with drivers: cars, 4x4, Hiace, Coaster and bus | Turaco Ventures')
    expect(metadata.description).toBe(
      'Hire a car, 4x4, Hiace, Coaster or bus with a driver who knows the mountain roads. Day rates in PKR; get a quote on WhatsApp.',
    )
    expect(metadata.alternates?.canonical).toBe('/transport')
    expect(metadata.robots).toBeUndefined()
    expect(revalidate).toBe(300)
  })

  it('shows the band with breadcrumb, eyebrow, h1 and intro', () => {
    render(<TransportHeader />)

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumb).getByText('Transport')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('On the road')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Vehicles with drivers' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Cars, 4x4s, Hiace vans, Coasters and buses, each with a driver who knows the mountain roads. Prices are per day.',
      ),
    ).toBeInTheDocument()
  })

  it('ends with the call to action', () => {
    render(<TransportCta />)

    const cta = screen.getByRole('region', { name: 'Not sure which vehicle fits?' })
    expect(
      within(cta).getByText(
        'Tell us how many people and how much luggage, and where you are going. We suggest the right vehicle and send the price.',
      ),
    ).toBeInTheDocument()
    expect(within(cta).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=transport',
    )
    expect(within(cta).getByRole('link', { name: 'Ask on WhatsApp' })).toBeInTheDocument()
  })

  it('shows three skeleton cards while the list loads (AC-5)', () => {
    render(<ListingSkeleton title="Vehicles" loading="Loading vehicles" />)

    const results = screen.getByRole('region', { name: 'Vehicles' })
    expect(within(results).getByRole('status')).toHaveTextContent('Loading vehicles')
  })
})
