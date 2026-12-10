import { render, screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { publicReview, publicReviewPage, publicReviewsHandler } from '@/test/handlers/reviews'
import { server } from '@/test/msw/server'

import FeaturedReviews from './FeaturedReviews'

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

const IMRAN = publicReview({
  id: 'p-imran',
  text: 'We took 42 students to Naran. The team stayed with us the whole time.',
  author: { displayName: 'Imran Q.', city: 'Faisalabad' },
  travelMonth: '2026-06',
})
const AYESHA = publicReview({ id: 'p-ayesha', author: { displayName: 'Ayesha K.', city: null }, travelMonth: null })

describe('FeaturedReviews (spec M5-09 AC-8, AC-9)', () => {
  it('asks for the two newest featured reviews and shows them with name, city, trip and month', async () => {
    const reviews = publicReviewsHandler(() => HttpResponse.json(publicReviewPage([IMRAN, AYESHA])))
    server.use(reviews.handler)

    render(await FeaturedReviews())

    const query = new URL(reviews.requests[0]!.url).searchParams
    expect([query.get('featured'), query.get('pageSize')]).toEqual(['true', '2'])
    const section = within(screen.getByRole('region', { name: 'Groups come back with stories, not complaints' }))
    expect(section.getByText('Travellers say')).toBeInTheDocument()
    expect(section.queryByText('Sample reviews')).not.toBeInTheDocument()
    const cards = section.getAllByRole('listitem')
    expect(cards).toHaveLength(2)
    expect(within(cards[0]!).getByText(`"${IMRAN.text}"`)).toBeInTheDocument()
    expect(within(cards[0]!).getByRole('img', { name: '5 out of 5 stars' })).toBeInTheDocument()
    expect(cards[0]).toHaveTextContent('Imran Q., Faisalabad · Naran, Kaghan & Babusar Top, June 2026')
    expect(within(cards[0]!).getByRole('link', { name: 'Naran, Kaghan & Babusar Top' })).toHaveAttribute(
      'href',
      '/trips/naran-kaghan-babusar#reviews',
    )
    expect(cards[1]).toHaveTextContent(/^.*Ayesha K\. · Naran, Kaghan & Babusar Top$/)
  })

  it('leaves the section out without featured reviews', async () => {
    server.use(publicReviewsHandler(() => HttpResponse.json(publicReviewPage([]))).handler)

    const { container } = render(await FeaturedReviews())

    expect(container).toBeEmptyDOMElement()
  })

  it('leaves the section out when the call fails', async () => {
    server.use(publicReviewsHandler(() => HttpResponse.json({}, { status: 500 })).handler)

    const { container } = render(await FeaturedReviews())

    expect(container).toBeEmptyDOMElement()
  })
})
