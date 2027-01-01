import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hotelDetailHandler, KARIM_HOTEL } from '@/test/handlers/admin-hotels'
import { NARAN_TRIP, tripDetailHandler, updateTripHandler } from '@/test/handlers/admin-trips'
import { fuelExpense, getExpenseHandler } from '@/test/handlers/expenses'
import { apiError } from '@/test/handlers/staff-invites'
import { RUN_ID } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'

import { tripDetailKey, useTrip, useUpdateTrip } from './use-admin-trips'
import { useExpense } from './use-expense'
import { hotelDetailKey, useHotel } from './use-hotels'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const replace = vi.fn()
beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => window.history.replaceState(null, '', '/'))

const goTo = (path: string) => window.history.replaceState(null, '', path)
const addressNow = () => `${window.location.pathname}${window.location.search}`
const pathOf = (request: Request) => new URL(request.url).pathname

const FUEL = fuelExpense()

describe('useItemByAddress', () => {
  it('keeps the data under the long id, so saves find it (AC-4, AC-5)', async () => {
    server.use(hotelDetailHandler().handler)

    const { client, result } = renderHookWithQuery(() => useHotel('karim-hotel-skardu'))

    await waitFor(() => expect(result.current.data?.name).toBe('Karim Hotel Skardu'))
    expect(client.getQueryData(hotelDetailKey(KARIM_HOTEL.id))).toEqual(KARIM_HOTEL)
  })

  it('shows an item the app already has at once, without looking the address up', async () => {
    const answer = hotelDetailHandler()
    server.use(answer.handler)
    const { client } = renderHookWithQuery(() => null)
    client.setQueryData(hotelDetailKey(KARIM_HOTEL.id), KARIM_HOTEL)

    const { result } = renderHookWithQuery(() => useHotel('KARIM-hotel-skardu'), client)

    expect(result.current.data?.name).toBe('Karim Hotel Skardu')
    expect(answer.requests).toHaveLength(0)
  })

  it('says when nothing has this address, and can ask again', async () => {
    let known = false
    server.use(
      hotelDetailHandler(() => (known ? HttpResponse.json(KARIM_HOTEL) : apiError(404, 'Hotel not found'))).handler,
    )
    goTo('/admin/hotels/no-such-hotel')

    const { result } = renderHookWithQuery(() => useHotel('no-such-hotel'))

    await waitFor(() => expect(result.current.error).toMatchObject({ status: 404 }))
    expect([result.current.isError, result.current.isLoadingError]).toEqual([true, true])
    expect(addressNow()).toBe('/admin/hotels/no-such-hotel')
    known = true
    act(() => void result.current.refetch())
    await waitFor(() => expect(result.current.data?.name).toBe('Karim Hotel Skardu'))
  })

  it('stays open after its web address changes, shows the new one and never asks for the old one again (AC-6)', async () => {
    let trip = NARAN_TRIP
    const answer = tripDetailHandler(() => HttpResponse.json(trip))
    const update = updateTripHandler(async (request) => {
      trip = { ...trip, ...((await request.json()) as object) }
      return HttpResponse.json(trip)
    })
    server.use(answer.handler, update.handler)
    goTo(`/admin/trips/${NARAN_TRIP.slug}`)
    const { client, result } = renderHookWithQuery(() => ({
      trip: useTrip(NARAN_TRIP.slug),
      update: useUpdateTrip(NARAN_TRIP.id),
    }))
    await waitFor(() => expect(result.current.trip.data).toBeDefined())

    act(() => result.current.update.mutate({ slug: 'naran-summer' }))

    await waitFor(() => expect(addressNow()).toBe('/admin/trips/naran-summer'))
    expect(client.getQueryData(tripDetailKey(NARAN_TRIP.id))).toMatchObject({ slug: 'naran-summer' })
    expect(result.current.trip.isError).toBe(false)
    expect(answer.requests.slice(1).map(pathOf)).not.toContain(`/api/v1/admin/trips/${NARAN_TRIP.slug}`)
  })

  it('changes only the place of the item in the address, never an equal word before it', async () => {
    const renamed = { ...KARIM_HOTEL, slug: 'lake-view' }
    server.use(hotelDetailHandler(() => HttpResponse.json(renamed)).handler)
    goTo('/admin/hotels/hotels?q=hotels#rooms')

    renderHookWithQuery(() => useHotel('hotels'))

    await waitFor(() => expect(window.location.pathname).toBe('/admin/hotels/lake-view'))
    expect(window.location.search + window.location.hash).toBe('?q=hotels#rooms')
  })
})

describe("useExpense, another run's address (spec M9-02 AC-7)", () => {
  it.each([RUN_ID, 'TR-2026-0004', 'tr-2026-0004'])('shows the expense under its own run %s', async (run) => {
    server.use(getExpenseHandler().handler)
    goTo(`/admin/trip-runs/${run}/expenses/${FUEL.number}`)

    const { result } = renderHookWithQuery(() => useExpense(run, FUEL.number))

    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(addressNow()).toBe('/admin/trip-runs/TR-2026-0004/expenses/EX-2026-0009')
  })

  it.each(['00000000-0000-4000-8000-000000000000', 'TR-2026-0099'])(
    'does not find it under %s, and leaves that address alone',
    async (run) => {
      server.use(getExpenseHandler().handler)
      goTo(`/admin/trip-runs/${run}/expenses/${FUEL.number}`)

      const { result } = renderHookWithQuery(() => useExpense(run, FUEL.number))

      await waitFor(() => expect(result.current.status).toBe('not-found'))
      expect(addressNow()).toBe(`/admin/trip-runs/${run}/expenses/${FUEL.number}`)
    },
  )
})
