import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { http, HttpResponse } from 'msw'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'
import { apiUrl } from '@/test/handlers/api-url'
import { publicReview, publicReviewPage, publicReviewsHandler } from '@/test/handlers/reviews'
import { naranTrip, tripDetailErrorHandler } from '@/test/handlers/trips'
import { server } from '@/test/msw/server'
import { getAllJsonLd, renderWithQuery } from '@/test/render'

import TripError from './error'
import TripLoading from './loading'
import TripNotFound from './not-found'
import TripPage, { generateMetadata, generateStaticParams, revalidate } from './page'

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })

/** The Naran trip with some fields changed. */
const tripWith = (change: Partial<typeof naranTrip>) =>
  http.get(apiUrl('/api/v1/public/trips/:slug'), () => HttpResponse.json({ data: { ...naranTrip, ...change } }))

describe('Trip page (spec M1-04 AC-5 to AC-9)', () => {
  it('renders on first visit and refreshes every minute, so a saved change shows within a minute (spec M3-03 Q3 A)', async () => {
    expect(await generateStaticParams()).toEqual([])
    expect(revalidate).toBe(60)
  })

  it('exports the title, the built description and the canonical URL', async () => {
    const metadata = await generateMetadata(params(naranTrip.slug))

    // Spec M1-07 AC-11: the search title and description built from the trip.
    expect(metadata.title).toBe('Naran, Kaghan & Babusar Top Tour, 3 Days from Lahore | Turaco Ventures')
    expect(metadata.description).toBe(
      '3-day Naran, Kaghan & Babusar Top tour from Lahore, every Thursday. From PKR 16,500 per person. Day-by-day plan, inclusions and next departures.',
    )
    expect(metadata.alternates?.canonical).toBe('/trips/naran-kaghan-babusar')
    expect(metadata.robots).toBeUndefined()
  })

  // Spec M1-07 AC-3: the trip's own photo on WhatsApp, Facebook and search results.
  it('shares the first photo with its caption', async () => {
    const metadata = await generateMetadata(params(naranTrip.slug))

    const image = { url: naranTrip.images[0]!.url, alt: 'Lake' }
    expect(metadata.openGraph).toMatchObject({ url: '/trips/naran-kaghan-babusar', images: [image] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [image] })
  })

  it('uses the name when the photo has no caption', async () => {
    server.use(tripWith({ images: [naranTrip.images[1]!] }))

    const metadata = await generateMetadata(params(naranTrip.slug))

    expect(metadata.openGraph?.images).toEqual([{ url: naranTrip.images[1]!.url, alt: naranTrip.title }])
  })

  it('falls back to the default image without photos', async () => {
    server.use(tripWith({ images: [] }))

    const metadata = await generateMetadata(params(naranTrip.slug))

    expect(metadata.openGraph?.images).toEqual([DEFAULT_OG_IMAGE])
  })

  it('returns no metadata for an unknown slug', async () => {
    expect(await generateMetadata(params('atlantis'))).toEqual({})
  })

  // Spec M1-07 AC-7.
  it('renders one ld+json script on the trip page', async () => {
    renderWithQuery(await TripPage(params(naranTrip.slug)))

    const blocks = getAllJsonLd()
    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({ '@type': 'TouristTrip', name: naranTrip.title, offers: { price: 16500 } })
  })

  it('renders the sections in order, with weekdays from the departures', async () => {
    renderWithQuery(await TripPage(params(naranTrip.slug)))

    expect(screen.getByRole('heading', { level: 1, name: naranTrip.title })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Photos',
      'About this trip',
      'Day by day',
      'Included and not included',
      'Upcoming departures',
      'Reviews',
      'Bringing a group of 10 or more?',
    ])
    expect(screen.getByText('Day 0, Thursday night')).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'Price and booking' })).toBeInTheDocument()
  })

  it('asks for the newest six reviews of the trip and shows the rating (spec M5-09 AC-1, AC-2)', async () => {
    const reviews = publicReviewsHandler(() => HttpResponse.json(publicReviewPage([publicReview()], { total: 14 })))
    server.use(reviews.handler)

    renderWithQuery(await TripPage(params(naranTrip.slug)))

    const query = new URL(reviews.requests[0]!.url).searchParams
    expect([query.get('trip'), query.get('page'), query.get('pageSize')]).toEqual([naranTrip.slug, '1', '6'])
    expect(screen.getByRole('link', { name: /4\.6.*14 reviews/ })).toHaveAttribute('href', '#reviews')
    expect(screen.getByText('from 14 reviews')).toBeInTheDocument()
  })

  it('still shows the trip when the reviews fail (spec M5-09 AC-7)', async () => {
    server.use(publicReviewsHandler(() => HttpResponse.json({}, { status: 500 })).handler)

    renderWithQuery(await TripPage(params(naranTrip.slug)))

    expect(screen.getByRole('heading', { level: 1, name: naranTrip.title })).toBeInTheDocument()
    expect(screen.getByText('We could not load the reviews')).toBeInTheDocument()
  })

  it('links the call to action to the quote form with the trip and to WhatsApp', async () => {
    renderWithQuery(await TripPage(params(naranTrip.slug)))

    const cta = screen.getByRole('region', { name: 'Bringing a group of 10 or more?' })
    expect(
      within(cta).getByText(
        'Schools, offices and big families can have this trip as a private departure on their own dates.',
      ),
    ).toBeInTheDocument()
    expect(within(cta).getByRole('link', { name: 'Request a quote' })).toHaveAttribute(
      'href',
      '/request-quote?need=trip&trip=naran-kaghan-babusar',
    )
    expect(within(cta).getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923053554532',
    )
  })

  it('calls notFound on 404', async () => {
    await expect(TripPage(params('atlantis'))).rejects.toMatchObject({ digest: expect.stringContaining('404') })
  })

  it('throws on other failures', async () => {
    server.use(tripDetailErrorHandler)

    await expect(TripPage(params(naranTrip.slug))).rejects.toMatchObject({ status: 503 })
  })
})

describe('Trip not found, error and loading (spec M1-04 AC-9)', () => {
  it('shows the not-found page with All trips and WhatsApp', () => {
    render(<TripNotFound />)

    expect(screen.getByRole('heading', { level: 1, name: 'We could not find this trip' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All trips' })).toHaveAttribute('href', '/trips')
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
  })

  it('shows the error page with Try again', async () => {
    const retry = vi.fn()
    render(<TripError error={new Error('Service unavailable')} retry={retry} />)

    expect(screen.getByRole('heading', { level: 1, name: 'We could not load this trip' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('announces Loading trip while the page loads', () => {
    render(<TripLoading />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading trip')
  })
})
