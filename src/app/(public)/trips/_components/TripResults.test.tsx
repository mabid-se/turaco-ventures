import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter, useSearchParams } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { emptyTripsHandler } from '@/test/handlers/public'
import { pagedTripsHandler, tripListErrorHandler, tripListHandler } from '@/test/handlers/trips'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripResults from './TripResults'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), useSearchParams: vi.fn() }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams('type=flexible') as unknown as ReturnType<typeof useSearchParams>,
  )
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const results = () => screen.getByRole('region', { name: 'Trips' })

describe('TripResults (spec M1-04 AC-2 to AC-4)', () => {
  it('shows the filter and the cards, filtered by the URL', async () => {
    server.use(tripListHandler)
    render(await TripResults())

    expect(screen.getByRole('region', { name: 'Find your trip' })).toBeInTheDocument()
    expect(within(results()).getAllByRole('article')).toHaveLength(3)
  })

  it('lets the API filter from 100 trips', async () => {
    server.use(pagedTripsHandler(100))
    renderWithQuery(await TripResults())

    expect(screen.getByRole('button', { name: 'Families' })).toBeInTheDocument()
  })

  it('shows the empty state and hides the filter', async () => {
    server.use(emptyTripsHandler)
    render(await TripResults())

    expect(within(results()).getByRole('heading', { name: 'No trips listed right now' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'New departures are added every week. Tell us where you want to go and we will plan a trip for your group.',
      ),
    ).toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: 'Request a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom',
    )
    expect(screen.queryByRole('region', { name: 'Find your trip' })).not.toBeInTheDocument()
  })

  it('shows the error with Try again and hides the filter', async () => {
    server.use(tripListErrorHandler)
    render(await TripResults())

    const alert = within(results()).getByRole('alert')
    expect(alert).toHaveTextContent('We could not load trips')
    expect(alert).toHaveTextContent(
      "Check your connection and try again. You can also message us on WhatsApp for this week's departures.",
    )
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('region', { name: 'Find your trip' })).not.toBeInTheDocument()
  })
})
