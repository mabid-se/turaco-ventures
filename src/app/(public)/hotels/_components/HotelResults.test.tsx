import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter, useSearchParams } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hotelsFailureHandler, hotelsHandler } from '@/test/handlers/listings'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import HotelResults from './HotelResults'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), useSearchParams: vi.fn(), usePathname: () => '/hotels' }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams('destination=swat-valley') as unknown as ReturnType<typeof useSearchParams>,
  )
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const results = () => screen.getByRole('region', { name: 'Hotels' })

describe('HotelResults (spec M1-05 AC-2, AC-5)', () => {
  it('shows the filter card and the cards, filtered by the URL', async () => {
    server.use(hotelsHandler())
    renderWithQuery(await HotelResults())

    expect(screen.getByRole('region', { name: 'Filter hotels' })).toBeInTheDocument()
    expect(within(results()).getAllByRole('article')).toHaveLength(1)
    expect(within(results()).getByRole('heading', { level: 3, name: 'Kalam Valley Cottages' })).toBeInTheDocument()
  })

  it('shows the empty state without the filter when no hotel is published', async () => {
    server.use(hotelsHandler([]))
    renderWithQuery(await HotelResults())

    expect(screen.queryByRole('region', { name: 'Filter hotels' })).not.toBeInTheDocument()
    expect(within(results()).getByText('No hotels listed yet')).toBeInTheDocument()
    expect(
      within(results()).getByText(
        'We still book rooms across the north. Tell us where and when, and we send options with prices.',
      ),
    ).toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=hotel',
    )
  })

  it('shows the error with Try again without the filter when the API fails', async () => {
    server.use(hotelsFailureHandler)
    renderWithQuery(await HotelResults())

    expect(screen.queryByRole('region', { name: 'Filter hotels' })).not.toBeInTheDocument()
    const alert = within(results()).getByRole('alert')
    expect(alert).toHaveTextContent('We could not load hotels')
    expect(alert).toHaveTextContent('Check your connection and try again, or ask us on WhatsApp.')
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(refresh).toHaveBeenCalledTimes(1)
  })
})
