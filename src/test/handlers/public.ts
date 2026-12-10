import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'

type PublicTrip = components['schemas']['PublicTripListItemDto']
type PublicDestination = components['schemas']['PublicDestinationListItemDto']

const PHOTOS = 'https://turacoventures.vercel.app/images/web'

/** The landing mockup's four featured trips, in the API's shape (spec M1-01). */
export const featuredTrips: PublicTrip[] = [
  {
    id: '6f1c3a52-5f0e-4c47-9a39-1d2f3e4a5b61',
    title: 'Naran, Kaghan & Babusar Top',
    slug: 'naran-kaghan-babusar',
    categories: ['friends_and_solo', 'families'],
    type: 'scheduled',
    durationDays: 3,
    startCity: 'Islamabad',
    departureCities: ['Islamabad'],
    scheduleLabel: 'Every Thursday',
    highlights: ['Saif-ul-Malook', 'Babusar Top'],
    isFeatured: true,
    coverImageUrl: `${PHOTOS}/trip-naran.jpg`,
    defaultPrice: 16500,
    startingPrice: 16500,
    primaryDestination: { name: 'Kaghan Valley', slug: 'kaghan-valley', region: 'khyber_pakhtunkhwa' },
    bestSeason: 'May–Sep',
    nextDeparture: { startDate: '2026-10-29', price: 16500 },
    savings: null,
    cardNote: null,
  },
  {
    id: '6f1c3a52-5f0e-4c47-9a39-1d2f3e4a5b62',
    title: 'Neelum Valley: Keran, Sharda & Arang Kel',
    slug: 'neelum-valley',
    categories: ['families'],
    type: 'scheduled',
    durationDays: 3,
    startCity: 'Islamabad',
    departureCities: ['Islamabad'],
    scheduleLabel: 'Every Thursday',
    highlights: [],
    isFeatured: true,
    coverImageUrl: `${PHOTOS}/trip-neelum.jpg`,
    defaultPrice: 17000,
    startingPrice: 16500,
    primaryDestination: { name: 'Neelum Valley', slug: 'neelum-valley', region: 'azad_kashmir' },
    bestSeason: 'May–Sep',
    nextDeparture: { startDate: '2026-11-05', price: 16500 },
    savings: 500,
    cardNote: null,
  },
  {
    id: '6f1c3a52-5f0e-4c47-9a39-1d2f3e4a5b63',
    title: 'Ayubia Pipeline & Mushkpuri Top',
    slug: 'ayubia-mushkpuri',
    categories: ['students', 'friends_and_solo'],
    type: 'scheduled',
    durationDays: 1,
    startCity: 'Islamabad',
    departureCities: ['Islamabad'],
    scheduleLabel: 'One-day tour',
    highlights: [],
    isFeatured: true,
    coverImageUrl: `${PHOTOS}/trip-galyat.jpg`,
    defaultPrice: 4000,
    startingPrice: 4000,
    primaryDestination: { name: 'Galyat', slug: 'galyat', region: 'khyber_pakhtunkhwa' },
    bestSeason: 'All year',
    nextDeparture: { startDate: '2026-10-31', price: 4000 },
    savings: null,
    cardNote: null,
  },
  {
    id: '6f1c3a52-5f0e-4c47-9a39-1d2f3e4a5b64',
    title: 'Skardu, Shigar & Deosai Plains',
    slug: 'skardu-shigar-deosai',
    categories: ['corporate'],
    type: 'flexible',
    durationDays: 6,
    startCity: 'Islamabad',
    departureCities: ['Islamabad'],
    scheduleLabel: null,
    highlights: [],
    isFeatured: true,
    // The API seed's placeholder host, which is not in IMAGE_HOSTS: the card shows the neutral block.
    coverImageUrl: 'https://cdn.example.com/skardu.jpg',
    defaultPrice: null,
    startingPrice: null,
    primaryDestination: { name: 'Skardu', slug: 'skardu', region: 'gilgit_baltistan' },
    bestSeason: null,
    nextDeparture: null,
    savings: null,
    cardNote: 'Custom groups of 10 or more',
  },
]

function destination(
  index: number,
  name: string,
  region: PublicDestination['region'],
  bestSeason: string | null,
  tripCount: number,
  photo: string | null,
): PublicDestination {
  const slug = name.toLowerCase().replace(/ /g, '-')
  return {
    id: `9a2b4c6d-1e3f-4a5b-8c7d-0e1f2a3b4c5${index}`,
    name,
    slug,
    region,
    summary: `${name} summary`,
    isFeatured: true,
    coverImageUrl: photo && `${PHOTOS}/${photo}`,
    bestSeason,
    tripCount,
  }
}

/** The landing mockup's five featured destinations, in the API's shape (spec M1-01). */
export const featuredDestinations: PublicDestination[] = [
  destination(0, 'Hunza Valley', 'gilgit_baltistan', 'April to October', 3, 'dest-hunza.jpg'),
  destination(1, 'Skardu', 'gilgit_baltistan', 'May to September', 2, 'dest-skardu.jpg'),
  destination(2, 'Neelum Valley', 'azad_kashmir', null, 4, 'dest-neelum.jpg'),
  destination(3, 'Swat Valley', 'khyber_pakhtunkhwa', null, 3, 'dest-swat.jpg'),
  destination(4, 'Kumrat Valley', 'khyber_pakhtunkhwa', null, 1, null),
]

const tripsUrl = apiUrl('/api/v1/public/trips')
const destinationsUrl = apiUrl('/api/v1/public/destinations')

/** A list response in the API's shape (`data` and `meta`). */
export function page<Item>(data: Item[]) {
  return { data, meta: { page: 1, pageSize: 20, total: data.length } }
}

export const publicHandlers = [
  http.get(tripsUrl, () => HttpResponse.json(page(featuredTrips))),
  http.get(destinationsUrl, () => HttpResponse.json(page(featuredDestinations))),
  // No published reviews yet (spec M5-09 AC-6, AC-9).
  http.get(apiUrl('/api/v1/public/reviews'), () => HttpResponse.json({ ...page([]), summary: null })),
]

export const emptyTripsHandler = http.get(tripsUrl, () => HttpResponse.json(page([])))
export const emptyDestinationsHandler = http.get(destinationsUrl, () => HttpResponse.json(page([])))
export const tripsErrorHandler = http.get(tripsUrl, () =>
  HttpResponse.json({ statusCode: 503, message: 'Service unavailable', errors: [] }, { status: 503 }),
)
export const destinationsNetworkErrorHandler = http.get(destinationsUrl, () => HttpResponse.error())
