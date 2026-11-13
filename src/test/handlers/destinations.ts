import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { apiUrl } from './api-url'
import { featuredTrips, page } from './public'

type DestinationDetail = components['schemas']['PublicDestinationDetailDto']
type DestinationListItem = components['schemas']['PublicDestinationListItemDto']
type Hotel = components['schemas']['PublicHotelListItemDto']

const PHOTOS = 'https://turacoventures.vercel.app/images/web'

const hotelImage = (hotel: number, index: number, file: string, caption: string | null) => ({
  id: `5c1d2e3f-4a5b-4c6d-8e7f-${hotel}0000000000${index}`,
  url: `${PHOTOS}/${file}`,
  sortOrder: index,
  caption,
})

const naranPlace = {
  id: '7b0c1d2e-3f4a-4b5c-8d6e-7f8a9b0c1d2e',
  name: 'Naran & Kaghan Valley',
  slug: 'naran-kaghan-valley',
}

/** Two hotels of the m1-03 mockup: four photos and a price, one photo and "Price on request" (spec M1-03 AC-9). */
export const naranHotels: Hotel[] = [
  {
    id: '3e4f5a6b-7c8d-4e9f-8a0b-1c2d3e4f5a61',
    name: 'Riverside Hotel',
    destination: naranPlace,
    address: 'Naran bazaar, beside the Kunhar River',
    starRating: 3,
    amenities: ['Family rooms', 'Heaters', 'Parking', 'Wi-Fi'],
    coverImageUrl: `${PHOTOS}/hotel-timber-snow.jpg`,
    startingPrice: 9500,
    images: [
      hotelImage(1, 0, 'hotel-timber-snow.jpg', 'A timber hotel in falling snow'),
      hotelImage(1, 1, 'hotel-room-double.jpg', 'Double room'),
      hotelImage(1, 2, 'hotel-room-family.jpg', null),
      hotelImage(1, 3, 'svc-hotels.jpg', 'The lawn'),
    ],
    roomTypes: [{ id: '0a1b2c3d-4e5f-4a6b-8c7d-8e9f0a1b2c31', name: 'Deluxe', capacity: 2 }],
  },
  {
    id: '3e4f5a6b-7c8d-4e9f-8a0b-1c2d3e4f5a62',
    name: 'Batakundi Camp Resort',
    destination: naranPlace,
    address: 'Batakundi, 16 km above Naran',
    starRating: null,
    amenities: ['Huts and tents'],
    coverImageUrl: `${PHOTOS}/hotel-aframe-huts.jpg`,
    startingPrice: null,
    images: [hotelImage(2, 0, 'hotel-aframe-huts.jpg', 'A-frame huts under deep snow')],
    roomTypes: [],
  },
]

/** The m1-03 mockup's destination, in the API's shape. */
export const naranDetail: DestinationDetail = {
  ...naranPlace,
  region: 'khyber_pakhtunkhwa',
  summary: 'Glacier lakes, green meadows and the high road over Babusar Top.',
  description:
    'Kaghan Valley follows the Kunhar River.\nNaran town sits in the middle.\n\nFamilies come for the lakes.',
  bestSeason: 'May–Sep',
  seasonMonths: [
    'closed',
    'closed',
    'closed',
    'possible',
    'best',
    'best',
    'best',
    'best',
    'best',
    'possible',
    'closed',
    'closed',
  ],
  travelTips: ['Carry cash; ATMs are rare.', 'Nights are cold even in July.'],
  latitude: 34.9097,
  longitude: 73.6508,
  isFeatured: true,
  images: [
    {
      id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c51',
      url: `${PHOTOS}/slide-naran.jpg`,
      sortOrder: 0,
      caption: 'Saif-ul-Malook Lake',
    },
    {
      id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c52',
      url: `${PHOTOS}/trip-naran.jpg`,
      sortOrder: 1,
      caption: 'Babusar Top',
    },
    {
      id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c53',
      url: `${PHOTOS}/dest-naran-jalkhad.jpg`,
      sortOrder: 2,
      caption: null,
    },
    {
      id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c54',
      url: `${PHOTOS}/dest-naran.jpg`,
      sortOrder: 3,
      caption: 'Upper Kaghan',
    },
    { id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c55', url: `${PHOTOS}/trip-shogran.jpg`, sortOrder: 4, caption: 'Shogran' },
  ],
  attractions: [
    {
      id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d61',
      name: 'Saif-ul-Malook Lake',
      description: 'An alpine lake below Malika Parbat.',
      imageUrl: `${PHOTOS}/slide-naran.jpg`,
    },
    {
      id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d62',
      name: 'Babusar Top',
      description: 'The pass where Kaghan meets Gilgit-Baltistan.',
      imageUrl: null,
    },
  ],
  hotels: naranHotels,
}

const listItem = (
  index: number,
  name: string,
  region: DestinationListItem['region'],
  bestSeason: string | null,
  tripCount: number,
): DestinationListItem => ({
  id: `8a9b0c1d-2e3f-4a5b-8c6d-7e8f9a0b1c${String(index).padStart(2, '0')}`,
  name,
  slug: name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-'),
  region,
  summary: `${name} summary`,
  isFeatured: false,
  coverImageUrl: `${PHOTOS}/dest-hunza.jpg`,
  bestSeason,
  tripCount,
})

/** Four destinations in staff order: two regions with destinations, Punjab and Azad Kashmir with one or none. */
export const destinationList: DestinationListItem[] = [
  listItem(1, 'Hunza Valley', 'gilgit_baltistan', 'Apr–Oct', 3),
  listItem(2, 'Naran & Kaghan Valley', 'khyber_pakhtunkhwa', 'May–Sep', 3),
  listItem(3, 'Skardu', 'gilgit_baltistan', null, 0),
  listItem(4, 'Swat Valley', 'khyber_pakhtunkhwa', 'Apr–Oct', 1),
]

const destinationsUrl = apiUrl('/api/v1/public/destinations')
const destinationUrl = apiUrl('/api/v1/public/destinations/:slug')
const tripsUrl = apiUrl('/api/v1/public/trips')

const errorBody = (statusCode: number, message: string) =>
  HttpResponse.json({ statusCode, message, errors: [] }, { status: statusCode })

/** The destination detail: the Naran fixture by its slug, 404 for any other slug. */
export const destinationDetailHandler = http.get(destinationUrl, ({ params }) =>
  params.slug === naranDetail.slug ? HttpResponse.json({ data: naranDetail }) : errorBody(404, 'Destination not found'),
)
export const destinationListHandler = http.get(destinationsUrl, () => HttpResponse.json(page(destinationList)))
export const destinationDetailErrorHandler = http.get(destinationUrl, () => errorBody(503, 'Service unavailable'))
export const destinationsErrorHandler = http.get(destinationsUrl, () => errorBody(503, 'Service unavailable'))

/** Trips for the destination list's badges, prices and dates: the featured trips moved to two list slugs. */
export const listTrips = [
  {
    ...featuredTrips[0]!,
    primaryDestination: { name: 'Naran', slug: 'naran-kaghan-valley', region: 'khyber_pakhtunkhwa' },
  },
  { ...featuredTrips[1]!, primaryDestination: { name: 'Swat', slug: 'swat-valley', region: 'khyber_pakhtunkhwa' } },
] as const
export const listTripsHandler = http.get(tripsUrl, () => HttpResponse.json(page([...listTrips])))
export const tripsNetworkErrorHandler = http.get(tripsUrl, () => HttpResponse.error())
