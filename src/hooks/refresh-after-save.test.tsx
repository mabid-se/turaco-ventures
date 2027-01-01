import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { parseContentList } from '@/lib/content-list'
import { DESTINATION_CHIPS } from '@/lib/destinations'
import { HOTEL_CHIPS } from '@/lib/hotels'
import { QUOTATION_CHIPS } from '@/lib/quotation-builder'
import { TRIP_CHIPS } from '@/lib/trips-admin'
import { VEHICLE_CHIPS } from '@/lib/vehicles'
import { pageUrl } from '@/test/handlers/me'
import { payment } from '@/test/handlers/payments'
import { publicSiteHandler } from '@/test/handlers/public-site'
import { server } from '@/test/msw/server'
import { createQueryClient } from '@/trpc/query-client'

import { useModerateReview } from './use-admin-reviews'
import * as trips from './use-admin-trips'
import * as destinations from './use-destinations'
import { useExpense, useUpdateExpense } from './use-expense'
import { useArchiveExpense, useCreateExpense } from './use-expenses'
import * as hotels from './use-hotels'
import { useArchiveLead, useLeadDetail } from './use-lead-detail'
import { useEditPaymentForm, useRecordPaymentForm } from './use-payment-form'
import { useArchivePayment } from './use-payments'
import { useNewPhotos, usePhotoEditor } from './use-photo-editor'
import { useQuotationPickers } from './use-quotation-pickers'
import * as quotations from './use-quotations'
import { useTripRunsReport } from './use-reports'
import { useUpdateStaff } from './use-staff-actions'
import * as tripContent from './use-trip-content'
import { useTripDepartures } from './use-trip-departures'
import { useTripRunStaffOptions } from './use-trip-run-staff'
import * as tripRuns from './use-trip-runs'
import * as vehicles from './use-vehicles'
import { useLinkChange, useLinkOptions } from './use-vendor-links'
import * as vendors from './use-vendors'

// Spec M9-05: staff look at a screen, save something elsewhere, and come back within seconds. The real query client is
// used, so an answer stays fresh for 30 seconds (or 5 minutes) unless the save marks it as old.

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

/** What every admin `GET` answers: one row that names itself "before", and "after" once anything was saved. */
let words: 'before' | 'after'
let website: ReturnType<typeof publicSiteHandler>

const row = () => ({
  id: 'row-1',
  leadNumber: 'TV 1.1',
  slug: 'row',
  name: words,
  title: words,
  number: words,
  code: 'TVN-001',
  type: 'hiace',
  isPublished: true,
  coverImageUrl: words,
  destination: { id: 'd-1', name: words },
  vendor: { id: 'v-1', name: words },
  lead: { id: 'lead-1', name: words },
  images: [],
  departures: [],
})
const answer = () => HttpResponse.json({ ...row(), data: [row()], meta: { page: 1, pageSize: 50, total: 1 } })
const save = () => {
  words = 'after'
  return answer()
}
const ADMIN = pageUrl('/api/v1/admin/*')

beforeEach(() => {
  words = 'before'
  website = publicSiteHandler()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  server.use(
    website.handler,
    http.get(ADMIN, answer),
    http.post(ADMIN, save),
    http.put(ADMIN, save),
    http.patch(ADMIN, save),
    http.delete(ADMIN, save),
  )
})

type Screens = () => Record<string, unknown>
type Save = { mutateAsync: (input: never) => Promise<unknown> }

function openAdmin() {
  const client = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return { client, render: <Result,>(hook: () => Result) => renderHook(hook, { wrapper }) }
}
type Admin = ReturnType<typeof openAdmin>

/** The word each screen shows now: "before", "after", or "nothing" while it loads. */
const shown = (screens: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(screens).map(([name, data]) => {
      const text = JSON.stringify(data) ?? ''
      return [name, ['before', 'after'].find((word) => text.includes(`"${word}"`)) ?? 'nothing']
    }),
  )
/** For `toSatisfy`: a failure prints each screen with its word. */
const allFresh = (screens: Record<string, string>) => Object.values(screens).every((word) => word === 'after')
const onlyWords = (screens: Record<string, unknown>) => [...new Set(Object.values(shown(screens)))]

/**
 * Opens the screens, leaves them, runs the save, then opens them again at once. Answers every screen's word once all
 * are fresh, or as they still are after a second.
 */
