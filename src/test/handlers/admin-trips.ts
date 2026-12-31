import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { HINA } from './content-creators'
import { pageUrl } from './me'
import { page } from './staff'

export type Answer = (request: Request) => Response | Promise<Response>
type TripDetail = components['schemas']['AdminTripDetailDto']
type TripRow = components['schemas']['AdminTripListItemDto']
type Departure = components['schemas']['AdminDepartureDto']
type DestinationRow = components['schemas']['AdminDestinationListItemDto']
type Day = components['schemas']['AdminTripDayDto']

const CHANGED = '2026-11-26T09:30:00.000Z'

export const NARAN_DESTINATION = {
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  name: 'Naran & Kaghan',
  slug: 'naran-kaghan',
}
export const HUNZA_DESTINATION = { id: 'b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e', name: 'Hunza Valley', slug: 'hunza' }
export const KUMRAT_DESTINATION = { id: 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f', name: 'Kumrat Valley', slug: 'kumrat' }

export const departure = (overrides: Partial<Departure> & Pick<Departure, 'id' | 'startDate'>): Departure => ({
  tripId: '7f6e5d4c-3b2a-4190-8f7e-6d5c4b3a2f1e',
  tripSlug: 'naran-kaghan-babusar-top',
  seatsTotal: 25,
  seatsTaken: 0,
  priceOverride: null,
  status: 'scheduled',
  updatedAt: CHANGED,
  ...overrides,
})

export const day = (dayNumber: number, overrides: Partial<Day> & Pick<Day, 'title'>): Day => ({
  id: `day-${dayNumber}`,
  dayNumber,
  details: 'A day in the valley.',
  meals: [],
  overnightPlace: null,
  travelTime: null,
  stops: [],
  ...overrides,
})

/** The mockup's three days (spec M3-07 AC-1). */
export const NARAN_DAYS: Day[] = [
  day(1, {
    title: 'Islamabad to Naran',
    details: 'The road climbs through Abbottabad, Mansehra and Balakot.',
    meals: ['dinner'],
    overnightPlace: 'Naran',
    travelTime: 'About 9 hours',
    stops: [
      { id: 's1', sortOrder: 0, time: '07:00', label: 'Pickup in Islamabad' },
      { id: 's2', sortOrder: 1, time: '18:00', label: 'Check in at Naran' },
    ],
  }),
  day(2, {
    title: 'Saif-ul-Malook, Lulusar and Babusar Top',
    meals: ['breakfast', 'dinner'],
    overnightPlace: 'Naran',
    travelTime: 'About 6 hours',
  }),
  day(3, { title: 'Naran to Islamabad', meals: ['breakfast'], travelTime: 'About 9 hours' }),
]

/** The mockup's lines: 5 included and 4 not included (spec M3-07 AC-6). */
const INCLUDED = [
  'Transport from Islamabad in a Coaster or Hiace',
  '2 nights in a Naran hotel, shared rooms',
  'Breakfast and dinner',
  'Jeep to Saif-ul-Malook Lake',
  'Tour guide and first aid',
]
const EXCLUDED = ['Lunch and snacks', 'Horse and boat rides', 'Personal shopping', 'Anything not listed as included']
export const NARAN_INCLUSIONS: TripDetail['inclusions'] = [
  ...INCLUDED.map((text) => ({ kind: 'included' as const, text })),
  ...EXCLUDED.map((text) => ({ kind: 'excluded' as const, text })),
].map((line, sortOrder) => ({ ...line, id: `inc-${sortOrder}`, sortOrder }))

/** The Naran trip as the mockup `m3-06` shows it: one past, one cancelled and two upcoming departures. */
export const NARAN_TRIP: TripDetail = {
  id: '7f6e5d4c-3b2a-4190-8f7e-6d5c4b3a2f1e',
  title: 'Naran, Kaghan & Babusar Top',
  slug: 'naran-kaghan-babusar',
  categories: ['students', 'families', 'friends_and_solo'],
  type: 'both',
  durationDays: 3,
  basePrice: 16500,
  isPricePublic: true,
  isPublished: true,
  isFeatured: true,
  sortOrder: 1,
  archivedAt: null,
  updatedAt: CHANGED,
  createdBy: HINA,
  createdAt: '2026-11-15T09:30:00.000Z',
  departureCities: ['Islamabad', 'Lahore'],
  description: 'Our weekly group trip from Islamabad, up the Kaghan Valley.',
  scheduleLabel: 'Every Thursday',
  bestSeason: 'May–Sep',
  cardNote: 'Private groups of 10 or more on any date',
  highlights: ['Jeep ride to Saif-ul-Malook Lake', 'Babusar Top at 4,173 m'],
  destinations: [{ ...NARAN_DESTINATION, slug: 'naran-kaghan', isPublished: true }],
  images: [
    { id: 'ti1', url: 'https://turacoventures.vercel.app/images/web/1.jpg', caption: 'The jeep road', sortOrder: 0 },
    { id: 'ti2', url: 'https://turacoventures.vercel.app/images/web/2.jpg', caption: 'Babusar Top', sortOrder: 1 },
    { id: 'ti3', url: 'https://turacoventures.vercel.app/images/web/3.jpg', caption: null, sortOrder: 2 },
  ],
  days: NARAN_DAYS,
  startsNightBefore: false,
  inclusions: NARAN_INCLUSIONS,
  departures: [
    departure({ id: 'd-past', startDate: '2026-10-01', seatsTaken: 25, status: 'completed' }),
    departure({ id: 'd-cancelled', startDate: '2027-04-29', status: 'cancelled' }),
    departure({ id: 'd-next', startDate: '2027-05-06', seatsTaken: 23 }),
    departure({ id: 'd-later', startDate: '2027-05-13', seatsTaken: 4, priceOverride: 18000 }),
  ],
}

export const tripRow = (overrides: Partial<TripRow> & Pick<TripRow, 'id' | 'title'>): TripRow => ({
  slug: overrides.id,
  categories: ['families'],
  type: 'scheduled',
  durationDays: 3,
  basePrice: 14000,
  isPricePublic: true,
  isPublished: true,
  isFeatured: false,
  sortOrder: 0,
  archivedAt: null,
  updatedAt: CHANGED,
  coverImageUrl: null,
  destinations: [],
  nextDepartureDate: null,
  createdBy: HINA,
  ...overrides,
})

/** The mockup's rows, by sort order as the API sorts them. */
export const tripRows: TripRow[] = [
  tripRow({
    id: NARAN_TRIP.id,
    slug: NARAN_TRIP.slug,
    title: NARAN_TRIP.title,
    categories: NARAN_TRIP.categories,
    type: 'both',
    basePrice: 16500,
    isFeatured: true,
    nextDepartureDate: '2027-05-06',
  }),
  tripRow({ id: 't-hunza', title: 'Hunza and Attabad Lake', durationDays: 5, basePrice: 38000 }),
  tripRow({ id: 't-shogran', title: 'Shogran and Siri Paye', type: 'flexible', durationDays: 2, basePrice: 11500 }),
  tripRow({
    id: 't-galyat',
    title: 'Corporate retreat in Galyat',
    categories: ['corporate'],
    type: 'flexible',
    durationDays: 2,
    basePrice: 18000,
    isPublished: false,
  }),
]

export const archivedTripRows: TripRow[] = [
  tripRow({ id: 't-swat', title: 'Swat and Kalam', archivedAt: '2026-11-23T09:30:00.000Z' }),
]

export function recorded(method: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

const isCount = (request: Request) => new URL(request.url).searchParams.get('pageSize') === '1'
const isArchived = (request: Request) => new URL(request.url).searchParams.get('archived') === 'true'

/** `GET /admin/trips`: the tab counts get 6 active and 1 archived; the list the mockup rows (or the test's). */
export const tripListHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/trips', (request) => {
    if (isCount(request)) return HttpResponse.json(page([], { pageSize: 1, total: isArchived(request) ? 1 : 6 }))
    if (answer) return answer(request)
    if (isArchived(request)) return HttpResponse.json(page(archivedTripRows, { total: 1 }))
    return HttpResponse.json(page(tripRows, { total: 6 }))
  })

