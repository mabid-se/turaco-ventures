import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import type { VendorDetail, VendorRow } from '@/lib/vendors'
import { pageUrl } from './me'
import { page } from './staff'

type Answer = (request: Request) => Response | Promise<Response>

/** Karim Hotel Skardu, as the mockup `m3-02` shows it. */
export const KARIM: VendorDetail = {
  id: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
  code: 'TVN-001',
  name: 'Karim Hotel Skardu',
  types: ['hotel', 'restaurant'],
  contactPerson: 'Karim Baig',
  phone: '+923001234567',
  secondaryContactName: 'Abbas Baig',
  secondaryPhone: '+923451234567',
  city: 'Skardu',
  address: 'Main Bazaar, near Yadgar Chowk, Skardu',
  notes: 'Prefers WhatsApp.',
  hotels: [{ id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d', name: 'Karim Hotel Skardu', slug: 'karim-hotel-skardu' }],
  vehicles: [],
  archivedAt: null,
  createdAt: '2026-11-15T09:30:00.000Z',
  updatedAt: '2026-11-28T09:30:00.000Z',
}

const row = (vendor: VendorDetail): VendorRow => ({
  id: vendor.id,
  code: vendor.code,
  name: vendor.name,
  types: vendor.types,
  contactPerson: vendor.contactPerson,
  phone: vendor.phone,
  city: vendor.city,
  archivedAt: vendor.archivedAt,
  updatedAt: vendor.updatedAt,
})

/** The first rows of the mockup `m3-01`, A to Z as the API sorts them. */
export const vendorRows: VendorRow[] = [
  {
    ...row(KARIM),
    id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
    code: 'TVN-009',
    name: 'Baltoro Porters Group',
    types: ['guide', 'porter'],
    contactPerson: 'Ghulam Mehdi',
    phone: '+923558877665',
  },
  row(KARIM),
  {
    ...row(KARIM),
    id: '3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f',
    code: 'TVN-003',
    name: 'Karim Prado Skardu',
    types: ['transport'],
  },
]

export const archivedRows: VendorRow[] = [
  {
    ...row(KARIM),
    id: '4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f8a',
    code: 'TVN-011',
    name: 'Kalam Valley Tours',
    types: ['tour_operator'],
    city: 'Swat',
    archivedAt: '2026-11-20T09:30:00.000Z',
  },
]

/** Records a clone of each request, so a test can read its query or body after the answer. */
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

/**
 * Answers `GET /api/v1/admin/vendors`. The tab counts (`pageSize=1`) get 42 active and 2 archived; the list gets the
 * mockup's rows with a total of 42 (or the archived rows), unless the test answers itself.
 */
export const vendorListHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/vendors', (request) => {
    if (isCount(request)) return HttpResponse.json(page([], { pageSize: 1, total: isArchived(request) ? 2 : 42 }))
    if (answer) return answer(request)
    if (isArchived(request)) return HttpResponse.json(page(archivedRows, { total: 2 }))
    return HttpResponse.json(page(vendorRows, { total: 42 }))
  })

/** Answers `GET /api/v1/admin/vendors/:id` with Karim Hotel Skardu. */
export const vendorDetailHandler = (answer: Answer = () => HttpResponse.json(KARIM)) =>
  recorded('get', '/api/v1/admin/vendors/:id', answer)

/** Answers `POST /api/v1/admin/vendors` with the new vendor TVN-043. */
export const createVendorHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(
      { ...KARIM, ...((await request.json()) as object), id: 'new-vendor-id', code: 'TVN-043', hotels: [] },
      { status: 201 },
    ),
) => recorded('post', '/api/v1/admin/vendors', answer)

/** Answers `PATCH /api/v1/admin/vendors/:id` with Karim and the sent change applied. */
export const updateVendorHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...KARIM, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/vendors/:id', answer)

/** Answers `DELETE /api/v1/admin/vendors/:id` with the vendor archived. */
export const archiveVendorHandler = (
  answer: Answer = () => HttpResponse.json({ ...KARIM, archivedAt: '2026-12-03T09:30:00.000Z' }),
) => recorded('delete', '/api/v1/admin/vendors/:id', answer)

type HotelRow = components['schemas']['AdminHotelListItemDto']
type VehicleRow = components['schemas']['AdminVehicleListItemDto']
type BankAccountRow = components['schemas']['VendorBankAccountDto']

