import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { HINA } from './content-creators'
import { pageUrl } from './me'
import { page } from './staff'

type Answer = (request: Request) => Response | Promise<Response>
type HotelDetail = components['schemas']['AdminHotelDetailDto']
type HotelRow = components['schemas']['AdminHotelListItemDto']
type RoomType = components['schemas']['AdminHotelRoomTypeDto']
type Rate = components['schemas']['AdminHotelRateDto']
type DestinationRow = components['schemas']['AdminDestinationListItemDto']
type VendorRow = components['schemas']['VendorListItemDto']

const CHANGED = '2026-11-28T09:30:00.000Z'

export const SKARDU = { id: '5d4c3b2a-1f0e-4d9c-8b7a-6f5e4d3c2b1a', name: 'Skardu', slug: 'skardu' }
export const HUNZA = { id: 'b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e', name: 'Hunza Valley', slug: 'hunza' }

const rate = (overrides: Partial<Rate> & Pick<Rate, 'id' | 'pricePerNight'>): Rate => ({
  costPrice: null,
  validFrom: null,
  validTo: null,
  seasonLabel: null,
  archivedAt: null,
  updatedAt: CHANGED,
  ...overrides,
})

const roomType = (overrides: Partial<RoomType> & Pick<RoomType, 'id' | 'name'>): RoomType => ({
  capacity: 2,
  rates: [],
  archivedAt: null,
  updatedAt: CHANGED,
  ...overrides,
})

/** Karim Hotel Skardu as the super admin reads it, as the mockup `m3-04` shows it (design C rooms). */
export const KARIM_HOTEL: HotelDetail = {
  id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
  slug: 'karim-hotel-skardu',
  name: 'Karim Hotel Skardu',
  address: 'Main Bazaar, near Yadgar Chowk, Skardu',
  starRating: 3,
  destination: SKARDU,
  isPublished: true,
  isPricePublic: true,
  archivedAt: null,
  updatedAt: CHANGED,
  createdBy: HINA,
  createdAt: '2026-11-15T09:30:00.000Z',
  amenities: ['Free Wi-Fi in the lobby', 'Hot water all day'],
  vendor: { id: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f', name: 'Karim Hotel Skardu', code: 'TVN-001' },
  images: [
    { id: 'hi1', url: 'https://turacoventures.vercel.app/images/web/1.jpg', caption: 'In winter', sortOrder: 0 },
    { id: 'hi2', url: 'https://turacoventures.vercel.app/images/web/2.jpg', caption: null, sortOrder: 1 },
  ],
  roomTypes: [
    roomType({
      id: 'rt-deluxe',
      name: 'Deluxe double',
      rates: [
        rate({ id: 'rate-always', pricePerNight: 9500, costPrice: 7000 }),
        rate({
          id: 'rate-summer',
          pricePerNight: 13000,
          costPrice: 10000,
          validFrom: '2026-06-01',
          validTo: '2026-08-31',
          seasonLabel: 'Summer peak',
        }),
      ],
    }),
    roomType({
      id: 'rt-family',
      name: 'Family room',
      capacity: 4,
      rates: [rate({ id: 'rate-family', pricePerNight: 14500, costPrice: 11000 })],
    }),
    roomType({ id: 'rt-twin', name: 'Standard twin' }),
  ],
}

/** The same hotel as every other role reads it: the API leaves the cost price key out. */
export const withoutCost = (hotel: HotelDetail): HotelDetail => ({
  ...hotel,
  roomTypes: hotel.roomTypes.map((type) => ({
    ...type,
    rates: type.rates.map((rate) => {
      const kept = { ...rate }
      delete kept.costPrice
      return kept
    }),
  })),
})

export const hotelRow = (overrides: Partial<HotelRow> & Pick<HotelRow, 'id' | 'name'>): HotelRow => ({
  slug: overrides.name.toLowerCase().replaceAll(' ', '-'),
  address: 'Karimabad',
  starRating: 3,
  destination: HUNZA,
  isPublished: true,
  isPricePublic: true,
  archivedAt: null,
  updatedAt: CHANGED,
  vendor: null,
  coverImageUrl: null,
  roomTypeCount: 1,
  createdBy: HINA,
  ...overrides,
})

/** The mockup's first rows, A to Z as the API sorts them. */
export const hotelRows: HotelRow[] = [
  hotelRow({ id: 'h-apricot', name: 'Apricot Garden Hotel' }),
  hotelRow({ id: 'h-batakundi', name: 'Batakundi Camp Resort', starRating: null }),
  hotelRow({
    id: 'h-kalam',
    name: 'Kalam Valley Cottages',
    starRating: 2,
    isPublished: false,
    isPricePublic: false,
  }),
  hotelRow({
    id: KARIM_HOTEL.id,
    name: KARIM_HOTEL.name,
    destination: SKARDU,
    vendor: KARIM_HOTEL.vendor,
  }),
]

export const archivedHotelRows: HotelRow[] = [
  hotelRow({ id: 'h-old-lake', name: 'Old Lake Hotel', archivedAt: '2026-11-22T09:30:00.000Z' }),
]

function recorded(method: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

const isCount = (request: Request) => new URL(request.url).searchParams.get('pageSize') === '1'
const isArchived = (request: Request) => new URL(request.url).searchParams.get('archived') === 'true'

/** `GET /admin/hotels`: the tab counts get 9 active and 1 archived; the list the mockup rows (or the test's). */
export const hotelListHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/hotels', (request) => {
    if (isCount(request)) return HttpResponse.json(page([], { pageSize: 1, total: isArchived(request) ? 1 : 9 }))
    if (answer) return answer(request)
    if (isArchived(request)) return HttpResponse.json(page(archivedHotelRows, { total: 1 }))
    return HttpResponse.json(page(hotelRows, { total: 9 }))
  })

