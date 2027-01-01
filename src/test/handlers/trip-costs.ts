import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, NARAN_TRIP, recorded } from './admin-trips'

type Schemas = components['schemas']
type TripCost = Schemas['TripCostDto']
type Line = Schemas['TripCostLineDto']

const costLine = (overrides: Partial<Line> & Pick<Line, 'type' | 'label' | 'total'>): Line => ({
  price: null,
  km: null,
  nights: null,
  quantity: null,
  payingGuestsOnly: false,
  ...overrides,
})

/** The mockup's first version (`m9-01`): both cities make a profit, and the hotel nights give a warning. */
export const SUMMER_2027: TripCost = {
  id: '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
  tripId: NARAN_TRIP.id,
  tripSlug: NARAN_TRIP.slug,
  name: 'Summer 2027, coaster',
  days: 3,
  payingGuests: 21,
  staff: 3,
  vehicles: 1,
  kmPerLitre: 5,
  petrolPrice: 265,
  people: 24,
  totalCost: 346170,
  costPerPerson: 16484,
  warnings: ['Hotel nights add up to 3; a 3-day trip has 2'],
  lines: [
    costLine({ type: 'per_day', label: 'Booking', price: 22000, total: 66000 }),
    costLine({ type: 'fuel', label: 'Fuel', km: 640, total: 33920 }),
    costLine({ type: 'fixed', label: 'Tax and tolls', price: 9000, total: 9000 }),
    costLine({ type: 'per_person_day', label: 'Food', price: 1500, total: 108000 }),
    costLine({ type: 'per_person_night', label: 'Hotel, Naran', price: 1300, nights: 2, total: 62400 }),
    costLine({ type: 'per_person_night', label: 'Hotel, Shogran', price: 1000, nights: 1, total: 24000 }),
    costLine({ type: 'per_unit', label: 'Jeeps', price: 5000, quantity: 5, total: 25000 }),
    costLine({ type: 'per_person', label: 'BBQ and bonfire', price: 850, payingGuestsOnly: true, total: 17850 }),
  ],
  cities: [
    {
      ...{ id: 'city-isb', city: 'Islamabad', extraKm: 0, extraAmount: 0, sellingPrice: 17500 },
      ...{ extraCost: 0, totalCost: 346170, costPerPerson: 16484, profitPerPerson: 1016 },
    },
    {
      ...{ id: 'city-lhe', city: 'Lahore', extraKm: 760, extraAmount: 8000, sellingPrice: 19500 },
      ...{ extraCost: 48280, totalCost: 394450, costPerPerson: 18783, profitPerPerson: 717 },
    },
  ],
  usedPrice: null,
  usedPriceAt: null,
  createdAt: '2026-12-31T09:30:00.000Z',
  updatedAt: '2026-12-31T09:30:00.000Z',
}

/** The mockup's last version: a loss from Islamabad, no selling price from Lahore, and a price used before. */
export const WINTER_2026: TripCost = {
  ...SUMMER_2027,
  id: '1b2c3d4e-5f6a-4b7c-8d9e-0f1a2b3c4d5e',
  name: 'Winter 2026, two Hiaces',
  ...{ payingGuests: 18, staff: 2, people: 20, vehicles: 2, totalCost: 277693, costPerPerson: 15427, warnings: [] },
  cities: [
    {
      ...{ id: 'w-isb', city: 'Islamabad', extraKm: 0, extraAmount: 0, sellingPrice: 14900 },
      ...{ extraCost: 0, totalCost: 277693, costPerPerson: 15427, profitPerPerson: -527 },
    },
    {
      ...{ id: 'w-lhe', city: 'Lahore', extraKm: 760, extraAmount: 8000, sellingPrice: null },
      ...{ extraCost: 51580, totalCost: 329273, costPerPerson: 18293, profitPerPerson: null },
    },
  ],
  usedPrice: 16500,
  usedPriceAt: '2026-03-14T09:30:00.000Z',
}

export const COMPANY_PRICES: Schemas['CompanyPriceListDto'] = {
  data: [
    { name: 'Blue Sky Tours', price: 17000, city: 'Islamabad', note: 'Facebook post, November 2026' },
    { name: 'Karakoram Weekend Trips', price: 15900, city: null, note: null },
  ],
  average: 16450,
}

export const NARAN_COSTS: Schemas['TripCostListDto'] = {
  tripId: NARAN_TRIP.id,
  tripSlug: NARAN_TRIP.slug,
  tripTitle: NARAN_TRIP.title,
  tripDays: 3,
  tripPrice: 16500,
  versions: [SUMMER_2027, WINTER_2026],
  companyPrices: COMPANY_PRICES,
}

/** `POST /admin/trip-costs/preview`: Summer 2027's results, its line totals matched to the sent lines by name. */
export const PREVIEW: Schemas['TripCostPreviewDto'] = {
  people: 26,
  totalCost: 400000,
  costPerPerson: 17391,
  warnings: ['This version is for 4 days; the trip has 3'],
  lines: SUMMER_2027.lines,
  cities: SUMMER_2027.cities.map((city) => ({ ...city, costPerPerson: 17391, profitPerPerson: 109 })),
}

const JSON_ANSWER = (body: object, status = 200) => HttpResponse.json(body as Record<string, unknown>, { status })

export const tripCostsHandler = (answer: Answer = () => JSON_ANSWER(NARAN_COSTS)) =>
  recorded('get', '/api/v1/admin/trips/:id/costs', answer)
export const tripCostHandler = (answer: Answer = () => JSON_ANSWER(SUMMER_2027)) =>
  recorded('get', '/api/v1/admin/trip-costs/:id', answer)
export const previewTripCostHandler = (answer: Answer = () => JSON_ANSWER(PREVIEW)) =>
  recorded('post', '/api/v1/admin/trip-costs/preview', answer)
export const createTripCostHandler = (answer: Answer = () => JSON_ANSWER(SUMMER_2027, 201)) =>
  recorded('post', '/api/v1/admin/trips/:id/costs', answer)
export const updateTripCostHandler = (answer: Answer = () => JSON_ANSWER(SUMMER_2027)) =>
  recorded('patch', '/api/v1/admin/trip-costs/:id', answer)
export const copyTripCostHandler = (
  answer: Answer = () => JSON_ANSWER({ ...SUMMER_2027, id: 'copy', name: 'Summer 2027, coaster (copy)' }, 201),
) => recorded('post', '/api/v1/admin/trip-costs/:id/duplicate', answer)
export const archiveTripCostHandler = (answer: Answer = () => JSON_ANSWER(SUMMER_2027)) =>
  recorded('delete', '/api/v1/admin/trip-costs/:id', answer)
export const usePriceHandler = (
  answer: Answer = () => JSON_ANSWER({ version: { ...SUMMER_2027, usedPrice: 17500 }, tripPrice: 17500 }),
) => recorded('post', '/api/v1/admin/trip-costs/:id/use-price', answer)
export const companyPricesHandler = (answer: Answer = () => JSON_ANSWER(COMPANY_PRICES)) =>
  recorded('put', '/api/v1/admin/trips/:id/company-prices', answer)
