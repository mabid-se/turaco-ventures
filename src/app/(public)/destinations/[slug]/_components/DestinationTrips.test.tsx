import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { featuredTrips } from '@/test/handlers/public'

import DestinationTrips from './DestinationTrips'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
})

const NAME = 'Naran & Kaghan Valley'
const section = () => screen.getByRole('region', { name: `Trips to ${NAME}` })

describe('DestinationTrips (spec M1-03 AC-8)', () => {
  it('shows the trips in the order the API sends them', () => {
    render(<DestinationTrips name={NAME} slug="naran-kaghan-valley" trips={featuredTrips.slice(0, 2)} />)

    expect(within(section()).getByText('Go with us')).toBeInTheDocument()
    expect(
      within(section())
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Naran, Kaghan & Babusar Top', 'Neelum Valley: Keran, Sharda & Arang Kel'])
  })

  it('shows the empty state with a custom trip link', () => {
    render(<DestinationTrips name={NAME} slug="naran-kaghan-valley" trips={[]} />)

    expect(within(section()).getByText(`No ${NAME} trips listed right now`)).toBeInTheDocument()
    expect(
      within(section()).getByText(
        `We still go to ${NAME} every season. Tell us your dates and group size and we will plan it with you.`,
      ),
    ).toBeInTheDocument()
    expect(within(section()).getByRole('link', { name: 'Request a custom trip' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&category=custom&destination=naran-kaghan-valley',
    )
  })

  it('shows the error with Try again', async () => {
    render(<DestinationTrips name={NAME} slug="naran-kaghan-valley" trips={null} />)

    const alert = within(section()).getByRole('alert')
    expect(within(alert).getByText(`We could not load trips to ${NAME}`)).toBeInTheDocument()
    expect(
      within(alert).getByText(
        "Check your connection and try again, or message us on WhatsApp for this week's departures.",
      ),
    ).toBeInTheDocument()
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(refresh).toHaveBeenCalledTimes(1)
  })
})
