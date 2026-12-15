import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'
import { featuredTrips } from './public'

type ListTrip = components['schemas']['PublicTripListItemDto']
type TripDetail = components['schemas']['PublicTripDetailDto']

const PHOTOS = 'https://turacoventures.vercel.app/images/web'
const base = featuredTrips[0]!

const listTrip = (index: number, change: Partial<ListTrip>): ListTrip => ({
  ...base,
  id: `4d5e6f7a-8b9c-4d0e-8f1a-2b3c4d5e6f${String(index).padStart(2, '0')}`,
  isFeatured: false,
  savings: null,
  cardNote: null,
  ...change,
})

/**
 * Five trips in staff order (spec M1-04): two fixed, one `both`, two flexible, one without a price. By next departure:
 * Naran, Swat, Neelum, then Hunza and Skardu (no departure). By price: Swat, Naran, Neelum (a tie), Hunza, Skardu.
 */
export const tripList: ListTrip[] = [
  listTrip(1, {
    title: 'Naran, Kaghan & Babusar Top',
    slug: 'naran-kaghan-babusar',
    categories: ['friends_and_solo', 'families', 'visitors_from_abroad'],
    nextDeparture: { startDate: '2026-10-29', price: 16500 },
  }),
  listTrip(2, {
    title: 'Neelum Valley: Keran, Sharda & Arang Kel',
    slug: 'neelum-valley',
    categories: ['families'],
    defaultPrice: 17000,
    savings: 500,
    nextDeparture: { startDate: '2026-11-05', price: 16500 },
  }),
  listTrip(3, {
    title: 'Swat, Kalam & Malam Jabba',
    slug: 'swat-kalam',
    categories: ['students', 'families'],
    type: 'both',
    scheduleLabel: 'Every Friday',
    defaultPrice: 12500,
    startingPrice: 12500,
    nextDeparture: { startDate: '2026-10-30', price: 12500 },
  }),
  listTrip(4, {
    title: 'Hunza & Attabad Lake',
    slug: 'hunza-attabad',
    categories: ['families', 'honeymoon'],
    type: 'flexible',
    scheduleLabel: null,
    durationDays: 5,
    defaultPrice: 42000,
    startingPrice: 42000,
    nextDeparture: null,
  }),
  listTrip(5, {
    title: 'Skardu, Shigar & Deosai Plains',
    slug: 'skardu-shigar-deosai',
    categories: ['corporate', 'visitors_from_abroad'],
    type: 'flexible',
    scheduleLabel: null,
    defaultPrice: null,
    startingPrice: null,
    nextDeparture: null,
    cardNote: 'Custom groups of 10 or more',
  }),
]

const day = (dayNumber: number, change: Partial<TripDetail['itineraryDays'][number]>) => ({
  id: `5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a${String(dayNumber).padStart(2, '0')}`,
  dayNumber,
  title: `Day ${dayNumber}`,
  details: 'A day in the valley.',
  meals: [],
  overnightPlace: null,
  travelTime: null,
  stops: [],
  ...change,
})

const departure = (index: number, startDate: string, seatsTaken: number, departurePrice: number | null) => ({
  id: `6f7a8b9c-0d1e-4f2a-8b3c-4d5e6f7a8b${String(index).padStart(2, '0')}`,
  startDate,
  seatsTotal: 20,
  seatsTaken,
  status: 'scheduled' as const,
  departurePrice,
})

