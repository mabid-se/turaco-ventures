import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  hunzaRequest,
  murreeItinerary,
  myBookingRequestsHandler,
  myItinerariesHandler,
  myQuotesHandler,
  serverError,
} from '@/test/handlers/account'
import { server } from '@/test/msw/server'
import { page } from '@/test/handlers/staff'
import { renderWithQuery } from '@/test/render'
import AccountOverview from './AccountOverview'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  // Thursday, December 10th, 2026, 1 PM in Pakistan.
  vi.setSystemTime(new Date('2026-12-10T08:00:00Z'))
})
afterEach(() => vi.useRealTimers())

const empty = () => HttpResponse.json(page([]))

describe('AccountOverview (spec M5-01)', () => {
  it('shows the next trip with its countdown, facts and actions (AC-5)', async () => {
    const itineraries = myItinerariesHandler()
    server.use(itineraries.handler, myQuotesHandler().handler, myBookingRequestsHandler().handler)
    renderWithQuery(<AccountOverview />)

    const card = await screen.findByRole('region', { name: 'Murree & Nathia Gali winter getaway' })
    expect(within(card).getByText('Your next trip')).toBeInTheDocument()
    expect(within(card).getByText('In 8 days')).toBeInTheDocument()
    expect(within(card).getByText('December 18th to 20th, 2026')).toBeInTheDocument()
    expect(within(card).getByText('3 people')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'QT-2026-0019' })).toHaveAttribute(
      'href',
      '/account/quotes/7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
    )
    expect(within(card).getByRole('link', { name: 'See the day-by-day plan' })).toHaveAttribute(
      'href',
      '/account/itineraries?trip=7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d-murree-nathia-gali-winter',
    )
    expect(within(card).getByRole('link', { name: 'Ask on WhatsApp' }).getAttribute('href')).toContain(
      encodeURIComponent('about my trip QT-2026-0019'),
    )
    expect(new URL(itineraries.requests[0]!.url).searchParams.get('pageSize')).toBe('1')
  })

  it('shows the latest quote with its status, dates and total (AC-6)', async () => {
    server.use(myItinerariesHandler().handler, myQuotesHandler().handler, myBookingRequestsHandler().handler)
    renderWithQuery(<AccountOverview />)

    const card = await screen.findByRole('region', { name: 'Latest quote' })
    expect(within(card).getByRole('link', { name: 'All quotes' })).toHaveAttribute('href', '/account/quotes')
    const quote = within(card).getByRole('link', { name: /QT-2026-0031/ })
    expect(quote).toHaveAttribute('href', '/account/quotes/3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f')
    expect(quote).toHaveTextContent('Valid')
    expect(quote).toHaveTextContent('Trip · travel December 24th, 2026')
    expect(quote).toHaveTextContent('Valid until December 15th, 2026')
    expect(quote).toHaveTextContent('PKR 98,000')
  })

  it('lists pending requests under "Waiting for us" (AC-7)', async () => {
    const requests = myBookingRequestsHandler()
    server.use(myItinerariesHandler().handler, myQuotesHandler().handler, requests.handler)
    renderWithQuery(<AccountOverview />)

    const card = await screen.findByRole('region', { name: 'Waiting for us' })
    const request = within(card).getByRole('link', { name: /Hunza & Attabad Lake in winter/ })
    expect(request).toHaveAttribute('href', `/account/bookings/${hunzaRequest().id}`)
    expect(request).toHaveTextContent('December 24th, 2026 · 2 people')
    expect(request).toHaveTextContent('Pending')
    expect(
      within(card).getByText('We confirm requests on WhatsApp or by phone, usually within a day.'),
    ).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'All bookings' })).toHaveAttribute('href', '/account/bookings')
    expect(new URL(requests.requests[0]!.url).searchParams.get('status')).toBe('pending')
  })

  it('offers quick links and the contact card (AC-8)', async () => {
    server.use(myItinerariesHandler().handler, myQuotesHandler().handler, myBookingRequestsHandler().handler)
    renderWithQuery(<AccountOverview />)

    const links = await screen.findByRole('region', { name: 'Quick links' })
    expect(within(links).getByRole('link', { name: /Browse trips/ })).toHaveAttribute('href', '/trips')
    expect(within(links).getByRole('link', { name: /Get a quote/ })).toHaveAttribute('href', '/request-quote')
    expect(within(links).getByRole('link', { name: /Your profile/ })).toHaveAttribute('href', '/account/profile')
    // Spec M5-04 (owner's M5-01 note): My payments joins once its page exists.
    expect(within(links).getByRole('link', { name: /My payments/ })).toHaveAttribute('href', '/account/payments')
    const help = screen.getByRole('region', { name: 'Questions about a trip?' })
    expect(within(help).getByRole('link', { name: /WhatsApp \+92 305 3554532/ })).toBeInTheDocument()
    expect(within(help).getByRole('link', { name: /Call \+92 330 5978097/ })).toHaveAttribute(
      'href',
      'tel:+923305978097',
    )
  })

  it('leaves out a card with nothing to show, and a trip that has started', async () => {
    const started = murreeItinerary({ startDate: '2026-12-09', endDate: '2026-12-11' })
    server.use(
      myItinerariesHandler(() => HttpResponse.json(page([started]))).handler,
      myQuotesHandler().handler,
      myBookingRequestsHandler(empty).handler,
    )
    renderWithQuery(<AccountOverview />)

    expect(await screen.findByRole('region', { name: 'Latest quote' })).toBeInTheDocument()
    expect(screen.queryByText('Your next trip')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Waiting for us' })).not.toBeInTheDocument()
  })

  it('welcomes a new customer with nothing yet (AC-9)', async () => {
    server.use(
      myItinerariesHandler(empty).handler,
      myQuotesHandler(empty).handler,
      myBookingRequestsHandler(empty).handler,
    )
    renderWithQuery(<AccountOverview />)

    const welcome = await screen.findByRole('region', { name: 'Your first trip starts here' })
    expect(within(welcome).getByRole('link', { name: 'Browse trips' })).toHaveAttribute('href', '/trips')
    expect(within(welcome).getByRole('link', { name: 'Get a quote' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Quick links' })).not.toBeInTheDocument()
  })

  it('shows skeletons while loading, then an error with Try again that asks again (AC-10)', async () => {
    let failing = true
    const answer = () => (failing ? serverError() : HttpResponse.json(page([])))
    server.use(myItinerariesHandler().handler, myQuotesHandler(answer).handler, myBookingRequestsHandler().handler)
    renderWithQuery(<AccountOverview />)

    expect(screen.getByRole('status', { name: 'Loading your account' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load your account')).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()

    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Your next trip')).toBeInTheDocument()
  })
})
