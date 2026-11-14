import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrl } from '@/test/handlers/api-url'
import {
  destinationDetailErrorHandler,
  destinationList,
  destinationListHandler,
  destinationsErrorHandler,
  listTrips,
  naranDetail,
  tripsNetworkErrorHandler,
} from '@/test/handlers/destinations'
import {
  hotels,
  hotelsFailureHandler,
  hotelsHandler,
  vehicles,
  vehiclesFailureHandler,
  vehiclesHandler,
} from '@/test/handlers/listings'
import { page } from '@/test/handlers/public'
import {
  naranTrip,
  pagedTripsHandler,
  tripDetailErrorHandler,
  tripListErrorHandler,
  tripRequests,
} from '@/test/handlers/trips'
import { server } from '@/test/msw/server'

import {
  getDestination,
  getDestinations,
  getDestinationTrips,
  getHotels,
  getQuoteOptions,
  getTrip,
  getTrips,
  getTripSummaries,
  getVehicles,
} from './public'

// The loaders log one line per failure (operation and status); keep test output clean and check the line.
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('getDestinations (spec M1-03 Data and transaction behavior)', () => {
  it('loads every page of the list, 50 at a time', async () => {
    const queries: string[] = []
    const all = Array.from({ length: 60 }, (_, index) => ({ ...destinationList[0]!, slug: `place-${index}` }))
    server.use(
      http.get(apiUrl('/api/v1/public/destinations'), ({ request }) => {
        const url = new URL(request.url)
        queries.push(url.search)
        const pageNumber = Number(url.searchParams.get('page'))
        const data = all.slice((pageNumber - 1) * 50, pageNumber * 50)
        return HttpResponse.json({ data, meta: { page: pageNumber, pageSize: 50, total: all.length } })
      }),
    )

    const destinations = await getDestinations()

    expect(destinations?.map((item) => item.slug)).toEqual(all.map((item) => item.slug))
    expect(queries).toEqual(['?page=1&pageSize=50', '?page=2&pageSize=50'])
  })

  it('returns null and logs the operation when the API fails', async () => {
    server.use(destinationsErrorHandler)

    expect(await getDestinations()).toBeNull()
    expect(console.error).toHaveBeenCalledWith('[api] listPublicDestinations failed (status 503)')
  })
})

describe('getTripSummaries (spec M1-03 Decision 4)', () => {
  it('reads the trips by next departure and summarizes them per first destination', async () => {
    let query = ''
    server.use(
      http.get(apiUrl('/api/v1/public/trips'), ({ request }) => {
        query = new URL(request.url).search
        return HttpResponse.json(page([...listTrips]))
      }),
    )

    const summaries = await getTripSummaries()

    expect(query).toBe('?sort=next_departure&page=1&pageSize=50')
    expect(summaries).toEqual({
      'naran-kaghan-valley': { scheduleLabel: 'Every Thursday', lowestPrice: 16500, nextDeparture: '2026-10-29' },
      'swat-valley': { scheduleLabel: 'Every Thursday', lowestPrice: 16500, nextDeparture: '2026-11-05' },
    })
  })

  it('returns null when the trips cannot be loaded', async () => {
    server.use(tripsNetworkErrorHandler)

    expect(await getTripSummaries()).toBeNull()
  })
})

describe('getDestinationTrips (spec M1-03 AC-8)', () => {
  it('asks for the trips of one destination by next departure', async () => {
    let query = ''
    server.use(
      http.get(apiUrl('/api/v1/public/trips'), ({ request }) => {
        query = new URL(request.url).search
        return HttpResponse.json(page([...listTrips]))
      }),
    )

    const trips = await getDestinationTrips('naran-kaghan-valley')

    expect(query).toBe('?destinationSlug=naran-kaghan-valley&sort=next_departure&page=1&pageSize=50')
    expect(trips).toHaveLength(2)
  })

  it('returns null when the call fails', async () => {
    server.use(tripsNetworkErrorHandler)

    expect(await getDestinationTrips('naran-kaghan-valley')).toBeNull()
  })
})

describe('getDestination (spec M1-03 AC-10)', () => {
  it('returns the destination', async () => {
    expect(await getDestination('naran-kaghan-valley')).toEqual(naranDetail)
  })

  it('returns null on 404', async () => {
    expect(await getDestination('atlantis')).toBeNull()
    expect(console.error).not.toHaveBeenCalled()
  })

  it('throws on other failures, so a cached page stays in place', async () => {
    server.use(destinationDetailErrorHandler)

    await expect(getDestination('naran-kaghan-valley')).rejects.toMatchObject({ status: 503 })
    expect(console.error).toHaveBeenCalledWith('[api] getPublicDestinationBySlug failed (status 503)')
  })
})