async function reopenedAfter(useScreens: Screens, change: (admin: Admin) => Promise<unknown>) {
  const admin = openAdmin()
  const { result: before, unmount } = admin.render(useScreens)
  await waitFor(() => expect(onlyWords(before.current)).toEqual(['before']))
  unmount()

  await change(admin)
  expect(words).toBe('after')
  // A closed page's address lookup leaves the cache on a timer of 0 ms: let it go first, whatever the computer's speed.
  await new Promise((resolve) => setTimeout(resolve, 0))

  const { result } = admin.render(useScreens)
  await waitFor(() => expect(onlyWords(result.current)).toEqual(['after'])).catch(() => undefined)
  return shown(result.current)
}
/** A save hook called once with its input. */
const saveWith =
  (useSave: () => Save, input?: unknown) =>
  async ({ render }: Admin) => {
    const { result, unmount } = render(useSave)
    await act(async () => void (await result.current.mutateAsync(input as never)))
    unmount()
  }

const asSave = (hook: () => unknown) => hook as () => Save
type Case = [name: string, useSave: () => Save, input?: unknown]
const NO_FILTERS = new URLSearchParams()

describe('quotations (AC-1)', () => {
  it.each<Case>([
    ['Create quotation', asSave(() => quotations.useCreateQuotation()), {}],
    ['Save draft', asSave(() => quotations.useUpdateQuotation('row-1')), {}],
  ])('%s refreshes the quotations list', async (_name, useSave, input) => {
    expect(
      await reopenedAfter(
        () => ({ list: quotations.useQuotationList(parseContentList(NO_FILTERS, QUOTATION_CHIPS)).list.data }),
        saveWith(useSave, input),
      ),
    ).toSatisfy(allFresh)
  })
})

describe('destinations (AC-2)', () => {
  it.each<Case>([
    ['adding', asSave(() => destinations.useCreateDestination()), {}],
    ['changing', asSave(() => destinations.useUpdateDestination('d-1')), {}],
    ['archiving', asSave(() => destinations.useArchiveDestination('d-1'))],
  ])('%s one refreshes the pickers and its name on trips and hotels', async (_name, useSave, input) => {
    expect(
      await reopenedAfter(
        () => ({
          tripForm: trips.useTripDestinations().data,
          hotelForm: hotels.useHotelDestinations().data,
          trip: trips.useTrip('t-1').data,
          hotel: hotels.useHotel('h-1').data,
        }),
        saveWith(useSave, input),
      ),
    ).toSatisfy(allFresh)
  })
})

describe('trips (AC-3)', () => {
  it.each<Case>([
    ['adding', asSave(() => trips.useCreateTrip()), {}],
    ['changing', asSave(() => trips.useUpdateTrip('t-1')), {}],
    ['archiving', asSave(() => trips.useArchiveTrip('t-1'))],
  ])('%s one refreshes the trip pickers and the Leads filter', async (_name, useSave, input) => {
    expect(
      await reopenedAfter(
        () => ({
          quotation: useQuotationPickers().trips,
          tripRun: tripRuns.useTripRunSources({ quotationId: '', tripId: '' }).trips,
          leadsFilter: trips.useTripOptions().trips,
        }),
        saveWith(useSave, input),
      ),
    ).toSatisfy(allFresh)
  })

  it('a saved departure refreshes the dates in the lead form', async () => {
    server.use(
      http.get('*/api/v1/public/trips/:slug', () => HttpResponse.json({ data: { departures: [{ id: words }] } })),
    )
    expect(
      await reopenedAfter(
        () => ({ dates: useTripDepartures({ slug: 'naran', type: 'scheduled' }).departures }),
        saveWith(
          asSave(() => tripContent.useSaveDeparture('t-1')),
          { body: {} },
        ),
      ),
    ).toSatisfy(allFresh)
  })
})

describe('hotels, vehicles and rates (AC-4)', () => {
  it.each<Case>([
    ['a hotel', asSave(() => hotels.useUpdateHotel('h-1')), {}],
    ['a room type', asSave(() => hotels.useSaveRoomType('h-1')), { body: {} }],
    ['a hotel rate', asSave(() => hotels.useSaveRate('h-1')), { roomTypeId: 'r-1', body: {} }],
    ['an archived rate', asSave(() => hotels.useArchiveRoomItem('h-1')), { kind: 'rate', id: 'r-1' }],
  ])('%s refreshes the vendor page and the pickers', async (_name, useSave, input) => {
    expect(
      await reopenedAfter(
        () => ({
          vendor: vendors.useVendor('v-1').data,
          quotation: useQuotationPickers().hotels,
          link: useLinkOptions('hotel').data,
        }),
        saveWith(useSave, input),
      ),
    ).toSatisfy(allFresh)
  })

  it.each<Case>([
    ['a vehicle', asSave(() => vehicles.useUpdateVehicle('c-1')), {}],
    ['a day rate', asSave(() => vehicles.useSaveVehicleRate('c-1')), { body: {} }],
    ['an archived day rate', asSave(() => vehicles.useArchiveVehicleRate('c-1')), 'r-1'],
  ])('%s refreshes the vendor page and the pickers', async (_name, useSave, input) => {
    expect(
      await reopenedAfter(
        () => ({
          vendor: vendors.useVendor('v-1').data,
          quotation: useQuotationPickers().vehicles,
          link: useLinkOptions('vehicle').data,
        }),
        saveWith(useSave, input),
      ),
    ).toSatisfy(allFresh)
  })
})

