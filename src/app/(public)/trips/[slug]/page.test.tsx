import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { naranTrip, tripDetailErrorHandler } from '@/test/handlers/trips'
import { server } from '@/test/msw/server'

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

describe('Trip page (spec M1-04 AC-5 to AC-9)', () => {
  it('renders on first visit and refreshes every five minutes', async () => {
    expect(await generateStaticParams()).toEqual([])
    expect(revalidate).toBe(300)
  })

  it('exports the title, the built description and the canonical URL', async () => {
    const metadata = await generateMetadata(params(naranTrip.slug))

    expect(metadata.title).toBe('Naran, Kaghan & Babusar Top | Turaco Ventures')
    expect(metadata.description).toBe(
      'A 3-day trip from Lahore, every Thursday. Day-by-day plan, what is included and the next departures. From PKR 16,500 per person.',
    )
    expect(metadata.alternates?.canonical).toBe('/trips/naran-kaghan-babusar')
    expect(metadata.robots).toBeUndefined()
  })

  it('renders the sections in order, with weekdays from the departures', async () => {
    render(await TripPage(params(naranTrip.slug)))

    expect(screen.getByRole('heading', { level: 1, name: naranTrip.title })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Photos',
      'About this trip',
      'Day by day',
      'Included and not included',
      'Upcoming departures',
      'Bringing a group of 10 or more?',
    ])
    expect(screen.getByText('Day 0, Thursday night')).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'Price and booking' })).toBeInTheDocument()
  })

  it('links the call to action to the quote form with the trip and to WhatsApp', async () => {
    render(await TripPage(params(naranTrip.slug)))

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
