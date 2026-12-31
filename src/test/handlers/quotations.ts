import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { server } from '../msw/server'
import { hotelDetailHandler, hotelListHandler, KARIM_HOTEL } from './admin-hotels'
import { NARAN_TRIP, tripDetailHandler, tripListHandler } from './admin-trips'
import { PRADO, vehicleListHandler } from './admin-vehicles'
import { LEAD_ID, leadDetail, leadHandler } from './lead-detail'
import { pageUrl } from './me'
import { NO_PLAN, savedPlan, tripPlan } from './quotation-plans'
import { previewOf } from './quotation-pricing'
import { page } from './staff'

export { previewOf, savedPlan, tripPlan }

type Schemas = components['schemas']
type Detail = Schemas['QuotationDetailDto']
type Row = Schemas['QuotationListItemDto']
type Item = Schemas['QuotationItemDto']
type ItemBody = Schemas['QuotationItemInputDto']
export type Answer = (request: Request) => Response | Promise<Response>

export const QUOTATION_ID = '0f1e2d3c-4b5a-4968-8776-655443322110'
export const NEW_QUOTATION_ID = '1f2e3d4c-5b6a-4a79-8887-766554433221'

/**
 * The lead of the builder tests: lead TV 2611.58 asking for the Naran trip on its May 6th, 2027 departure, a Deluxe
 * double at Karim Hotel Skardu and a Toyota Prado, so every choice is in the pickers' lists.
 */
export const quotationLead = (overrides: Parameters<typeof leadDetail>[0] = {}) => {
  const lead = leadDetail()
  return leadDetail({
    trip: { id: NARAN_TRIP.id, title: NARAN_TRIP.title, slug: NARAN_TRIP.slug },
    departure: { id: 'd-next', startDate: '2027-05-06' },
    travelStartDate: '2027-05-06',
    travelEndDate: '2027-05-10',
    items: [
      {
        ...lead.items[0]!,
        hotel: { id: KARIM_HOTEL.id, name: KARIM_HOTEL.name, slug: KARIM_HOTEL.slug },
        roomType: { id: 'rt-deluxe', name: 'Deluxe double' },
      },
      { ...lead.items[1]!, vehicle: { id: PRADO.id, name: PRADO.name, slug: PRADO.slug } },
    ],
    ...overrides,
  })
}

const item = (overrides: Partial<Item> & Pick<Item, 'id' | 'kind' | 'description' | 'position'>): Item => ({
  quantity: 1,
  unitPrice: 0,
  lineTotal: 0,
  choices: null,
  ...overrides,
})

/** Draft QT-2026-0014 for the test lead: a split trip, a hotel at a typed price and a vehicle at the rate. */
export const draftQuotation = (overrides: Partial<Detail> = {}): Detail => ({
  id: QUOTATION_ID,
  number: 'QT-2026-0014',
  status: 'draft',
  type: 'trip',
  lead: { id: LEAD_ID, leadNumber: 'TV 2611.58', name: 'Hamza Iqbal', phone: '+923014567890' },
  createdBy: { id: '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d', name: 'Ayesha Khan', image: null },
  travelStartDate: '2027-05-06',
  validUntil: '2026-12-15',
  notes: null,
  ...NO_PLAN,
  sentAt: null,
  decidedAt: null,
  shareUrl: null,
  subtotal: 262000,
  discount: 0,
  total: 262000,
  items: [
    item({
      id: 'qi-adults',
      kind: 'trip',
      position: 0,
      description: 'Naran, Kaghan & Babusar Top (adults)',
      quantity: 2,
      unitPrice: 45000,
      lineTotal: 90000,
      choices: {
        kind: 'trip',
        tripId: NARAN_TRIP.id,
        departureId: 'd-next',
        adults: 2,
        children: 1,
        childUnitPrice: 30000,
      },
    }),
    item({
      id: 'qi-children',
      kind: 'trip',
      position: 1,
      description: 'Naran, Kaghan & Babusar Top (children)',
      unitPrice: 30000,
      lineTotal: 30000,
    }),
    item({
      id: 'qi-hotel',
      kind: 'hotel',
      position: 2,
      description: 'Karim Hotel Skardu - Deluxe double',
      quantity: 8,
      unitPrice: 6500,
      lineTotal: 52000,
      choices: { kind: 'hotel', roomTypeId: 'rt-deluxe', rooms: 2, nights: 4, unitPrice: 6500 },
    }),
    item({
      id: 'qi-vehicle',
      kind: 'vehicle',
      position: 3,
      description: 'Toyota Prado',
      quantity: 5,
      unitPrice: 18000,
      lineTotal: 90000,
      choices: { kind: 'vehicle', vehicleId: PRADO.id, vehicles: 1, days: 5 },
    }),
  ],
  createdAt: '2026-12-08T09:30:00.000Z',
  updatedAt: '2026-12-08T09:30:00.000Z',
  ...overrides,
})

