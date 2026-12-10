import { screen, within } from '@testing-library/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { vehiclesFailureHandler, vehiclesHandler } from '@/test/handlers/listings'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VehicleResults from './VehicleResults'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), useSearchParams: vi.fn(), usePathname: () => '/transport' }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams('type=jeep') as unknown as ReturnType<typeof useSearchParams>,
  )
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const results = () => screen.getByRole('region', { name: 'Vehicles' })

describe('VehicleResults (spec M1-05 AC-4, AC-5)', () => {
  it('shows the filter card and the cards, filtered by the URL', async () => {
    server.use(vehiclesHandler())
    renderWithQuery(await VehicleResults())

    expect(screen.getByRole('region', { name: 'Filter vehicles' })).toBeInTheDocument()
    expect(within(results()).getByRole('heading', { level: 3, name: 'Toyota Prado 4x4' })).toBeInTheDocument()
    expect(within(results()).getAllByRole('article')).toHaveLength(1)
  })

  it('shows the empty state without the filter when no vehicle is published', async () => {
    server.use(vehiclesHandler([]))
    renderWithQuery(await VehicleResults())

    expect(screen.queryByRole('region', { name: 'Filter vehicles' })).not.toBeInTheDocument()
    expect(within(results()).getByText('No vehicles listed yet')).toBeInTheDocument()
    expect(
      within(results()).getByText('We still arrange transport for any group size. Tell us your route and dates.'),
    ).toBeInTheDocument()
    expect(within(results()).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=transport',
    )
  })

  it('shows the error with Try again without the filter when the API fails', async () => {
    server.use(vehiclesFailureHandler)
    renderWithQuery(await VehicleResults())

    expect(screen.queryByRole('region', { name: 'Filter vehicles' })).not.toBeInTheDocument()
    const alert = within(results()).getByRole('alert')
    expect(alert).toHaveTextContent('We could not load vehicles')
    expect(alert).toHaveTextContent('Check your connection and try again, or ask us on WhatsApp.')
  })
})
