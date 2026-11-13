import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrl } from '@/test/handlers/api-url'
import {
  destinationDetailErrorHandler,
  destinationList,
  destinationsErrorHandler,
  listTrips,
  naranDetail,
  tripsNetworkErrorHandler,
} from '@/test/handlers/destinations'
import { page } from '@/test/handlers/public'
import { server } from '@/test/msw/server'

import { getDestination, getDestinations, getDestinationTrips, getTripSummaries } from './public'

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
