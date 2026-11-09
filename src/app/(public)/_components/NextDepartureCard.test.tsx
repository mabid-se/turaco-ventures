import { render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { apiUrl } from '@/test/handlers/api-url'
import { featuredTrips, tripsErrorHandler } from '@/test/handlers/public'
import { server } from '@/test/msw/server'

import NextDepartureCard from './NextDepartureCard'

const tripsUrl = apiUrl('/api/v1/public/trips')

function respondWith(trips: typeof featuredTrips) {
  server.use(http.get(tripsUrl, () => HttpResponse.json({ data: trips, meta: { page: 1, pageSize: 4, total: 4 } })))
}

describe('NextDepartureCard (spec M1-01 AC-4)', () => {
  it('shows the trip with the earliest next departure', async () => {
    // The API order puts Neelum (November 5th) before Ayubia (October 31st); Naran (October 29th) is earliest.
    respondWith([featuredTrips[1]!, featuredTrips[2]!, featuredTrips[0]!])
    render(await NextDepartureCard())

    const card = screen.getByRole('article', { name: 'Naran, Kaghan & Babusar Top' })
    expect(within(card).getByText('Next group departure')).toBeInTheDocument()
    expect(within(card).getByText('Every Thursday')).toBeInTheDocument()
    expect(within(card).getByRole('heading', { level: 2, name: 'Naran, Kaghan & Babusar Top' })).toBeInTheDocument()
    expect(within(card).getByText('October 29th, 2026')).toBeInTheDocument()
    expect(within(card).getByText('3 days, 2 nights')).toBeInTheDocument()
    expect(within(card).getByText('Per person')).toBeInTheDocument()
    expect(within(card).getByText('PKR 16,500')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'View trip' })).toHaveAttribute('href', '/trips/naran-kaghan-babusar')
  })

  it('shows Price on request for a hidden price', async () => {
    respondWith([{ ...featuredTrips[0]!, nextDeparture: { startDate: '2026-10-29', price: null } }])
    render(await NextDepartureCard())

    expect(screen.getByText('Price on request')).toBeInTheDocument()
  })

  it('renders nothing without a next departure', async () => {
    respondWith([featuredTrips[3]!])
    const { container } = render(await NextDepartureCard())

    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when the trips request fails', async () => {
    server.use(tripsErrorHandler)
    const { container } = render(await NextDepartureCard())

    expect(container).toBeEmptyDOMElement()
  })
})