const LISTS = {
  destination: () => destinations.useDestinationList(parseContentList(NO_FILTERS, DESTINATION_CHIPS)).list.data,
  trip: () => trips.useTripList(parseContentList(NO_FILTERS, TRIP_CHIPS)).list.data,
  hotel: () => hotels.useHotelList(parseContentList(NO_FILTERS, HOTEL_CHIPS)).list.data,
  vehicle: () => vehicles.useVehicleList(parseContentList(NO_FILTERS, VEHICLE_CHIPS)).list.data,
}

describe('photos (AC-5)', () => {
  it.each(['destination', 'trip', 'hotel', 'vehicle'] as const)(
    'Edit photos refreshes the cover in the %s list',
    async (kind) => {
      const useList = LISTS[kind]
      expect(
        await reopenedAfter(
          () => ({ list: useList() }),
          saveWith(asSave(() => usePhotoEditor(kind, 'row-1', []).save)),
        ),
      ).toSatisfy(allFresh)
    },
  )

  it.each(['destination', 'trip', 'hotel', 'vehicle'] as const)(
    'photos of an Add page refresh the cover in the %s list',
    async (kind) => {
      const useList = LISTS[kind]
      expect(
        await reopenedAfter(
          () => ({ list: useList() }),
          async ({ render }) => {
            const { result, unmount } = render(() => useNewPhotos(kind, (id) => ['admin', `${kind}s`, 'detail', id]))
            act(() => result.current.append('https://photos.example/new.jpg'))
            await act(async () => void (await result.current.saveTo('row-1')))
            unmount()
          },
        ),
      ).toSatisfy(allFresh)
    },
  )
})

describe('vendors (AC-6)', () => {
  it.each<Case>([
    ['adding', asSave(() => vendors.useCreateVendor()), {}],
    ['renaming', asSave(() => vendors.useUpdateVendor('v-1')), {}],
    ['archiving', asSave(() => vendors.useArchiveVendor('v-1'))],
  ])('%s one refreshes the pickers and the hotel and vehicle pages', async (_name, useSave, input) => {
    expect(
      await reopenedAfter(
        () => ({
          hotelForm: hotels.useHotelVendors().data,
          vehicleForm: vehicles.useVehicleVendors().data,
          hotel: hotels.useHotel('h-1').data,
          vehicle: vehicles.useVehicle('c-1').data,
        }),
        saveWith(useSave, input),
      ),
    ).toSatisfy(allFresh)
  })

  it.each([
    ['linking', 'v-1'],
    ['unlinking', null],
  ])('%s refreshes the hotel or vehicle page and its list', async (_name, vendorId) => {
    const useHotelList = LISTS.hotel
    const useVehicleList = LISTS.vehicle
    expect(
      await reopenedAfter(
        () => ({ page: hotels.useHotel('h-1').data, list: useHotelList() }),
        saveWith(
          asSave(() => useLinkChange('hotel')),
          { id: 'h-1', vendorId },
        ),
      ),
    ).toSatisfy(allFresh)
    words = 'before'
    expect(
      await reopenedAfter(
        () => ({ page: vehicles.useVehicle('c-1').data, list: useVehicleList() }),
        saveWith(
          asSave(() => useLinkChange('vehicle')),
          { id: 'c-1', vendorId },
        ),
      ),
    ).toSatisfy(allFresh)
  })
})

describe('Reports (AC-7)', () => {
  const useReport: Screens = () => ({ report: useTripRunsReport({ from: '2026-12-01', to: '2026-12-31' }) })

  it.each<Case>([
    ['a new expense', asSave(() => useCreateExpense('run-1')), {}],
    ['a changed expense', asSave(() => useUpdateExpense('run-1', 'e-1')), {}],
    ['an archived expense', asSave(() => useArchiveExpense('run-1')), 'e-1'],
    ['an archived payment', asSave(() => useArchivePayment('run-1')), 'p-1'],
    ['a new trip run', asSave(() => tripRuns.useCreateTripRun()), {}],
    ['a changed trip run', asSave(() => tripRuns.useUpdateTripRun('run-1')), {}],
    ['an archived trip run', asSave(() => tripRuns.useArchiveTripRun('run-1'))],
  ])('%s refreshes them', async (_name, useSave, input) => {
    expect(await reopenedAfter(useReport, saveWith(useSave, input))).toSatisfy(allFresh)
  })

  it.each([
    ['a new payment', () => useRecordPaymentForm('run-1', () => {})],
    ['a changed payment', () => useEditPaymentForm('run-1', payment(), () => {})],
  ])('%s refreshes them', async (_name, usePaymentForm) => {
    expect(
      await reopenedAfter(useReport, async ({ render }) => {
        const { result, unmount } = render(usePaymentForm)
        act(() => {
          result.current.form.setValue('amount', '25000')
          result.current.form.setValue('method', 'cash')
        })
        await act(async () => void (await result.current.submit()))
        await waitFor(() => expect(words).toBe('after'))
        await waitFor(() => expect(result.current.isPending).toBe(false))
        unmount()
      }),
    ).toSatisfy(allFresh)
  })
})

