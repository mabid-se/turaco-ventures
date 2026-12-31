import { waitFor } from '@testing-library/react'
import type { RequestHandler } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hunzaRequest, myBookingRequestHandler } from '@/test/handlers/account'
import { destinationDetailHandler, NARAN } from '@/test/handlers/admin-destinations'
import { hotelDetailHandler, KARIM_HOTEL } from '@/test/handlers/admin-hotels'
import { NARAN_TRIP, tripDetailHandler } from '@/test/handlers/admin-trips'
import { PRADO, vehicleDetailHandler } from '@/test/handlers/admin-vehicles'
import { adminBooking, bookingRequestHandler } from '@/test/handlers/booking-requests'
import { fuelExpense, getExpenseHandler } from '@/test/handlers/expenses'
import { LEAD_ID, leadHandler } from '@/test/handlers/lead-detail'
import { QUOTATION_ID, quotationHandler } from '@/test/handlers/quotations'
import { tripCostsHandler } from '@/test/handlers/trip-costs'
import { RUN_ID, tripRunHandler } from '@/test/handlers/trip-runs'
import { KARIM, vendorDetailHandler } from '@/test/handlers/vendors'
import { server } from '@/test/msw/server'
import { renderHookWithQuery } from '@/test/render'
import { createQueryClient } from '@/trpc/query-client'

import { useAdminBookingRequest } from './use-admin-booking-requests'
import { useTrip } from './use-admin-trips'
import { useMyBooking } from './use-booking-requests'
import { useDestination } from './use-destinations'
import { useExpense } from './use-expense'
import { useHotel } from './use-hotels'
import { useLeadDetail } from './use-lead-detail'
import { useQuotation, useQuotationLead } from './use-quotations'
import { useTripCosts } from './use-trip-costs'
import { useTripRun } from './use-trip-runs'
import { useVehicle } from './use-vehicles'
import { useVendor } from './use-vendors'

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

type Api = { handler: RequestHandler; requests: Request[] }
type Page = {
  page: string
  use: (address: string) => unknown
  api: () => Api
  asks: string
  at: (address: string) => string
  long: string
  readable: string
}

const FUEL = fuelExpense()
const PAGES: Page[] = [
  {
    page: 'destination',
    use: useDestination,
    api: destinationDetailHandler,
    asks: '/api/v1/admin/destinations/',
    at: (address) => `/admin/destinations/${address}`,
    long: NARAN.id,
    readable: 'naran-kaghan',
  },
  {
    page: 'trip',
    use: useTrip,
    api: tripDetailHandler,
    asks: '/api/v1/admin/trips/',
    at: (address) => `/admin/trips/${address}`,
    long: NARAN_TRIP.id,
    readable: NARAN_TRIP.slug,
  },
  {
    page: 'trip costs',
    use: useTripCosts,
    api: tripCostsHandler,
    asks: '/api/v1/admin/trips/',
    at: (address) => `/admin/trips/${address}/costs?version=new`,
    long: NARAN_TRIP.id,
    readable: NARAN_TRIP.slug,
  },
  {
    page: 'hotel',
    use: useHotel,
    api: hotelDetailHandler,
    asks: '/api/v1/admin/hotels/',
    at: (address) => `/admin/hotels/${address}`,
    long: KARIM_HOTEL.id,
    readable: 'karim-hotel-skardu',
  },
  {
    page: 'vehicle',
    use: useVehicle,
    api: vehicleDetailHandler,
    asks: '/api/v1/admin/vehicles/',
    at: (address) => `/admin/transport/${address}`,
    long: PRADO.id,
    readable: 'toyota-prado',
  },
  {
    page: 'vendor',
    use: useVendor,
    api: vendorDetailHandler,
    asks: '/api/v1/admin/vendors/',
    at: (address) => `/admin/vendors/${address}`,
    long: KARIM.id,
    readable: 'TVN-001',
  },
  {
    page: 'lead edit',
    use: useLeadDetail,
    api: leadHandler,
    asks: '/api/v1/admin/leads/',
    at: (address) => `/admin/leads/${address}/edit`,
    long: LEAD_ID,
    readable: 'TV-2611-58',
  },
  {
    page: 'new quotation',
    use: useQuotationLead,
    api: leadHandler,
    asks: '/api/v1/admin/leads/',
    at: (address) => `/admin/quotations/new?leadId=${address}`,
    long: LEAD_ID,
    readable: 'TV-2611-58',
  },
  {
    page: 'quotation',
    use: useQuotation,
    api: quotationHandler,
    asks: '/api/v1/admin/quotations/',
    at: (address) => `/admin/quotations/${address}`,
    long: QUOTATION_ID,
    readable: 'QT-2026-0014',
  },
  {
    page: 'trip run',
    use: useTripRun,
    api: tripRunHandler,
    asks: '/api/v1/admin/trip-runs/',
    at: (address) => `/admin/trip-runs/${address}?tab=expenses`,
    long: RUN_ID,
    readable: 'TR-2026-0004',
  },
  {
    page: 'expense',
    use: (address) => useExpense(RUN_ID, address),
    api: getExpenseHandler,
    asks: '/api/v1/admin/expenses/',
    at: (address) => `/admin/trip-runs/TR-2026-0004/expenses/${address}/edit`,
    long: FUEL.id,
    readable: FUEL.number,
  },
  {
    page: 'booking request sheet',
    use: useAdminBookingRequest,
    api: bookingRequestHandler,
    asks: '/api/v1/admin/booking-requests/',
    at: (address) => `/admin/bookings?status=pending&id=${address}`,
    long: adminBooking().id,
    readable: 'BR-2026-0012',
  },
  {
    page: "customer's booking request",
    use: useMyBooking,
    api: myBookingRequestHandler,
    asks: '/api/v1/me/booking-requests/',
    at: (address) => `/account/bookings/${address}`,
    long: hunzaRequest().id,
    readable: 'BR-2026-0007',
  },
]

describe('Pages opened by address (spec M9-02 AC-3, AC-4)', () => {
  // The app's own client: the item found by its address is fresh, so it is not asked for twice.
  it.each(PAGES)('changes the old $page link to the readable address', async ({ use, api, at, long, readable }) => {
    const answer = api()
    server.use(answer.handler)
    goTo(at(long))

    renderHookWithQuery(() => use(long), createQueryClient())

    await waitFor(() => expect(addressNow()).toBe(at(readable)))
    expect(answer.requests).toHaveLength(1)
  })

  it.each(PAGES)(
    'opens the $page by its readable id in small letters with one request',
    async ({ use, api, asks, at, readable }) => {
      const answer = api()
      server.use(answer.handler)
      const typed = readable.toLowerCase()
      goTo(at(typed))

      renderHookWithQuery(() => use(typed), createQueryClient())

      await waitFor(() => expect(answer.requests).toHaveLength(1))
      await waitFor(() => expect(addressNow()).toBe(at(readable)))
      expect(pathOf(answer.requests[0]!)).toContain(`${asks}${typed}`)
      expect(answer.requests).toHaveLength(1)
    },
  )
})