/** The m1-05 mockup's trip, with a Day 0 from Lahore on Thursday night (owner, November 13th, 2026). */
export const naranTrip: TripDetail = {
  ...listTrip(1, {}),
  title: 'Naran, Kaghan & Babusar Top',
  slug: 'naran-kaghan-babusar',
  departureCities: ['Lahore'],
  categories: ['friends_and_solo', 'families', 'visitors_from_abroad'],
  description: 'Our weekly group trip.\n\nGuides, hotels and transport are arranged.',
  highlights: ['Jeep ride to Saif-ul-Malook Lake', 'Babusar Top at 4,173 m'],
  defaultPrice: 17000,
  startingPrice: 16500,
  destinations: [
    {
      id: '7b0c1d2e-3f4a-4b5c-8d6e-7f8a9b0c1d2e',
      name: 'Naran & Kaghan Valley',
      slug: 'naran-kaghan-valley',
      region: 'khyber_pakhtunkhwa',
      summary: 'Glacier lakes and meadows.',
    },
    {
      id: '7b0c1d2e-3f4a-4b5c-8d6e-7f8a9b0c1d2f',
      name: 'Babusar Pass',
      slug: 'babusar-pass',
      region: 'gilgit_baltistan',
      summary: 'The high road.',
    },
  ],
  images: [
    { id: '8c1d2e3f-4a5b-4c6d-8e7f-8a9b0c1d2e01', url: `${PHOTOS}/slide-naran.jpg`, sortOrder: 0, caption: 'Lake' },
    { id: '8c1d2e3f-4a5b-4c6d-8e7f-8a9b0c1d2e02', url: `${PHOTOS}/trip-naran.jpg`, sortOrder: 1, caption: null },
  ],
  itineraryDays: [
    day(0, {
      title: 'Lahore to Islamabad',
      travelTime: '4-5 hours',
      stops: [{ id: 's0', time: '21:30', label: 'Leave Lahore' }],
    }),
    day(1, {
      title: 'Islamabad to Naran',
      details: 'The road climbs through Abbottabad.\n\nWe reach Naran by evening.',
      meals: ['breakfast', 'dinner'],
      overnightPlace: 'Naran',
      travelTime: '6-8 hours',
      stops: [
        { id: 's1', time: '07:00', label: 'Pickup in Islamabad' },
        { id: 's2', time: '18:00', label: 'Check in at Naran' },
      ],
    }),
    day(2, {
      title: 'Saif-ul-Malook and Babusar Top',
      meals: ['breakfast', 'lunch', 'dinner'],
      overnightPlace: 'Naran',
    }),
    day(3, { title: 'Naran to Lahore', meals: ['breakfast'] }),
  ],
  inclusions: [
    { id: 'i1', text: 'Transport from Lahore', kind: 'included' },
    { id: 'i2', text: '2 nights in a Naran hotel', kind: 'included' },
    { id: 'i3', text: 'Lunch', kind: 'excluded' },
  ],
  departures: [
    departure(1, '2026-10-29', 15, 16500),
    departure(2, '2026-11-05', 20, 16500),
    departure(3, '2026-11-12', 4, 18000),
  ],
}

const tripsUrl = apiUrl('/api/v1/public/trips')
const tripUrl = apiUrl('/api/v1/public/trips/:slug')

const errorBody = (statusCode: number, message: string) =>
  HttpResponse.json({ statusCode, message, errors: [] }, { status: statusCode })

/** The trip detail: the Naran fixture by its slug, 404 for any other slug. */
export const tripDetailHandler = http.get(tripUrl, ({ params }) =>
  params.slug === naranTrip.slug ? HttpResponse.json({ data: naranTrip }) : errorBody(404, 'Trip not found'),
)
export const tripDetailErrorHandler = http.get(tripUrl, () => errorBody(503, 'Service unavailable'))

/** The five trips as one page (page mode). */
export const tripListHandler = http.get(tripsUrl, () =>
  HttpResponse.json({ data: tripList, meta: { page: 1, pageSize: 50, total: tripList.length } }),
)
export const tripListErrorHandler = http.get(tripsUrl, () => errorBody(503, 'Service unavailable'))

/** `count` numbered trips, for the paging and API mode tests. */
export const manyTrips = (count: number): ListTrip[] =>
  Array.from({ length: count }, (_, index) =>
    listTrip(index + 1, { title: `Trip ${index + 1}`, slug: `trip-${index + 1}` }),
  )

/** Every request seen by `pagedTripsHandler`, so a test can check the query the page sent. */
export const tripRequests: URLSearchParams[] = []

/** A catalog of `count` trips served in pages, as the API pages them (`page`, `pageSize`, `meta.total`). */
export const pagedTripsHandler = (count: number, { wait }: { wait?: Promise<void> } = {}) => {
  const all = manyTrips(count)
  return http.get(tripsUrl, async ({ request }) => {
    await wait
    const query = new URL(request.url).searchParams
    tripRequests.push(query)
    const pageNumber = Number(query.get('page') ?? 1)
    const pageSize = Number(query.get('pageSize') ?? 20)
    const data = all.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
    return HttpResponse.json({ data, meta: { page: pageNumber, pageSize, total: all.length } })
  })
}