const destination = (id: string, name: string, isPublished = true) =>
  ({ id, name, isPublished }) as unknown as DestinationRow

/** `GET /admin/destinations` for the Destination chip and picker: Skardu, Hunza and the draft Kumrat. */
export const hotelDestinationsHandler = () =>
  recorded('get', '/api/v1/admin/destinations', () =>
    HttpResponse.json(
      page([
        destination(HUNZA.id, HUNZA.name),
        destination('c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f', 'Kumrat Valley', false),
        destination(SKARDU.id, SKARDU.name),
      ]),
    ),
  )

const vendor = (id: string, name: string, code: string) => ({ id, name, code }) as unknown as VendorRow

/** `GET /admin/vendors?type=hotel` for the Vendor picker. */
export const hotelVendorsHandler = () =>
  recorded('get', '/api/v1/admin/vendors', () =>
    HttpResponse.json(
      page([
        vendor('7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d', 'Hunza Apricot Guest House', 'TVN-004'),
        vendor(KARIM_HOTEL.vendor!.id, KARIM_HOTEL.vendor!.name, 'TVN-001'),
      ]),
    ),
  )

export const hotelDetailHandler = (answer: Answer = () => HttpResponse.json(KARIM_HOTEL)) =>
  recorded('get', '/api/v1/admin/hotels/:id', answer)

export const createHotelHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(
      { ...KARIM_HOTEL, ...((await request.json()) as object), id: 'new-hotel-id', images: [], roomTypes: [] },
      { status: 201 },
    ),
) => recorded('post', '/api/v1/admin/hotels', answer)

export const updateHotelHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...KARIM_HOTEL, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/hotels/:id', answer)

export const archiveHotelHandler = (
  answer: Answer = () => HttpResponse.json({ ...KARIM_HOTEL, archivedAt: '2026-12-05T09:30:00.000Z' }),
) => recorded('delete', '/api/v1/admin/hotels/:id', answer)

export const createRoomTypeHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(roomType({ id: 'rt-new', ...((await request.json()) as { name: string }) }), { status: 201 }),
) => recorded('post', '/api/v1/admin/hotels/:id/room-types', answer)

export const updateRoomTypeHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json({ ...KARIM_HOTEL.roomTypes[0]!, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/room-types/:id', answer)

export const archiveRoomTypeHandler = (
  answer: Answer = () => HttpResponse.json({ ...KARIM_HOTEL.roomTypes[2]!, archivedAt: CHANGED }),
) => recorded('delete', '/api/v1/admin/room-types/:id', answer)

export const createRateHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(rate({ id: 'rate-new', ...((await request.json()) as { pricePerNight: number }) }), {
      status: 201,
    }),
) => recorded('post', '/api/v1/admin/room-types/:id/rates', answer)

export const updateRateHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json({ ...KARIM_HOTEL.roomTypes[0]!.rates[1]!, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/hotel-rates/:id', answer)

export const archiveRateHandler = (
  answer: Answer = () => HttpResponse.json({ ...KARIM_HOTEL.roomTypes[0]!.rates[1]!, archivedAt: CHANGED }),
) => recorded('delete', '/api/v1/admin/hotel-rates/:id', answer)