describe('staff (AC-8)', () => {
  it.each([
    ['a new role', { role: 'operations' }],
    ['deactivating', { isActive: false }],
    ['reactivating', { isActive: true }],
  ])('%s refreshes "Change staff" on a trip run', async (_name, change) => {
    expect(
      await reopenedAfter(
        () => ({ people: useTripRunStaffOptions().data }),
        saveWith(
          asSave(() => useUpdateStaff('s-1')),
          change,
        ),
      ),
    ).toSatisfy(allFresh)
  })
})

describe('the public website (AC-9)', () => {
  it.each<Case>([
    ['a destination', asSave(() => destinations.useUpdateDestination('d-1')), {}],
    ['attractions', asSave(() => destinations.useSaveAttractions('d-1')), { attractions: [] }],
    ['a trip', asSave(() => trips.useArchiveTrip('t-1'))],
    ['an itinerary', asSave(() => tripContent.useSaveItinerary('t-1')), {}],
    ['inclusions', asSave(() => tripContent.useSaveInclusions('t-1')), {}],
    ['a departure', asSave(() => tripContent.useSaveDeparture('t-1')), { body: {} }],
    ['a hotel', asSave(() => hotels.useCreateHotel()), {}],
    ['a hotel rate', asSave(() => hotels.useSaveRate('h-1')), { roomTypeId: 'r-1', body: {} }],
    ['a vehicle', asSave(() => vehicles.useCreateVehicle()), {}],
    ['a day rate', asSave(() => vehicles.useSaveVehicleRate('c-1')), { body: {} }],
    ['photos', asSave(() => usePhotoEditor('hotel', 'h-1', []).save)],
    ['a review', asSave(() => useModerateReview('r-1')), { status: 'published' }],
  ])('is refreshed once after saving %s', async (_name, useSave, input) => {
    await saveWith(useSave, input)(openAdmin())

    await waitFor(() => expect(website.requests).toHaveLength(1))
  })

  it('is left alone by a save that visitors never see', async () => {
    await saveWith(
      asSave(() => vendors.useUpdateVendor('v-1')),
      {},
    )(openAdmin())
    await saveWith(
      asSave(() => destinations.useUpdateDestination('d-1')),
      {},
    )(openAdmin())

    // The second save's request arrives, so the first one's would have too.
    await waitFor(() => expect(website.requests).toHaveLength(1))
  })

  it('does not undo or fail a save when it cannot be refreshed', async () => {
    const failing = publicSiteHandler(() => HttpResponse.error())
    server.use(failing.handler)

    const { result } = openAdmin().render(() => destinations.useUpdateDestination('d-1'))
    await act(async () => void (await result.current.mutateAsync({})))

    await waitFor(() => expect(failing.requests).toHaveLength(1))
    expect(result.current.isSuccess).toBe(true)
  })
})

describe('an archived item (AC-10)', () => {
  it.each([
    ['lead', () => useLeadDetail('x-1').status, asSave(() => useArchiveLead('x-1')), undefined],
    ['trip run', () => tripRuns.useTripRun('x-1').status, asSave(() => tripRuns.useArchiveTripRun('x-1')), undefined],
    ['expense', () => useExpense('run-1', 'x-1').status, asSave(() => useArchiveExpense('run-1')), 'x-1'],
  ])('its open %s page is not asked again, so it never flashes "not found"', async (_name, usePage, useSave, input) => {
    let asked = 0
    server.use(
      http.get(pageUrl('/api/v1/admin/:area/x-1'), () => {
        asked += 1
        if (words === 'after') return HttpResponse.json({ statusCode: 404, message: 'No', errors: [] }, { status: 404 })
        return HttpResponse.json({ ...row(), id: 'x-1', tripRun: { id: 'run-1', number: 'TR-1' } })
      }),
    )
    const admin = openAdmin()
    const { result } = admin.render(usePage)
    await waitFor(() => expect(result.current).toBe('ready'))

    await saveWith(useSave, input)(admin)
    await waitFor(() => expect(admin.client.isFetching()).toBe(0))

    expect(words).toBe('after')
    expect(result.current).toBe('ready')
    expect(asked).toBe(1)
  })
})
