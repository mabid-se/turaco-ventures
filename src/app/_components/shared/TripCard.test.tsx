import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { featuredTrips } from '@/test/handlers/public'

import TripCard from './TripCard'

const [naran, neelum, ayubia, skardu] = featuredTrips as [
  (typeof featuredTrips)[number],
  (typeof featuredTrips)[number],
  (typeof featuredTrips)[number],
  (typeof featuredTrips)[number],
]

function facts() {
  return within(screen.getByRole('article'))
    .getAllByRole('definition')
    .map((fact) => fact.textContent)
}

describe('TripCard (spec M1-01 AC-6)', () => {
  it('shows price per person, place, facts and title link', () => {
    render(<TripCard trip={naran} />)

    const card = screen.getByRole('article')
    expect(within(card).getByRole('heading', { level: 3, name: 'Naran, Kaghan & Babusar Top' })).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Naran, Kaghan & Babusar Top' })).toHaveAttribute(
      'href',
      '/trips/naran-kaghan-babusar',
    )
    expect(within(card).getByRole('img', { name: 'Naran, Kaghan & Babusar Top' })).toBeInTheDocument()
    expect(within(card).getByText('Every Thursday')).toBeInTheDocument()
    expect(within(card).getByText('PKR 16,500')).toBeInTheDocument()
    expect(within(card).getByText('/ person')).toBeInTheDocument()
    expect(within(card).getByText('Kaghan Valley, KPK')).toBeInTheDocument()
    expect(facts()).toEqual(['3', 'Islamabad', 'May–Sep'])
  })

  it('shows the first departure city and how many more (spec M1-08 AC-3, Q1 A)', () => {
    const { rerender } = render(<TripCard trip={{ ...naran, departureCities: ['Lahore', 'Islamabad'] }} />)
    expect(facts()).toEqual(['3', 'Lahore +1', 'May–Sep'])

    rerender(<TripCard trip={{ ...naran, departureCities: [] }} />)
    expect(facts()).toEqual(['3', 'May–Sep'])
  })

  it('shows Flexible dates and Price on request, and leaves out a missing best season', () => {
    render(<TripCard trip={skardu} />)

    const card = screen.getByRole('article')
    expect(within(card).getByText('Flexible dates')).toBeInTheDocument()
    expect(within(card).getByText('Price on request')).toBeInTheDocument()
    expect(within(card).queryByText('/ person')).not.toBeInTheDocument()
    expect(within(card).getByText('Skardu, Gilgit-Baltistan')).toBeInTheDocument()
    expect(within(card).queryByText('Best')).not.toBeInTheDocument()
    expect(facts()).toEqual(['6', 'Islamabad'])
  })

  it('shows the neutral block when the photo host is not allowed', () => {
    render(<TripCard trip={skardu} />)

    expect(within(screen.getByRole('article')).queryByRole('img')).not.toBeInTheDocument()
  })

  it('prefers savings, then next departure, then the card note', () => {
    const { unmount } = render(<TripCard trip={neelum} />)
    expect(screen.getByText('Save PKR 500')).toBeInTheDocument()
    expect(screen.getByText('PKR 17,000')).toBeInTheDocument()
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument()
    unmount()

    const { unmount: unmountAyubia } = render(<TripCard trip={ayubia} />)
    const time = screen.getByText('October 31st, 2026')
    expect(time.tagName).toBe('TIME')
    expect(time).toHaveAttribute('datetime', '2026-10-31')
    expect(screen.getByText(/^Next:/)).toBeInTheDocument()
    unmountAyubia()

    render(<TripCard trip={skardu} />)
    expect(screen.getByText('Custom groups of 10 or more')).toBeInTheDocument()
  })

  it('shows no footer line when the trip has none of them', () => {
    render(<TripCard trip={{ ...skardu, cardNote: null }} />)

    expect(screen.queryByText('Custom groups of 10 or more')).not.toBeInTheDocument()
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument()
  })
})

describe('TripCard category chips (spec M1-04 AC-2)', () => {
  it('shows who the trip suits only with showCategories', () => {
    const { rerender } = render(<TripCard trip={naran} />)
    expect(screen.queryByRole('list', { name: 'Suits' })).not.toBeInTheDocument()

    rerender(<TripCard trip={naran} showCategories />)

    const suits = screen.getByRole('list', { name: 'Suits' })
    expect(
      within(suits)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Friends and solo', 'Families'])
  })
})
