import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrl } from '@/test/handlers/api-url'
import { emptyTripsHandler, featuredTrips, page, tripsErrorHandler } from '@/test/handlers/public'
import { server } from '@/test/msw/server'

import FeaturedTrips from './FeaturedTrips'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
})

function section() {
  return screen.getByRole('region', { name: 'Featured trips' })
}

describe('FeaturedTrips (spec M1-01 AC-6, AC-7)', () => {
  it('requests four featured trips and lists them', async () => {
    let query = ''
    server.use(
      http.get(apiUrl('/api/v1/public/trips'), ({ request }) => {
        query = new URL(request.url).search
        return HttpResponse.json(page(featuredTrips))
      }),
    )
    render(await FeaturedTrips())

    expect(query).toContain('featured=true')
    expect(query).toContain('pageSize=4')
    expect(within(section()).getByText('Weekly departures')).toBeInTheDocument()
    expect(within(section()).getAllByRole('article')).toHaveLength(4)
    expect(within(section()).getByRole('heading', { name: 'Ayubia Pipeline & Mushkpuri Top' })).toBeInTheDocument()
  })

  it('shows the empty state', async () => {
    server.use(emptyTripsHandler)
    render(await FeaturedTrips())

    expect(within(section()).getByText('No group departures right now')).toBeInTheDocument()
    expect(within(section()).getByText(/New departures are added every week/)).toBeInTheDocument()
    expect(within(section()).getByRole('link', { name: 'Request a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )
  })

  it('shows the error alert with Try again', async () => {
    server.use(tripsErrorHandler)
    render(await FeaturedTrips())

    const alert = within(section()).getByRole('alert')
    expect(within(alert).getByText('We could not load trips')).toBeInTheDocument()
    expect(within(alert).getByText(/You can also message us on WhatsApp/)).toBeInTheDocument()
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(refresh).toHaveBeenCalledOnce()
  })

  it('always links to all trips', async () => {
    server.use(tripsErrorHandler)
    render(await FeaturedTrips())

    expect(within(section()).getByRole('link', { name: 'See all trips' })).toHaveAttribute('href', '/trips')
  })
})