const destination = (id: string, name: string, isPublished = true) =>
  ({ id, name, isPublished }) as unknown as DestinationRow

/** `GET /admin/destinations` for the Destinations picker: Hunza, the draft Kumrat and Naran. */
export const tripDestinationsHandler = () =>
  recorded('get', '/api/v1/admin/destinations', () =>
    HttpResponse.json(
      page([
        destination(HUNZA_DESTINATION.id, HUNZA_DESTINATION.name),
        destination(KUMRAT_DESTINATION.id, KUMRAT_DESTINATION.name, false),
        destination(NARAN_DESTINATION.id, NARAN_DESTINATION.name),
      ]),
    ),
  )

export const tripDetailHandler = (answer: Answer = () => HttpResponse.json(NARAN_TRIP)) =>
  recorded('get', '/api/v1/admin/trips/:id', answer)

export const createTripHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(
      { ...NARAN_TRIP, ...((await request.json()) as object), id: 'new-trip-id', images: [], departures: [] },
      { status: 201 },
    ),
) => recorded('post', '/api/v1/admin/trips', answer)

export const updateTripHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...NARAN_TRIP, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/trips/:id', answer)

export const archiveTripHandler = (
  answer: Answer = () => HttpResponse.json({ ...NARAN_TRIP, archivedAt: '2026-12-05T09:30:00.000Z' }),
) => recorded('delete', '/api/v1/admin/trips/:id', answer)
