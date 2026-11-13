import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter, useSearchParams } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  destinationListHandler,
  destinationsErrorHandler,
  listTripsHandler,
  tripsNetworkErrorHandler,
} from '@/test/handlers/destinations'
import { emptyDestinationsHandler } from '@/test/handlers/public'
import { server } from '@/test/msw/server'

import DestinationResults from './DestinationResults'
import DestinationsSkeleton from './DestinationsSkeleton'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), useSearchParams: vi.fn() }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams('region=khyber_pakhtunkhwa') as unknown as ReturnType<typeof useSearchParams>,
  )
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const results = () => screen.getByRole('region', { name: 'Destinations' })

describe('DestinationResults (spec M1-03 AC-2 to AC-4)', () => {
  it('shows the filter and the cards, filtered by the URL, with their trip badges', async () => {
    server.use(destinationListHandler, listTripsHandler)
    render(await DestinationResults())

    expect(screen.getByRole('region', { name: 'Find a destination' })).toContainElement(
      screen.getByRole('searchbox', { name: 'Search destinations' }),
    )
    const cards = within(results()).getAllByRole('article')
    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
      'Naran & Kaghan Valley',
      'Swat Valley',
    ])
    expect(within(cards[0]!).getByText('Every Thursday')).toBeInTheDocument()
  })

  it('shows the cards without trip details when the trips cannot be loaded', async () => {
    server.use(destinationListHandler, tripsNetworkErrorHandler)
    render(await DestinationResults())

    expect(within(results()).getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByText('Every Thursday')).not.toBeInTheDocument()
  })

  it('shows the empty state and hides the filter', async () => {
    server.use(emptyDestinationsHandler)
    render(await DestinationResults())

    expect(within(results()).getByRole('heading', { name: 'Destinations are on their way' })).toBeInTheDocument()
    expect(
      within(results()).getByText(
        'We are adding our destinations now. Tell us where you want to go and we will plan the trip with you.',
      ),
    ).toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: 'Request a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('shows the error with Try again and hides the filter', async () => {
    server.use(destinationsErrorHandler)
    render(await DestinationResults())

    const alert = within(results()).getByRole('alert')
    expect(within(alert).getByText('We could not load destinations')).toBeInTheDocument()
    expect(
      within(alert).getByText(
        'Check your connection and try again. You can also ask us on WhatsApp where we travel this month.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()

    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(refresh).toHaveBeenCalledTimes(1)
  })
})

describe('DestinationsSkeleton (spec M1-03 AC-4)', () => {
  it('shows the skeleton cards, busy and announced, while loading', () => {
    render(<DestinationsSkeleton />)

    expect(results()).toHaveAttribute('aria-busy', 'true')
    expect(within(results()).getByRole('status')).toHaveTextContent('Loading destinations')
  })
})
