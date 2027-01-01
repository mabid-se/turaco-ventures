import { waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { useApiStatus } from './use-api-status'
import { useTripChoices } from './use-my-reviews'
import { useTripDepartures } from './use-trip-departures'
import { useTripPages } from './use-trip-pages'
import { useTripReviews } from './use-trip-reviews'

const page = { data: [], meta: { page: 1, pageSize: 50, total: 0 } }

/** Every address the browser asks, whatever its host; each gets an empty page. */
function recordCalls() {
  const addresses: string[] = []
  server.use(
    http.get('*/api/v1/*', ({ request }) => {
      const { origin, pathname } = new URL(request.url)
      addresses.push(`${origin}${pathname}`)
      return HttpResponse.json(page)
    }),
  )
  return addresses
}

describe("public data asked from the browser goes through the website's own address (spec M9-09 AC-9)", () => {
  it.each([
    ['the API status', () => void useApiStatus(), '/api/v1/health'],
    [
      "a trip's departures",
      () => void useTripDepartures({ slug: 'naran', type: 'scheduled' }),
      '/api/v1/public/trips/naran',
    ],
    ['the review form trips', () => void useTripChoices(true), '/api/v1/public/trips'],
    [
      'the filtered trips list',
      () => void useTripPages({ category: 'family', type: null, sort: 'departure' } as never, page as never),
      '/api/v1/public/trips',
    ],
  ])('%s', async (_name, hook, path) => {
    const addresses = recordCalls()

    renderHookWithQuery(hook)

    await waitFor(() => expect(addresses).toEqual([`${window.location.origin}${path}`]))
  })

  it("a trip's reviews", async () => {
    const addresses = recordCalls()

    const { result } = renderHookWithQuery(() => useTripReviews('naran', null))
    void result.current.retry()

    await waitFor(() => expect(addresses).toEqual([`${window.location.origin}/api/v1/public/reviews`]))
  })
})
