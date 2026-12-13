import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { sessionHandler } from '@/test/handlers/auth'
import { customerUser, sessionMeHandler, staffUser } from '@/test/handlers/me'
import { publicReview, publicReviewPage, publicReviewsHandler } from '@/test/handlers/reviews'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripReviews from './TripReviews'

vi.mock('next/navigation', () => ({
  usePathname: () => '/trips/naran-kaghan-babusar',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))

const TRIP = { id: 't-naran', slug: 'naran-kaghan-babusar', title: 'Naran, Kaghan & Babusar Top' }
const SIX = Array.from({ length: 6 }, (_, index) => publicReview({ id: `p${index + 1}` }))
const signedInAs = (user: object) =>
  server.use(sessionHandler(true).handler, sessionMeHandler(() => HttpResponse.json(user)).handler)
const section = () => within(screen.getByRole('region', { name: 'Reviews' }))

describe('TripReviews (spec M5-09 AC-2 to AC-7)', () => {
  it('shows the summary and the first reviews from the server (AC-2, AC-3)', () => {
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage(SIX.slice(0, 2), { total: 14 })} />)

    expect(section().getByText('Travellers say')).toBeInTheDocument()
    expect(section().getByText('4.6')).toBeInTheDocument()
    expect(section().getByRole('img', { name: '4.6 out of 5 stars' })).toBeInTheDocument()
    expect(section().getByText('from 14 reviews')).toBeInTheDocument()
    expect(section().getAllByText('Ayesha K., Lahore')).toHaveLength(2)
  })

  it('adds the next page with "Show more reviews" until all show (AC-4)', async () => {
    const { held, release } = holdAnswer()
    const more = publicReviewsHandler(async () => {
      await held
      return HttpResponse.json(publicReviewPage([publicReview({ id: 'p7' })], { page: 2, total: 7 }))
    })
    server.use(more.handler)
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage(SIX, { total: 7 })} />)

    await userEvent.click(section().getByRole('button', { name: 'Show more reviews' }))
    expect(await section().findByRole('button', { name: 'Loading…' })).toBeDisabled()
    release()

    await vi.waitFor(() => expect(section().getAllByRole('listitem')).toHaveLength(7))
    expect(section().queryByRole('button', { name: 'Show more reviews' })).not.toBeInTheDocument()
    const query = new URL(more.requests[0]!.url).searchParams
    expect([query.get('trip'), query.get('page'), query.get('pageSize')]).toEqual([TRIP.slug, '2', '6'])
  })

  it('says to wait on a 429 for more reviews (error behavior)', async () => {
    server.use(publicReviewsHandler(() => apiError(429, 'Too many')).handler)
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage(SIX, { total: 7 })} />)

    await userEvent.click(section().getByRole('button', { name: 'Show more reviews' }))

    expect(await section().findByText('Too many requests. Please wait a minute and try again.')).toBeInTheDocument()
  })

  it('invites the first review when there are none (AC-6)', () => {
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage([], { total: 0, average: null })} />)

    expect(section().getByText('No reviews of this trip yet')).toBeInTheDocument()
    expect(section().getByText('Been on it with us? Tell other travellers how it went.')).toBeInTheDocument()
  })

  it('says the reviews could not load and tries again (AC-7)', async () => {
    server.use(publicReviewsHandler(() => HttpResponse.json(publicReviewPage([publicReview()], { total: 1 }))).handler)
    renderWithQuery(<TripReviews trip={TRIP} first={null} />)

    expect(section().getByText('We could not load the reviews')).toBeInTheDocument()
    expect(section().getByText('Check your connection and try again.')).toBeInTheDocument()
    await userEvent.click(section().getByRole('button', { name: 'Try again' }))

    expect(await section().findByText('Ayesha K., Lahore')).toBeInTheDocument()
  })

  it('sends a signed-out visitor to sign in and back to the reviews (AC-5)', async () => {
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage([], { total: 0, average: null })} />)

    expect(await section().findByRole('link', { name: 'Write a review (sign in first)' })).toHaveAttribute(
      'href',
      '/login?next=%2Ftrips%2Fnaran-kaghan-babusar%23reviews',
    )
  })

  it('opens the review dialog with this trip fixed for a customer (AC-5)', async () => {
    signedInAs({ ...customerUser, city: 'Lahore' })
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage([], { total: 0, average: null })} />)

    await userEvent.click(await section().findByRole('button', { name: 'Write a review' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Write a review' }))
    // The form's code loads when the dialog opens (spec M7-02 AC-6).
    expect(await dialog.findByText(TRIP.title, undefined, { timeout: 5000 })).toBeInTheDocument()
    expect(dialog.queryByRole('combobox', { name: 'Trip (optional)' })).not.toBeInTheDocument()
  })

  it('shows staff no "Write a review" (AC-5)', async () => {
    const me = sessionMeHandler(() => HttpResponse.json(staffUser('sales')))
    server.use(sessionHandler(true).handler, me.handler)
    renderWithQuery(<TripReviews trip={TRIP} first={publicReviewPage([], { total: 0, average: null })} />)

    await vi.waitFor(() => expect(me.requests).toHaveLength(1))
    expect(section().queryByRole('button', { name: 'Write a review' })).not.toBeInTheDocument()
    expect(section().queryByRole('link', { name: 'Write a review' })).not.toBeInTheDocument()
  })
})
