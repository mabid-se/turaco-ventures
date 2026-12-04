import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { http, HttpResponse } from 'msw'

import { DEFAULT_OG_IMAGE } from '@/lib/seo'
import { apiUrl } from '@/test/handlers/api-url'
import {
  destinationDetailErrorHandler,
  listTripsHandler,
  naranDetail,
  tripsNetworkErrorHandler,
} from '@/test/handlers/destinations'
import { server } from '@/test/msw/server'
import { getAllJsonLd, renderWithQuery } from '@/test/render'

import DestinationError from './error'
import DestinationLoading from './loading'
import DestinationNotFound from './not-found'
import DestinationPage, { generateMetadata, generateStaticParams, revalidate } from './page'

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useRouter: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const params = (slug: string) => ({ params: Promise.resolve({ slug }) })

/** The Naran destination with some fields changed. */
const destinationWith = (change: Partial<typeof naranDetail>) =>
  http.get(apiUrl('/api/v1/public/destinations/:slug'), () =>
    HttpResponse.json({ data: { ...naranDetail, ...change } }),
  )

describe('Destination page (spec M1-03 AC-5 to AC-10)', () => {
  it('renders on first visit and refreshes every minute, so a saved change shows within a minute (spec M3-03 Q3 A)', async () => {
    expect(await generateStaticParams()).toEqual([])
    expect(revalidate).toBe(60)
  })

  it('exports the title, summary and canonical URL', async () => {
    const metadata = await generateMetadata(params('naran-kaghan-valley'))

    // Spec M1-07 AC-11: the search title and description built from the destination.
    expect(metadata.title).toBe('Naran & Kaghan Valley Tour Packages and Travel Guide | Turaco Ventures')
    expect(metadata.description).toBe(
      'Glacier lakes, green meadows and the high road over Babusar Top. Plan your Naran & Kaghan Valley trip: best time to visit, tour packages, hotels and transport.',
    )
    expect(metadata.alternates?.canonical).toBe('/destinations/naran-kaghan-valley')
    expect(metadata.robots).toBeUndefined()
  })

  // Spec M1-07 AC-3.
  it('shares the first photo with its caption', async () => {
    const metadata = await generateMetadata(params('naran-kaghan-valley'))

    const image = { url: naranDetail.images[0]!.url, alt: 'Saif-ul-Malook Lake' }
    expect(metadata.openGraph).toMatchObject({ url: '/destinations/naran-kaghan-valley', images: [image] })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [image] })
  })

  it('uses the name when the photo has no caption', async () => {
    server.use(destinationWith({ images: [naranDetail.images[2]!] }))

    const metadata = await generateMetadata(params('naran-kaghan-valley'))

    expect(metadata.openGraph?.images).toEqual([{ url: naranDetail.images[2]!.url, alt: 'Naran & Kaghan Valley' }])
  })

  it('falls back to the default image without photos', async () => {
    server.use(destinationWith({ images: [] }))

    const metadata = await generateMetadata(params('naran-kaghan-valley'))

    expect(metadata.openGraph?.images).toEqual([DEFAULT_OG_IMAGE])
  })

  it('returns no metadata for an unknown slug', async () => {
    expect(await generateMetadata(params('atlantis'))).toEqual({})
  })

  // Spec M1-07 AC-8.
  it('renders one TouristDestination ld+json script', async () => {
    server.use(listTripsHandler)
    renderWithQuery(await DestinationPage(params('naran-kaghan-valley')))

    const blocks = getAllJsonLd()
    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({ '@type': 'TouristDestination', name: 'Naran & Kaghan Valley' })
  })

  it('renders the sections in order with the trip facts', async () => {
    server.use(listTripsHandler)
    // The hotels section holds the quote dialog, which sends through TanStack Query (spec M1-05 AC-6).
    renderWithQuery(await DestinationPage(params('naran-kaghan-valley')))

    expect(screen.getByRole('heading', { level: 1, name: 'Naran & Kaghan Valley' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Photos',
      'About Naran & Kaghan Valley',
      'Attractions',
      'Travel tips',
      'Plan your Naran & Kaghan Valley trip',
      'Trips to Naran & Kaghan Valley',
      'Hotels in Naran & Kaghan Valley',
      'Planning Naran & Kaghan Valley for your group?',
    ])
    const band = screen.getByRole('region', { name: 'Naran & Kaghan Valley' })
    expect(within(band).getByText('Every Thursday')).toBeInTheDocument()
    expect(within(band).getByText('Best May to September')).toBeInTheDocument()
    const aside = screen.getByRole('complementary', { name: 'Plan your trip' })
    expect(within(aside).getByText('2 trips')).toBeInTheDocument()
    expect(within(aside).getByText('PKR 16,500')).toBeInTheDocument()
  })

  it('still renders the page when the trips cannot be loaded', async () => {
    server.use(tripsNetworkErrorHandler)
    // The hotels section holds the quote dialog, which sends through TanStack Query (spec M1-05 AC-6).
    renderWithQuery(await DestinationPage(params('naran-kaghan-valley')))

    const trips = screen.getByRole('region', { name: 'Trips to Naran & Kaghan Valley' })
    expect(within(trips).getByRole('alert')).toHaveTextContent('We could not load trips to Naran & Kaghan Valley')
    expect(screen.queryByText('Every Thursday')).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Hotels in Naran & Kaghan Valley' })).toBeInTheDocument()
  })

  it('calls notFound on 404', async () => {
    await expect(DestinationPage(params('atlantis'))).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    })
  })

  it('throws on other failures', async () => {
    server.use(destinationDetailErrorHandler)

    await expect(DestinationPage(params('naran-kaghan-valley'))).rejects.toMatchObject({ status: 503 })
  })
})

describe('Destination not found, error and loading (spec M1-03 AC-10)', () => {
  it('shows the not-found page with All destinations and WhatsApp', () => {
    render(<DestinationNotFound />)

    expect(screen.getByRole('heading', { level: 1, name: 'We could not find this destination' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All destinations' })).toHaveAttribute('href', '/destinations')
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
  })

  it('shows the error page with Try again', async () => {
    const retry = vi.fn()
    render(<DestinationError error={new Error('Service unavailable')} retry={retry} />)

    expect(screen.getByRole('heading', { level: 1, name: 'We could not load this destination' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('announces Loading destination while the page loads', () => {
    render(<DestinationLoading />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading destination')
  })
})
