import { cache } from 'react'

import { TRIPS_API_MODE_FROM, TRIPS_API_PAGE_SIZE } from '@/lib/constants'
import { TRIP_REVIEWS_PAGE_SIZE } from '@/lib/review'
import { summarizeTripsByDestination } from '@/lib/utils'
import { ApiError } from './errors'
import type { components } from './generated/schema'
import { apiRequest } from './request'
import { apiClient } from './server-client'

/**
 * Server-side loaders for the public pages (spec M1-01). A failed call returns null, so the section shows its error
 * state and the rest of the page still renders; the failure is logged once with the operation name and status.
 */
function logFailure(operation: string, error: unknown) {
  const status = error instanceof ApiError ? error.status : 'unknown'
  console.error(`[api] ${operation} failed (status ${status})`)
}

async function loadList<Item>(operation: string, call: () => Promise<{ data: Item[] }>): Promise<Item[] | null> {
  try {
    return (await call()).data
  } catch (error) {
    logFailure(operation, error)
    return null
  }
}

/** The four featured trips of the landing page; shared by the hero card and the trips section in one render. */
export const getFeaturedTrips = cache(() =>
  loadList('listPublicTrips', () =>
    apiRequest(() => apiClient.GET('/api/v1/public/trips', { params: { query: { featured: true, pageSize: 4 } } })),
  ),
)

/** The two newest featured reviews of the landing page (spec M5-09 AC-8, AC-9); null when the call fails. */
export const getFeaturedReviews = cache(() =>
  loadList('listPublicReviews', () =>
    apiRequest(() => apiClient.GET('/api/v1/public/reviews', { params: { query: { featured: true, pageSize: 2 } } })),
  ),
)

export type PublicReviewList = components['schemas']['PublicReviewListDto']

/** A trip's first page of reviews with its summary (spec M5-09 AC-1, AC-2); null when the call fails (AC-7). */
export const getTripReviews = cache(async (slug: string): Promise<PublicReviewList | null> => {
  try {
    return await apiRequest(() =>
      apiClient.GET('/api/v1/public/reviews', {
        params: { query: { trip: slug, page: 1, pageSize: TRIP_REVIEWS_PAGE_SIZE } },
      }),
    )
  } catch (error) {
    logFailure('listPublicReviews', error)
    return null
  }
})

/** The five featured destinations of the landing page. */
export const getFeaturedDestinations = cache(() =>
  loadList('listPublicDestinations', () =>
    apiRequest(() =>
      apiClient.GET('/api/v1/public/destinations', { params: { query: { featured: true, pageSize: 5 } } }),
    ),
  ),
)

type DestinationListItem = components['schemas']['PublicDestinationListItemDto']
type DestinationDetail = components['schemas']['PublicDestinationDetailDto']
type TripListItem = components['schemas']['PublicTripListItemDto']
type TripListPage = components['schemas']['PublicTripListResponseDto']
type TripDetail = components['schemas']['PublicTripDetailDto']
type HotelListItem = components['schemas']['PublicHotelListItemDto']
type VehicleListItem = components['schemas']['PublicVehicleListItemDto']

/** The API's largest page; M1 lists are small, so a few pages hold everything (spec M1-03). */
const PAGE_SIZE = 50
const MAX_PAGES = 4

/** Every page of a public list (at most MAX_PAGES calls), or null when a call fails. */
async function loadAllPages<Item>(
  operation: string,
  call: (page: number) => Promise<{ data: Item[]; meta: { total: number } }>,
): Promise<Item[] | null> {
  try {
    const items: Item[] = []
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const result = await call(page)
      items.push(...result.data)
      if (result.data.length === 0 || items.length >= result.meta.total) break
    }
    return items
  } catch (error) {
    logFailure(operation, error)
    return null
  }
}

/** Every published destination, in the API's order (staff order, then name), for the list page's filter. */
export const getDestinations = cache(() =>
  loadAllPages<DestinationListItem>('listPublicDestinations', (page) =>
    apiRequest(() =>
      apiClient.GET('/api/v1/public/destinations', { params: { query: { page, pageSize: PAGE_SIZE } } }),
    ),
  ),
)

/** The list cards' badge, lowest price and next departure per destination slug (Decision 4). */
export const getTripSummaries = cache(async () => {
  const trips = await loadAllPages<TripListItem>('listPublicTrips', (page) =>
    apiRequest(() =>
      apiClient.GET('/api/v1/public/trips', {
        params: { query: { sort: 'next_departure', page, pageSize: PAGE_SIZE } },
      }),
    ),
  )
  return trips && summarizeTripsByDestination(trips)
})

/** The trips that visit one destination, by next departure (spec M1-03 AC-8). */
export const getDestinationTrips = cache((slug: string) =>
  loadAllPages<TripListItem>('listPublicTrips', (page) =>
    apiRequest(() =>
      apiClient.GET('/api/v1/public/trips', {
        params: { query: { destinationSlug: slug, sort: 'next_departure', page, pageSize: PAGE_SIZE } },
      }),
    ),
  ),
)