export const quotationRow = (overrides: Partial<Row> & Pick<Row, 'id' | 'number'>): Row => ({
  lead: { id: LEAD_ID, leadNumber: 'TV 2611.58', name: 'Hamza Iqbal' },
  type: 'trip',
  status: 'draft',
  total: 186500,
  validUntil: '2026-12-01',
  createdAt: '2026-11-24T09:30:00.000Z',
  ...overrides,
})

/** The `m2-10` Quotations card: a draft and a sent quotation, newest first. */
export const leadQuotationRows: Row[] = [
  quotationRow({ id: QUOTATION_ID, number: 'QT-2026-0014' }),
  quotationRow({
    id: 'a9b8c7d6-e5f4-4a3b-9c2d-1e0f9a8b7c6d',
    number: 'QT-2026-0012',
    status: 'sent',
    total: 172000,
    validUntil: '2026-11-24',
    createdAt: '2026-11-17T09:30:00.000Z',
  }),
]

export function recorded(method: 'get' | 'post' | 'patch', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** `GET /admin/quotations`: by default the lead's two quotations. */
export const listQuotationsHandler = (answer: Answer = () => HttpResponse.json(page(leadQuotationRows))) =>
  recorded('get', '/api/v1/admin/quotations', answer)

/** `POST /admin/quotations/preview`: priced as `previewOf` does. */
export const previewQuotationHandler = (
  answer: Answer = async (request) => HttpResponse.json(previewOf((await request.json()) as { items: ItemBody[] })),
) => recorded('post', '/api/v1/admin/quotations/preview', answer)

/** `GET /admin/trips/:id/quotation-plan`: the Naran trip as a plan. */
export const tripPlanHandler = (answer: Answer = () => HttpResponse.json(tripPlan)) =>
  recorded('get', '/api/v1/admin/trips/:id/quotation-plan', answer)

/** `POST /admin/quotations`: draft QT-2026-0015 with the sent details. */
export const createQuotationHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as { type: Detail['type']; discount: number; items: ItemBody[] }
    return HttpResponse.json(
      draftQuotation({ id: NEW_QUOTATION_ID, number: 'QT-2026-0015', type: body.type, discount: body.discount }),
      { status: 201 },
    )
  },
) => recorded('post', '/api/v1/admin/quotations', answer)

/** `GET /admin/quotations/:id`: the draft. */
export const quotationHandler = (answer: Answer = () => HttpResponse.json(draftQuotation())) =>
  recorded('get', '/api/v1/admin/quotations/:id', answer)

/** `PATCH /admin/quotations/:id`: the draft with the sent discount, notes and plan. */
export const updateQuotationHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as Partial<Detail>
    return HttpResponse.json(
      draftQuotation({
        ...('discount' in body && { discount: body.discount }),
        ...('notes' in body && { notes: body.notes }),
        ...Object.fromEntries(Object.entries(body).filter(([key]) => key in NO_PLAN)),
      }),
    )
  },
) => recorded('patch', '/api/v1/admin/quotations/:id', answer)

type Recorded = { handler: ReturnType<typeof http.get>; requests: Request[] }

/**
 * Everything the builder asks for (spec M4-03): the lead, the three pickers' lists, a picked trip and hotel, and the
 * preview, create and update answers. Pass a recorded handler to replace one; `use()` registers them all.
 */
export function builderHandlers(overrides: Partial<Record<BuilderCall, Recorded>> = {}) {
  const calls: Record<BuilderCall, Recorded> = {
    lead: leadHandler(() => HttpResponse.json(quotationLead())),
    trips: tripListHandler(),
    hotels: hotelListHandler(),
    vehicles: vehicleListHandler(),
    trip: tripDetailHandler(),
    hotel: hotelDetailHandler(),
    preview: previewQuotationHandler(),
    plan: tripPlanHandler(),
    create: createQuotationHandler(),
    quotation: quotationHandler(),
    update: updateQuotationHandler(),
    ...overrides,
  }
  return { ...calls, use: () => server.use(...Object.values(calls).map((call) => call.handler)) }
}

type BuilderCall =
  'lead' | 'trips' | 'hotels' | 'vehicles' | 'trip' | 'hotel' | 'preview' | 'plan' | 'create' | 'quotation' | 'update'
