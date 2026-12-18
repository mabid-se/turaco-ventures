import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'

import TermsPage, { metadata } from './page'

describe('Terms page (spec M1-07 AC-10)', () => {
  it('exports the terms metadata', () => {
    expect(metadata.title).toBe('Terms and Conditions | Turaco Ventures')
    expect(metadata.description).toBe(
      "The terms for quotes and bookings with Turaco Ventures: payment, cancellations, changes to a trip, travellers' duties and our responsibility.",
    )
    expect(metadata.alternates?.canonical).toBe('/terms')
    expect(metadata.openGraph).toMatchObject({ url: '/terms', images: [DEFAULT_OG_IMAGE] })
    expect(metadata.robots).toBeUndefined()
  })

  it('renders every terms section heading', () => {
    render(<TermsPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Terms and conditions' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'About these terms',
      'Quotes and prices',
      'Registration and the undertaking form',
      'Our trips',
      'Cancellation by you',
      'Cancellation by us',
      'Changes during a trip',
      'Seats',
      'Conduct',
      'Care for nature',
      'Belongings and accidents',
      'Photos',
      'Use of this website',
      'Law',
      'Questions?',
    ])
  })

  it('shows the four cancellation rows', () => {
    render(<TermsPage />)

    const table = screen.getByRole('table', { name: 'Cancellation charges, with PKR 20,000 paid as an example' })
    const rows = within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) =>
        within(row)
          .getAllByRole('cell')
          .map((cell) => cell.textContent),
      )
    expect(rows).toEqual([
      ['7 days or more before the trip', '10%', 'PKR 18,000'],
      ['3 to 6 days before', '30%', 'PKR 14,000'],
      ['Less than 3 days, more than 24 hours', '50%', 'PKR 10,000'],
      ['24 hours or less, or not showing up', '100%', 'PKR 0'],
    ])
  })

  it('links to the privacy page and the quote form', () => {
    render(<TermsPage />)

    expect(screen.getByRole('link', { name: 'privacy policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'request a quote' })).toHaveAttribute('href', '/request-quote')
  })

  it('shows the day the owner approved the terms (spec M1-07, December 18th, 2026)', () => {
    render(<TermsPage />)

    expect(screen.getByText('Last updated: December 18th, 2026')).toBeInTheDocument()
  })
})