const hotelRow = (overrides: Partial<HotelRow> & Pick<HotelRow, 'id' | 'name'>): HotelRow => ({
  slug: overrides.name.toLowerCase().replaceAll(' ', '-'),
  address: 'Main road',
  starRating: null,
  destination: { id: 'd-hunza', name: 'Hunza Valley', slug: 'hunza' },
  isPublished: true,
  isPricePublic: true,
  archivedAt: null,
  updatedAt: '2026-11-28T09:30:00.000Z',
  vendor: null,
  coverImageUrl: null,
  roomTypeCount: 1,
  createdBy: null,
  ...overrides,
})

/** The mockup's "Link a hotel" list: Karim's own hotel, one free and one linked to Hunza Apricot Guest House. */
export const hotelRows: HotelRow[] = [
  hotelRow({ id: 'h-apricot', name: 'Apricot Garden Hotel' }),
  hotelRow({
    id: 'h-attabad',
    name: 'Attabad Lakeside Huts',
    vendor: { id: 'v-apricot', name: 'Hunza Apricot Guest House', code: 'TVN-002' },
  }),
  hotelRow({
    id: KARIM.hotels[0]!.id,
    name: 'Karim Hotel Skardu',
    destination: { id: 'd-skardu', name: 'Skardu', slug: 'skardu' },
    vendor: { id: KARIM.id, name: KARIM.name, code: KARIM.code },
  }),
]

const vehicleRow = (overrides: Partial<VehicleRow> & Pick<VehicleRow, 'id' | 'name'>): VehicleRow => ({
  slug: overrides.name.toLowerCase().replaceAll(' ', '-'),
  type: 'jeep',
  capacity: 6,
  isPublished: true,
  isPricePublic: true,
  archivedAt: null,
  updatedAt: '2026-11-28T09:30:00.000Z',
  vendor: null,
  coverImageUrl: null,
  rateCount: 1,
  createdBy: null,
  ...overrides,
})

export const vehicleRows: VehicleRow[] = [
  vehicleRow({ id: 'c-prado', name: 'Toyota Prado' }),
  vehicleRow({ id: 'c-hiace', name: 'Toyota Hiace', type: 'van', capacity: 12 }),
]

/** Answers `GET /api/v1/admin/hotels` with the "Link a hotel" rows. */
export const hotelOptionsHandler = (answer: Answer = () => HttpResponse.json(page(hotelRows, { total: 3 }))) =>
  recorded('get', '/api/v1/admin/hotels', answer)

/** Answers `GET /api/v1/admin/vehicles` with the "Link a vehicle" rows. */
export const vehicleOptionsHandler = (answer: Answer = () => HttpResponse.json(page(vehicleRows, { total: 2 }))) =>
  recorded('get', '/api/v1/admin/vehicles', answer)

/** Answers `PATCH /api/v1/admin/hotels/:id` (link or unlink); the web reads nothing from the answer. */
export const updateHotelHandler = (answer: Answer = () => HttpResponse.json({ id: 'hotel' })) =>
  recorded('patch', '/api/v1/admin/hotels/:id', answer)

/** Answers `PATCH /api/v1/admin/vehicles/:id` (link or unlink). */
export const updateVehicleHandler = (answer: Answer = () => HttpResponse.json({ id: 'vehicle' })) =>
  recorded('patch', '/api/v1/admin/vehicles/:id', answer)

/** Karim's accounts, as the mockup `m3-02` lists them. */
export const karimAccounts: BankAccountRow[] = [
  {
    id: '7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d',
    bankName: 'Meezan Bank',
    accountTitle: 'Karim Baig',
    accountNumber: 'PK36MEZN0001234567890123',
    branch: 'Skardu Main Bazaar',
    notes: null,
  },
  {
    id: '8b9c0d1e-2f3a-4b4c-9d5e-6f7a8b9c0d1e',
    bankName: 'JazzCash',
    accountTitle: 'Karim Baig',
    accountNumber: '03001234567',
    branch: null,
    notes: 'For small payments on the trip',
  },
]

/** Answers `GET /api/v1/admin/vendors/:id/bank-accounts` with Karim's two accounts. */
export const bankAccountsHandler = (answer: Answer = () => HttpResponse.json({ data: karimAccounts })) =>
  recorded('get', '/api/v1/admin/vendors/:id/bank-accounts', answer)

/** Answers `PUT /api/v1/admin/vendors/:id/bank-accounts` with the sent list, new rows given ids. */
export const saveBankAccountsHandler = (
  answer: Answer = async (request) => {
    const { bankAccounts } = (await request.json()) as { bankAccounts: Partial<BankAccountRow>[] }
    const data = bankAccounts.map((row, index) => ({
      branch: null,
      notes: null,
      ...row,
      id: row.id ?? `new-account-${index}`,
    }))
    return HttpResponse.json({ data })
  },
) => recorded('put', '/api/v1/admin/vendors/:id/bank-accounts', answer)