describe('getTrips (spec M1-04 Decision Q1)', () => {
  beforeEach(() => {
    tripRequests.length = 0
  })

  it('loads every page in the API order when there are fewer than 100 trips', async () => {
    server.use(pagedTripsHandler(99))

    const result = await getTrips()

    expect(result?.mode).toBe('page')
    expect(result?.mode === 'page' && result.trips).toHaveLength(99)
    expect(tripRequests.map((query) => query.toString())).toEqual(['page=1&pageSize=50', 'page=2&pageSize=50'])
  })

  it('reads only the first page of 20 by next departure from 100 trips, for the API to filter', async () => {
    server.use(pagedTripsHandler(100))

    const result = await getTrips()

    expect(result?.mode).toBe('api')
    expect(result?.mode === 'api' && result.firstPage.data).toHaveLength(20)
    expect(result?.mode === 'api' && result.firstPage.meta.total).toBe(100)
    expect(tripRequests.map((query) => query.toString())).toEqual([
      'page=1&pageSize=50',
      'sort=next_departure&page=1&pageSize=20',
    ])
  })

  it('returns null and logs once when the list cannot be loaded', async () => {
    server.use(tripListErrorHandler)

    expect(await getTrips()).toBeNull()
    expect(console.error).toHaveBeenCalledWith('[api] listPublicTrips failed (status 503)')
  })
})

describe('getTrip (spec M1-04 AC-9)', () => {
  it('returns the trip by its slug', async () => {
    expect((await getTrip(naranTrip.slug))?.title).toBe('Naran, Kaghan & Babusar Top')
  })

  it('returns null on 404', async () => {
    expect(await getTrip('atlantis')).toBeNull()
  })

  it('throws other failures and logs once', async () => {
    server.use(tripDetailErrorHandler)

    await expect(getTrip(naranTrip.slug)).rejects.toMatchObject({ status: 503 })
    expect(console.error).toHaveBeenCalledWith('[api] getPublicTripBySlug failed (status 503)')
  })
})

describe('getHotels and getVehicles (spec M1-05 Data and transaction behavior)', () => {
  it('load every hotel, 50 a page, in the API order', async () => {
    const many = Array.from({ length: 55 }, (_, index) => ({ ...hotels[0]!, id: `hotel-${index}` }))
    const queries: string[] = []
    server.use(
      http.get(apiUrl('/api/v1/public/hotels'), ({ request }) => {
        const url = new URL(request.url)
        queries.push(url.search)
        const pageNumber = Number(url.searchParams.get('page'))
        const data = many.slice((pageNumber - 1) * 50, pageNumber * 50)
        return HttpResponse.json({ data, meta: { page: pageNumber, pageSize: 50, total: many.length } })
      }),
    )

    expect((await getHotels())?.map((hotel) => hotel.id)).toEqual(many.map((hotel) => hotel.id))
    expect(queries).toEqual(['?page=1&pageSize=50', '?page=2&pageSize=50'])
  })

  it('load every vehicle in the API order', async () => {
    server.use(hotelsHandler(), vehiclesHandler())

    expect((await getVehicles())?.map((vehicle) => vehicle.name)).toEqual(vehicles.map((vehicle) => vehicle.name))
  })

  it('return null and log the operation when the API fails', async () => {
    server.use(hotelsFailureHandler, vehiclesFailureHandler)

    expect(await getHotels()).toBeNull()
    expect(await getVehicles()).toBeNull()
    expect(console.error).toHaveBeenCalledWith('[api] listPublicHotels failed (status 500)')
    expect(console.error).toHaveBeenCalledWith('[api] listPublicVehicles failed (status 500)')
  })
})

describe('getQuoteOptions (spec M1-06 Data and transaction behavior)', () => {
  beforeEach(() => {
    tripRequests.length = 0
  })

  it('loads every destination, trip, hotel and vehicle, 50 a page', async () => {
    server.use(destinationListHandler, pagedTripsHandler(60), hotelsHandler(), vehiclesHandler())

    const options = await getQuoteOptions()

    expect(options.destinations?.map((destination) => destination.slug)).toEqual(
      destinationList.map((destination) => destination.slug),
    )
    expect(options.trips).toHaveLength(60)
    expect(tripRequests.map((query) => query.toString())).toEqual(['page=1&pageSize=50', 'page=2&pageSize=50'])
    expect(options.hotels).toHaveLength(hotels.length)
    expect(options.vehicles).toHaveLength(vehicles.length)
  })

  it('returns null for a list that failed, and the others still load', async () => {
    server.use(destinationListHandler, pagedTripsHandler(5), hotelsHandler(), vehiclesFailureHandler)

    const options = await getQuoteOptions()

    expect(options.vehicles).toBeNull()
    expect(options.hotels).toHaveLength(hotels.length)
    expect(options.trips).toHaveLength(5)
    expect(console.error).toHaveBeenCalledWith('[api] listPublicVehicles failed (status 500)')
  })
})
