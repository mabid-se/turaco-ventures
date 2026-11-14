import { waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { useTripDepartures } from '@/hooks/use-trip-departures'
import { apiUrl } from '@/test/handlers/api-url'
import {
  hunzaListTrip,
  naranDepartures,
  naranListTrip,
  quoteTripErrorHandler,
  quoteTripHandler,
  swatListTrip,
} from '@/test/handlers/quote'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

describe('useTripDepartures (spec M1-06 AC-4)', () => {
  it('loads departures only for scheduled and both trips', async () => {
    const asked: string[] = []
    server.use(
      http.get(apiUrl('/api/v1/public/trips/:slug'), ({ params }) => {
        asked.push(String(params.slug))
        return HttpResponse.json({ statusCode: 404, message: 'Trip not found', errors: [] }, { status: 404 })
      }),
    )

    const { result: flexible } = renderHookWithQuery(() => useTripDepartures(hunzaListTrip))
    const { result: noTrip } = renderHookWithQuery(() => useTripDepartures(null))

    expect(flexible.current).toEqual({ status: 'none', departures: [] })
    expect(noTrip.current).toEqual({ status: 'none', departures: [] })
    expect(asked).toEqual([])
  })

  it('is loading, then returns the departures of the trip', async () => {
    server.use(quoteTripHandler)

    const { result, client } = renderHookWithQuery(() => useTripDepartures(naranListTrip))

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.departures).toEqual(naranDepartures)
    expect(client.getQueryData(['public-trip', naranListTrip.slug])).toBeDefined()
  })

  it('returns no departures for a both trip without listed dates', async () => {
    server.use(quoteTripHandler)

    const { result } = renderHookWithQuery(() => useTripDepartures(swatListTrip))

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', departures: [] }))
  })

  it('reports a failure, a 404 included', async () => {
    server.use(quoteTripErrorHandler)

    const { result } = renderHookWithQuery(() => useTripDepartures(naranListTrip))

    await waitFor(() => expect(result.current).toEqual({ status: 'failed', departures: [] }))
  })
})
