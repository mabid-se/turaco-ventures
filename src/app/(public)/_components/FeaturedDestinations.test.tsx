import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrl } from '@/test/handlers/api-url'
import {
  destinationsNetworkErrorHandler,
  emptyDestinationsHandler,
  featuredDestinations,
  page,
} from '@/test/handlers/public'
import { server } from '@/test/msw/server'

import FeaturedDestinations from './FeaturedDestinations'
import FeaturedDestinationsSkeleton from './FeaturedDestinationsSkeleton'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
})

function section() {
  return screen.getByRole('region', { name: 'Featured destinations' })
}

describe('FeaturedDestinations (spec M1-01 AC-8)', () => {
  it('requests five featured destinations and links each tile', async () => {
    let query = ''
    server.use(
      http.get(apiUrl('/api/v1/public/destinations'), ({ request }) => {
        query = new URL(request.url).search
        return HttpResponse.json(page(featuredDestinations))
      }),
    )
    render(await FeaturedDestinations())

    expect(query).toContain('featured=true')
    expect(query).toContain('pageSize=5')
    const tiles = within(section()).getAllByRole('link', { name: /trips?$/ })
    expect(tiles.map((tile) => tile.getAttribute('href'))).toEqual([
      '/destinations/hunza-valley',
      '/destinations/skardu',
      '/destinations/neelum-valley',
      '/destinations/swat-valley',
      '/destinations/kumrat-valley',
    ])
    expect(tiles[0]).toHaveAttribute('data-size', 'large')
    expect(within(section()).getByText('Best April to October')).toBeInTheDocument()
    expect(within(section()).getByRole('link', { name: 'All destinations' })).toHaveAttribute('href', '/destinations')
  })

  it('shows Loading destinations', () => {
    render(<FeaturedDestinationsSkeleton />)

    expect(within(section()).getByRole('status')).toHaveTextContent('Loading destinations')
    expect(within(section()).getByRole('link', { name: 'All destinations' })).toBeInTheDocument()
  })

  it('shows Destinations are coming soon', async () => {
    server.use(emptyDestinationsHandler)
    render(await FeaturedDestinations())

    expect(within(section()).getByText('Destinations are coming soon')).toBeInTheDocument()
    expect(within(section()).getByText(/We are adding new places every week/)).toBeInTheDocument()
    expect(within(section()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
  })

  it('shows the error alert with Try again', async () => {
    server.use(destinationsNetworkErrorHandler)
    render(await FeaturedDestinations())

    const alert = within(section()).getByRole('alert')
    expect(within(alert).getByText('We could not load destinations')).toBeInTheDocument()
    expect(within(alert).getByText('Check your connection and try again.')).toBeInTheDocument()
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(refresh).toHaveBeenCalledOnce()
  })
})
