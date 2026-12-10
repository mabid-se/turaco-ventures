import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import type { QuoteRequestBody } from '@/hooks/use-quote-request'

import { apiUrl } from './api-url'
import { naranHotels } from './destinations'

type Hotel = components['schemas']['PublicHotelListItemDto']
type Vehicle = components['schemas']['PublicVehicleListItemDto']
type QuoteRequest = components['schemas']['CreateQuoteRequestDto']

const PHOTOS = 'https://turacoventures.vercel.app/images/web'

export const hotelsUrl = apiUrl('/api/v1/public/hotels')
export const vehiclesUrl = apiUrl('/api/v1/public/vehicles')
export const quoteRequestsUrl = apiUrl('/api/v1/public/quote-requests')

const image = (item: string, index: number, file: string, caption: string | null) => ({
  id: `9a8b7c6d-5e4f-4a3b-8c2d-${item}${index}`.padEnd(36, '0').slice(0, 36),
  url: `${PHOTOS}/${file}`,
  sortOrder: index,
  caption,
})

const hunza = { id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d', name: 'Hunza Valley', slug: 'hunza-valley' }
const swat = { id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e', name: 'Swat Valley', slug: 'swat-valley' }

/**
 * The hotels list of the m1-06 mockup in the API's shape, in its order (name ascending, API M1-03): two Naran hotels
 * (from the destination fixtures), two in Hunza and one in Swat.
 */
export const hotels: Hotel[] = [
  {
    id: '4f5a6b7c-8d9e-4f0a-8b1c-2d3e4f5a6b71',
    name: 'Apricot Garden Hotel',
    destination: hunza,
    address: 'Karimabad, 5 minutes from Baltit Fort',
    starRating: 3,
    amenities: ['Garden', 'Breakfast'],
    coverImageUrl: `${PHOTOS}/hotel-room-double.jpg`,
    startingPrice: 12000,
    images: [image('ap', 0, 'hotel-room-double.jpg', 'Garden view room')],
    roomTypes: [
      { id: '5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c81', name: 'Standard double', capacity: 2 },
      { id: '5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c82', name: 'Family room', capacity: 4 },
    ],
  },
  {
    id: '4f5a6b7c-8d9e-4f0a-8b1c-2d3e4f5a6b72',
    name: 'Attabad Lakeside Huts',
    destination: hunza,
    address: 'Above Attabad Lake on the Karakoram Highway',
    starRating: null,
    amenities: ['Lake view'],
    coverImageUrl: `${PHOTOS}/hotel-aframe-huts.jpg`,
    startingPrice: 15500,
    images: [image('at', 0, 'hotel-aframe-huts.jpg', null)],
    roomTypes: [],
  },
  ...naranHotels,
  {
    id: '4f5a6b7c-8d9e-4f0a-8b1c-2d3e4f5a6b73',
    name: 'Kalam Valley Cottages',
    destination: swat,
    address: 'Kalam, on the road to Ushu Forest',
    starRating: null,
    amenities: ['Cottages', 'Bonfire'],
    coverImageUrl: null,
    startingPrice: 11000,
    images: [],
    roomTypes: [],
  },
]

/** The transport list of the m1-07 mockup, in the API's shape and order (name ascending). */
export const vehicles: Vehicle[] = [
  {
    id: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d91',
    name: 'Luxury bus, 45 seats',
    type: 'bus',
    capacity: 45,
    description: 'Large groups and long routes',
    features: ['Air-conditioned', 'Reclining seats', 'Two drivers on long routes', 'Wi-Fi'],
    coverImageUrl: `${PHOTOS}/svc-transport.jpg`,
    startingPrice: null,
    images: [image('bu', 0, 'svc-transport.jpg', 'The bus outside')],
  },
  {
    id: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d92',
    name: 'Toyota Coaster, 22 seats',
    type: 'coaster',
    capacity: 22,
    description: 'Groups and weekly departures',
    features: ['Air-conditioned', 'Reclining seats', 'Luggage space'],
    coverImageUrl: `${PHOTOS}/svc-transport.jpg`,
    startingPrice: 28000,
    images: [image('co', 0, 'svc-transport.jpg', 'Front view'), image('co', 1, 'trip-naran.jpg', null)],
  },
  {
    id: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d93',
    name: 'Toyota Coaster 4C, 29 seats',
    type: 'coaster',
    capacity: 29,
    description: 'School and office groups',
    features: ['Air-conditioned', 'Luggage space', 'PA system'],
    coverImageUrl: null,
    startingPrice: 32000,
    images: [],
  },
  {
    id: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d94',
    name: 'Toyota Corolla',
    type: 'car',
    capacity: 3,
    description: 'Car for couples, airport and city transfers',
    features: ['Driver included', 'Air-conditioned', 'Airport pickup'],
    coverImageUrl: `${PHOTOS}/svc-transport.jpg`,
    startingPrice: 9000,
    images: [image('cr', 0, 'svc-transport.jpg', 'The car'), image('cr', 1, 'trip-naran.jpg', 'On the road')],
  },
  {
    id: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d95',
    name: 'Toyota Hiace Grand Cabin',
    type: 'van',
    capacity: 12,
    description: 'Families and small groups',
    features: ['Driver included', 'Air-conditioned', 'Roof carrier'],
    coverImageUrl: `${PHOTOS}/svc-transport.jpg`,
    startingPrice: 16000,
    images: [image('hi', 0, 'svc-transport.jpg', null)],
  },
  {
    id: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d96',
    name: 'Toyota Prado 4x4',
    type: 'jeep',
    capacity: 6,
    description: 'For snow, Babusar, Deosai and rough roads',
    features: ['Driver included', 'Four-wheel drive', 'Roof rack'],
    coverImageUrl: `${PHOTOS}/svc-transport.jpg`,
    startingPrice: 22000,
    images: [image('pr', 0, 'svc-transport.jpg', 'Four-wheel drive')],
  },
]

const listPage = <Item>(items: Item[], url: URL) => {
  const page = Number(url.searchParams.get('page') ?? 1)
  const pageSize = Number(url.searchParams.get('pageSize') ?? 20)
  return { data: items.slice((page - 1) * pageSize, page * pageSize), meta: { page, pageSize, total: items.length } }
}

/** GET /public/hotels and /public/vehicles, paged as the API pages (page, pageSize, meta.total). */
export const hotelsHandler = (items: Hotel[] = hotels) =>
  http.get(hotelsUrl, ({ request }) => HttpResponse.json(listPage(items, new URL(request.url))))
export const vehiclesHandler = (items: Vehicle[] = vehicles) =>
  http.get(vehiclesUrl, ({ request }) => HttpResponse.json(listPage(items, new URL(request.url))))
export const hotelsFailureHandler = http.get(hotelsUrl, () => HttpResponse.json({}, { status: 500 }))
export const vehiclesFailureHandler = http.get(vehiclesUrl, () => HttpResponse.json({}, { status: 500 }))

/** The API's 201 for a hotel or transport quote request: no add-on note, an item was chosen (API M1-05). */
export const quoteCreatedHandler = (onBody?: (body: QuoteRequest) => void) =>
  http.post(quoteRequestsUrl, async ({ request }) => {
    const body = (await request.json()) as QuoteRequest
    onBody?.(body)
    return HttpResponse.json(
      { data: { leadId: '0e1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b', requestType: body.requestType } },
      { status: 201 },
    )
  })

/** 400 with field errors in the standard error shape (API M1-04). */
export const quoteFieldErrorsHandler = (errors: { field: string; message: string }[]) =>
  http.post(quoteRequestsUrl, () =>
    HttpResponse.json({ statusCode: 400, message: 'Bad Request', errors }, { status: 400 }),
  )

/** 409: the same phone already has an open request for this item on the same date. */
export const quoteDuplicateHandler = http.post(quoteRequestsUrl, () =>
  HttpResponse.json(
    { statusCode: 409, message: 'An open quote request already exists for this phone, item and date', errors: [] },
    { status: 409 },
  ),
)

/** 429: more than five forms an hour from one connection. */
export const quoteRateLimitedHandler = http.post(quoteRequestsUrl, () =>
  HttpResponse.json({ statusCode: 429, message: 'ThrottlerException: Too Many Requests', errors: [] }, { status: 429 }),
)

export const quoteServerErrorHandler = http.post(quoteRequestsUrl, () =>
  HttpResponse.json({ statusCode: 500, message: 'Internal server error', errors: [] }, { status: 500 }),
)
export const quoteNetworkErrorHandler = http.post(quoteRequestsUrl, () => HttpResponse.error())

/** A filled transport quote request, as the form sends it (spec M1-05 AC-9). */
export const quoteRequestBody: QuoteRequestBody = {
  turnstileToken: 'token',
  website: '',
  requestType: 'transport',
  name: 'Ayesha Khan',
  countryCode: '+92',
  phoneNumber: '300 1234567',
  preferredContact: 'whatsapp',
  city: 'Lahore',
  adults: 2,
  children: 0,
  travelStartDate: '2026-11-20',
  days: 3,
  vehicles: [{ vehicleId: '6b7c8d9e-0f1a-4b2c-8d3e-4f5a6b7c8d94', vehicles: 1 }],
}