/**
 * One destination for its page and metadata (one call per render). Null on 404; any other failure is thrown, so Next
 * keeps the last good page and shows the route's error page only when nothing is cached (spec M1-03 AC-10).
 */
export const getDestination = cache(async (slug: string): Promise<DestinationDetail | null> => {
  try {
    const result = await apiRequest(() =>
      apiClient.GET('/api/v1/public/destinations/{slug}', { params: { path: { slug } } }),
    )
    return result.data
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    logFailure('getPublicDestinationBySlug', error)
    throw error
  }
})

/** The trips list (spec M1-04 Decision Q1): every trip when the page filters, or the first page when the API does. */
export type TripListResult = { mode: 'page'; trips: TripListItem[] } | { mode: 'api'; firstPage: TripListPage }

const getTripsPage = (query: { page: number; pageSize: number; sort?: 'next_departure' }) =>
  apiRequest(() => apiClient.GET('/api/v1/public/trips', { params: { query } }))

/**
 * Under TRIPS_API_MODE_FROM trips every page is read in the API's (staff) order and the page filters and sorts them;
 * from there on only the first page by next departure is read, and the browser asks the API for each filter.
 */
export const getTrips = cache(async (): Promise<TripListResult | null> => {
  try {
    const first = await getTripsPage({ page: 1, pageSize: PAGE_SIZE })
    if (first.meta.total >= TRIPS_API_MODE_FROM) {
      const firstPage = await getTripsPage({ sort: 'next_departure', page: 1, pageSize: TRIPS_API_PAGE_SIZE })
      return { mode: 'api', firstPage }
    }
    const trips = [...first.data]
    for (let page = 2; trips.length < first.meta.total && page <= MAX_PAGES; page += 1) {
      const next = await getTripsPage({ page, pageSize: PAGE_SIZE })
      if (next.data.length === 0) break
      trips.push(...next.data)
    }
    return { mode: 'page', trips }
  } catch (error) {
    logFailure('listPublicTrips', error)
    return null
  }
})

/** One trip for its page and metadata (one call per render). Null on 404; other failures are thrown (AC-9). */
export const getTrip = cache(async (slug: string): Promise<TripDetail | null> => {
  try {
    const result = await apiRequest(() => apiClient.GET('/api/v1/public/trips/{slug}', { params: { path: { slug } } }))
    return result.data
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    logFailure('getPublicTripBySlug', error)
    throw error
  }
})

/** Every published hotel, in the API order (name ascending), for the hotels page filter (spec M1-05). */
export const getHotels = cache(() =>
  loadAllPages<HotelListItem>('listPublicHotels', (page) =>
    apiRequest(() => apiClient.GET('/api/v1/public/hotels', { params: { query: { page, pageSize: PAGE_SIZE } } })),
  ),
)

/** Every published vehicle, in the API order (name ascending), for the transport page filter (spec M1-05). */
export const getVehicles = cache(() =>
  loadAllPages<VehicleListItem>('listPublicVehicles', (page) =>
    apiRequest(() => apiClient.GET('/api/v1/public/vehicles', { params: { query: { page, pageSize: PAGE_SIZE } } })),
  ),
)

/** Every published trip, in the API order, for the quote form's "Trip" list (spec M1-06) and the sitemap (M1-07). */
export const getAllTrips = cache(() =>
  loadAllPages<TripListItem>('listPublicTrips', (page) =>
    apiRequest(() => apiClient.GET('/api/v1/public/trips', { params: { query: { page, pageSize: PAGE_SIZE } } })),
  ),
)

/**
 * The quote form's lists (spec M1-06 Data and transaction behavior): destinations, trips, hotels and vehicles in
 * parallel. Each is null when it fails, so one failure does not hide the others (AC-3, AC-5).
 */
export const getQuoteOptions = cache(async () => {
  const [destinations, trips, hotels, vehicles] = await Promise.all([
    getDestinations(),
    getAllTrips(),
    getHotels(),
    getVehicles(),
  ])
  return { destinations, trips, hotels, vehicles }
})

type PublicQuote = components['schemas']['PublicQuoteDto']

/** A shared quotation (spec M4-06), the 404 of a wrong or replaced link, or the API's 429. */
export type PublicQuoteResult = { kind: 'quote'; quote: PublicQuote } | { kind: 'not-found' } | { kind: 'too-many' }

/**
 * One shared quotation for its page and metadata (one call per render, never cached: spec M4-06 AC-8). 404 and 429
 * come back as results, because Next hides a thrown error's details in production; other failures are thrown (AC-7).
 */
export const getPublicQuote = cache(async (token: string): Promise<PublicQuoteResult> => {
  try {
    const quote = await apiRequest(() =>
      apiClient.GET('/api/v1/public/quotes/{token}', { params: { path: { token } } }),
    )
    return { kind: 'quote', quote }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { kind: 'not-found' }
    if (error instanceof ApiError && error.status === 429) return { kind: 'too-many' }
    logFailure('getPublicQuote', error)
    throw error
  }
})
