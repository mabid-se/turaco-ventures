import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { HINA } from './content-creators'
import { pageUrl } from './me'
import { page } from './staff'

type Answer = (request: Request) => Response | Promise<Response>
type VehicleDetail = components['schemas']['AdminVehicleDetailDto']
type VehicleRow = components['schemas']['AdminVehicleListItemDto']
type Rate = components['schemas']['AdminVehicleRateDto']
type VendorRow = components['schemas']['VendorListItemDto']

const CHANGED = '2026-11-29T09:30:00.000Z'

const rate = (overrides: Partial<Rate> & Pick<Rate, 'id' | 'pricePerDay'>): Rate => ({
  costPrice: null,
  validFrom: null,
  validTo: null,
  seasonLabel: null,
  archivedAt: null,
  updatedAt: CHANGED,
  ...overrides,
})

export const KARIM_PRADO_VENDOR = {
  id: '3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f',
  name: 'Karim Prado Skardu',
  code: 'TVN-003',
}

/** The Toyota Prado as the super admin reads it, as the mockup `m3-05` shows it. */
export const PRADO: VehicleDetail = {
  id: '9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b',
  slug: 'toyota-prado',
  name: 'Toyota Prado',
  type: 'jeep',
  capacity: 6,
  isPublished: true,
  isPricePublic: true,
  archivedAt: null,
  updatedAt: CHANGED,
  createdBy: HINA,
  createdAt: '2026-11-15T09:30:00.000Z',
  description: 'A Toyota Prado with an experienced local driver for Skardu, Deosai and Shigar.',
  features: ['Air conditioning', 'Luggage carrier on the roof'],
  vendor: KARIM_PRADO_VENDOR,
  images: [
    {
      id: 'vi1',
      url: 'https://turacoventures.vercel.app/images/web/1.jpg',
      caption: 'Toyota Prado at Shangrila Lake',
      sortOrder: 0,
    },
    {
      id: 'vi2',
      url: 'https://turacoventures.vercel.app/images/web/2.jpg',
      caption: 'On the road to Deosai',
      sortOrder: 1,
    },
    { id: 'vi3', url: 'https://turacoventures.vercel.app/images/web/3.jpg', caption: null, sortOrder: 2 },
  ],
  rates: [
    rate({ id: 'vr-always', pricePerDay: 18000, costPrice: 14000 }),
    rate({
      id: 'vr-summer',
      pricePerDay: 22000,
      costPrice: 17000,
      validFrom: '2027-06-01',
      validTo: '2027-08-31',
      seasonLabel: 'Summer peak',
    }),
  ],
}

/** The same vehicle as every other role reads it: the API leaves the cost price key out. */
export const withoutVehicleCost = (vehicle: VehicleDetail): VehicleDetail => ({
  ...vehicle,
  rates: vehicle.rates.map((rate) => {
    const kept = { ...rate }
    delete kept.costPrice
    return kept
  }),
})

export const vehicleRow = (overrides: Partial<VehicleRow> & Pick<VehicleRow, 'id' | 'name'>): VehicleRow => ({
  slug: overrides.name.toLowerCase().replaceAll(' ', '-'),
  type: 'car',
  capacity: 4,
  isPublished: true,
  isPricePublic: true,
  archivedAt: null,
  updatedAt: CHANGED,
  vendor: null,
  coverImageUrl: null,
  rateCount: 1,
  createdBy: HINA,
  ...overrides,
})

/** The mockup's rows, A to Z as the API sorts them. */
export const vehicleRows: VehicleRow[] = [
  vehicleRow({ id: 'v-civic', name: 'Honda Civic' }),
  vehicleRow({
    id: 'v-hiace',
    name: 'Toyota Hiace',
    type: 'van',
    capacity: 14,
    vendor: { id: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', name: 'Margalla Coaster Service', code: 'TVN-004' },
  }),
  vehicleRow({
    id: PRADO.id,
    name: PRADO.name,
    type: 'jeep',
    capacity: 6,
    vendor: KARIM_PRADO_VENDOR,
  }),
  vehicleRow({
    id: 'v-yutong',
    name: 'Yutong bus',
    type: 'bus',
    capacity: 45,
    isPublished: false,
    isPricePublic: false,
  }),
]

export const archivedVehicleRows: VehicleRow[] = [
  vehicleRow({ id: 'v-bolan', name: 'Suzuki Bolan', type: 'van', archivedAt: '2026-11-23T09:30:00.000Z' }),
]

function recorded(method: 'get' | 'post' | 'patch' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

const isCount = (request: Request) => new URL(request.url).searchParams.get('pageSize') === '1'
const isArchived = (request: Request) => new URL(request.url).searchParams.get('archived') === 'true'

/** `GET /admin/vehicles`: the tab counts get 6 active and 1 archived; the list the mockup rows (or the test's). */
export const vehicleListHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/vehicles', (request) => {
    if (isCount(request)) return HttpResponse.json(page([], { pageSize: 1, total: isArchived(request) ? 1 : 6 }))
    if (answer) return answer(request)
    if (isArchived(request)) return HttpResponse.json(page(archivedVehicleRows, { total: 1 }))
    return HttpResponse.json(page(vehicleRows, { total: 6 }))
  })

const vendor = (id: string, name: string, code: string) => ({ id, name, code }) as unknown as VendorRow

/** `GET /admin/vendors?type=transport` for the Vendor picker. */
export const vehicleVendorsHandler = () =>
  recorded('get', '/api/v1/admin/vendors', () =>
    HttpResponse.json(
      page([
        vendor(KARIM_PRADO_VENDOR.id, KARIM_PRADO_VENDOR.name, KARIM_PRADO_VENDOR.code),
        vendor('a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'Margalla Coaster Service', 'TVN-005'),
      ]),
    ),
  )

export const vehicleDetailHandler = (answer: Answer = () => HttpResponse.json(PRADO)) =>
  recorded('get', '/api/v1/admin/vehicles/:id', answer)

export const createVehicleHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(
      { ...PRADO, ...((await request.json()) as object), id: 'new-vehicle-id', images: [], rates: [] },
      { status: 201 },
    ),
) => recorded('post', '/api/v1/admin/vehicles', answer)

export const updateVehicleHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...PRADO, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/vehicles/:id', answer)

export const archiveVehicleHandler = (
  answer: Answer = () => HttpResponse.json({ ...PRADO, archivedAt: '2026-12-05T09:30:00.000Z' }),
) => recorded('delete', '/api/v1/admin/vehicles/:id', answer)

export const createVehicleRateHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(rate({ id: 'vr-new', ...((await request.json()) as { pricePerDay: number }) }), {
      status: 201,
    }),
) => recorded('post', '/api/v1/admin/vehicles/:id/rates', answer)

export const updateVehicleRateHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...PRADO.rates[1]!, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/vehicle-rates/:id', answer)

export const archiveVehicleRateHandler = (
  answer: Answer = () => HttpResponse.json({ ...PRADO.rates[1]!, archivedAt: CHANGED }),
) => recorded('delete', '/api/v1/admin/vehicle-rates/:id', answer)
