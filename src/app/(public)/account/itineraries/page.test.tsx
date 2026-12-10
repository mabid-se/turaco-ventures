import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { murreeItinerary, myItinerariesHandler } from '@/test/handlers/account'
import { customerUser, meHandler, staffUser } from '@/test/handlers/me'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import MyTripsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account/itineraries',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

const props = (trip?: string) => ({ searchParams: Promise.resolve(trip === undefined ? {} : { trip }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account/itineraries (spec M5-03)', () => {
  it('is titled "My trips"', () => {
    expect(metadata.title).toBe('My trips | Turaco Ventures')
  })

  it('opens the plan named by ?trip= with the My trips tab current (AC-3)', async () => {
    server.use(
      meHandler(() => HttpResponse.json(customerUser)).handler,
      myItinerariesHandler(() => HttpResponse.json(page([murreeItinerary()]))).handler,
    )

    renderWithQuery((await MyTripsPage(props('7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d-murree-nathia-gali-winter')))!)

    expect(await screen.findByRole('heading', { name: 'Day by day' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My trips' })).toHaveAttribute('aria-current', 'page')
  })

  it('sends staff to their profile', async () => {
    server.use(meHandler(() => HttpResponse.json(staffUser('operations'))).handler)

    expect(await redirectTarget(MyTripsPage(props()))).toBe('/account/profile')
  })
})
