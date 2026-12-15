import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import AboutPage, { metadata } from './page'

describe('About page (spec M1-02 AC-1, AC-2)', () => {
  it('exports the title, description and canonical URL', () => {
    // Spec M1-07 AC-11: the search title and description; AC-1, AC-2: the sharing card with the default image.
    expect(metadata.title).toBe('About Turaco Ventures: Tour Operator in Islamabad, Pakistan')
    expect(metadata.description).toBe(
      'Turaco Ventures is a tour operator in Islamabad that plans group tours, custom trips, hotels and transport across Pakistan for travellers from every city.',
    )
    expect(metadata.alternates?.canonical).toBe('/about')
    expect(metadata.openGraph).toMatchObject({ type: 'website', url: '/about', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
  })

  it('puts "Trips for every kind of traveller" on the sand band (spec M1-08 AC-1)', () => {
    render(<AboutPage />)

    expect(screen.getByRole('region', { name: 'Trips for every kind of traveller' })).toHaveAttribute(
      'data-tone',
      'muted',
    )
  })

  it('renders the sections in order, with the figures after the story (spec M1-08 AC-9)', () => {
    render(<AboutPage />)

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Started by travellers, for travellers',
      'Turaco Ventures in numbers',
      'Everything for a trip in Pakistan, in one place',
      'Trips for every kind of traveller',
      'A small team that knows the north',
      'Tell us where you want to go',
    ])
    expect(screen.queryByText('Placeholder numbers')).not.toBeInTheDocument()
  })
})
