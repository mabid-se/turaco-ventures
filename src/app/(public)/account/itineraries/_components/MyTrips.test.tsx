import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { murreeItinerary, myItinerariesHandler, serverError, skarduItinerary } from '@/test/handlers/account'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import MyTrips from './MyTrips'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), usePathname: () => '/account/itineraries' }))
const replace = vi.fn()
beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push: vi.fn(), replace, refresh: vi.fn() } as unknown as ReturnType<
    typeof useRouter
  >)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T08:00:00Z'))
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

const MURREE_KEY = 'QT-2026-0019-murree-nathia-gali-winter'
const OLD_MURREE_KEY = '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d-murree-nathia-gali-winter'
const answer = (...trips: ReturnType<typeof murreeItinerary>[]) =>
  myItinerariesHandler(() => HttpResponse.json(page(trips)))
const renderTrips = (planKey: string | null = null) =>
  renderWithQuery(
    <>
      <MyTrips planKey={planKey} />
      <Toaster />
    </>,
  )

describe('MyTrips (spec M5-03)', () => {
  it('shows a card per booked trip in the API order, with badge, dates, people and quotation (AC-1, AC-2)', async () => {
    const trips = answer(murreeItinerary(), skarduItinerary())
    server.use(trips.handler)

    renderTrips()

    expect(screen.getByRole('heading', { level: 1, name: 'My trips' })).toBeInTheDocument()
    expect(screen.getByText('Day-by-day plans for your confirmed trips.')).toBeInTheDocument()
    const cards = within(await screen.findByRole('list', { name: 'Your trips' })).getAllByRole('article')
    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
      'Murree & Nathia Gali winter getaway',
      'Skardu & Shangrila',
    ])
    expect(cards[0]).toHaveTextContent('In 8 days')
    expect(cards[0]).toHaveTextContent('December 18th to 20th, 2026')
    expect(cards[0]).toHaveTextContent('3 people')
    expect(cards[0]).toHaveTextContent('QT-2026-0019')
    expect(
      within(cards[0]!).getByRole('link', { name: 'Open the plan for Murree & Nathia Gali winter getaway' }),
    ).toHaveAttribute('href', `/account/itineraries?trip=${MURREE_KEY}`)
    expect(cards[1]).toHaveTextContent('Travelled')
    const query = new URL(trips.requests[0]!.url).searchParams
    expect([query.get('page'), query.get('pageSize')]).toEqual(['1', '50'])
  })

  it('says "Dates to be confirmed" and shows no badge for an undated trip (AC-6)', async () => {
    server.use(answer(murreeItinerary({ startDate: null, endDate: null })).handler)

    renderTrips()

    const card = await screen.findByRole('article')
    expect(card).toHaveTextContent('Dates to be confirmed')
    expect(card).not.toHaveTextContent('In 8 days')
  })

  it('opens the plan named in the URL in place of the cards, in the band too (AC-3)', async () => {
    server.use(answer(skarduItinerary(), murreeItinerary()).handler)

    renderTrips(MURREE_KEY)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Murree & Nathia Gali winter getaway' }),
    ).toBeInTheDocument()
    expect(screen.getByText('December 18th to 20th, 2026 · 3 people · QT-2026-0019')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All trips' })).toHaveAttribute('href', '/account/itineraries')
    expect(screen.getByRole('heading', { name: 'Day by day' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Your trips' })).not.toBeInTheDocument()
  })

  it.each([
    ['an old link', OLD_MURREE_KEY],
    ['a number in small letters', 'qt-2026-0019-murree-nathia-gali-winter'],
  ])('opens the plan from %s, and the address changes to the number (M9-02 AC-3, AC-4)', async (_case, key) => {
    window.history.replaceState(null, '', `/account/itineraries?trip=${key}`)
    server.use(answer(murreeItinerary()).handler)

    renderTrips(key)

    expect(await screen.findByRole('heading', { name: 'Day by day' })).toBeInTheDocument()
    expect(window.location.search).toBe(`?trip=${MURREE_KEY}`)
    expect(replace).not.toHaveBeenCalled()
    window.history.replaceState(null, '', '/')
  })

  it('shows the list with a toast for a plan that is not theirs, and drops the key (AC-8)', async () => {
    server.use(answer(murreeItinerary()).handler)

    renderTrips('0b0b0b0b-0000-4000-8000-000000000000-hunza')

    expect(await screen.findByText('That trip is not in your account')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Your trips' })).toBeInTheDocument()
    expect(replace).toHaveBeenCalledWith('/account/itineraries')
  })

  it('offers Browse trips when there are none yet (AC-7)', async () => {
    server.use(answer().handler)

    renderTrips()

    expect(await screen.findByRole('heading', { name: 'No trips yet' })).toBeInTheDocument()
    expect(
      screen.getByText('When you accept a quotation for a trip, its day-by-day plan shows up here.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse trips' })).toHaveAttribute('href', '/trips')
  })

  it('shows skeleton cards while loading, then an error with Try again that asks again (AC-7)', async () => {
    let fail = true
    server.use(
      myItinerariesHandler(() => (fail ? serverError() : HttpResponse.json(page([murreeItinerary()])))).handler,
    )

    renderTrips()

    expect(screen.getByRole('status', { name: 'Loading your trips' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load your trips')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('list', { name: 'Your trips' })).toBeInTheDocument()
  })
})
