import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, NARAN_TRIP, recorded } from './admin-trips'
import { page } from './staff'

type Schemas = components['schemas']
type Run = Schemas['TripRunDto']
type Quotation = Schemas['QuotationDetailDto']
type QuotationRow = Schemas['QuotationListItemDto']
type Summary = Schemas['TripRunSummaryDto']

export const RUN_ID = '5d1c2b3a-4f5e-4a6b-8c7d-9e0f1a2b3c4d'
export const NEW_RUN_ID = '6e2d3c4b-5a6f-4b7c-9d8e-0f1a2b3c4d5e'
export const ACCEPTED_QUOTATION_ID = '7f3e4d5c-6b7a-4c8d-8e9f-1a2b3c4d5e6f'
const USMAN = { id: '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d', name: 'Usman Tariq', image: null }
const CREATED = '2026-11-28T09:00:00.000Z'

/** The operations people of mockup `m6-02` (spec M6-09): Sara Malik was deactivated after she was put on the run. */
export const DANISH = { id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f', name: 'Danish Butt', image: null }
export const KAMRAN = { id: '2d3e4f5a-6b7c-4d8e-9f0a-1b2c3d4e5f6a', name: 'Kamran Shah', image: null }
export const NADIA = { id: '3e4f5a6b-7c8d-4e9f-8a1b-2c3d4e5f6a7b', name: 'Nadia Hussain', image: null }
export const SARA = { id: '4f5a6b7c-8d9e-4f0a-9b2c-3d4e5f6a7b8c', name: 'Sara Malik', image: null }
const onRun = (person: typeof USMAN, active = true) => ({ ...person, active })
/** Everyone the staff options list (active operations, A to Z) and the replace answer know. */
const STAFF_OPTIONS = [DANISH, KAMRAN, NADIA, USMAN]
const PEOPLE = [...STAFF_OPTIONS, SARA]

export const tripRun = (overrides: Partial<Run> = {}): Run => ({
  id: RUN_ID,
  title: 'Hunza and Skardu family trip',
  startDate: '2026-12-06',
  endDate: '2026-12-11',
  status: 'ongoing',
  customerName: 'Farhan Malik',
  peopleCount: 6,
  notes: 'Jeep from Skardu booked for the Deosai day.',
  trip: null,
  departure: null,
  quotation: { id: 'q-31', number: 'QT-2026-0031' },
  customer: { id: 'c-farhan', name: 'Farhan Malik' },
  createdBy: USMAN,
  staff: [onRun(NADIA), onRun(SARA, false), onRun(USMAN)],
  createdAt: CREATED,
  updatedAt: CREATED,
  ...overrides,
})

/** The mockup's rows, latest start first as the API sorts them. */
export const tripRunRows: Run[] = [
  tripRun({
    id: 'run-skardu',
    title: 'Skardu & Shangrila (Usman Tariq)',
    startDate: '2027-03-20',
    endDate: '2027-03-25',
    status: 'planned',
    customerName: 'Usman Tariq',
    peopleCount: 5,
    quotation: { id: 'q-10', number: 'QT-2026-0010' },
    staff: [onRun(KAMRAN)],
  }),
  tripRun({
    id: 'run-malam',
    title: 'Malam Jabba team retreat',
    startDate: '2027-01-15',
    endDate: '2027-01-17',
    status: 'planned',
    customerName: 'Systems Ltd, HR team',
    peopleCount: 22,
    quotation: null,
    customer: null,
    staff: [],
  }),
  tripRun({
    id: 'run-hunza-winter',
    title: 'Hunza & Attabad Lake in winter, December 24th',
    startDate: '2026-12-24',
    endDate: '2026-12-28',
    status: 'planned',
    customerName: 'Winter group, December 24th',
    peopleCount: 14,
    quotation: null,
    customer: null,
    departure: { id: 'd-dec-24', startDate: '2026-12-24' },
    staff: [onRun(DANISH), onRun(KAMRAN), onRun(NADIA), onRun(USMAN)],
  }),
  tripRun(),
]

export const tripRunListHandler = (answer: Answer = () => HttpResponse.json(page(tripRunRows))) =>
  recorded('get', '/api/v1/admin/trip-runs', answer)

export const tripRunHandler = (answer: Answer = () => HttpResponse.json(tripRun())) =>
  recorded('get', '/api/v1/admin/trip-runs/:id', answer)

/** `POST /admin/trip-runs`: a planned run with the sent details. */
export const createTripRunHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as Partial<Run>
    return HttpResponse.json(tripRun({ ...body, id: NEW_RUN_ID, status: 'planned', quotation: null }), { status: 201 })
  },
) => recorded('post', '/api/v1/admin/trip-runs', answer)

/** `PATCH /admin/trip-runs/:id`: the run with the sent changes. */
export const updateTripRunHandler = (
  answer: Answer = async (request) => HttpResponse.json(tripRun((await request.json()) as Partial<Run>)),
) => recorded('patch', '/api/v1/admin/trip-runs/:id', answer)

/** `GET /admin/trip-runs/staff-options` (API M6-01b AC-7): the active operations people, A to Z. */
export const staffOptionsHandler = (answer: Answer = () => HttpResponse.json({ data: STAFF_OPTIONS })) =>
  recorded('get', '/api/v1/admin/trip-runs/staff-options', answer)

/** `PUT /admin/trip-runs/:id/staff` (API M6-01b AC-1, AC-2): the run with the sent people, A to Z; Sara stays inactive. */
export const replaceStaffHandler = (
  answer: Answer = async (request) => {
    const { userIds } = (await request.json()) as { userIds: string[] }
    const staff = PEOPLE.filter((person) => userIds.includes(person.id))
      .map((person) => onRun(person, person !== SARA))
      .sort((a, b) => a.name.localeCompare(b.name))
    return HttpResponse.json(tripRun({ staff }))
  },
) => recorded('put', '/api/v1/admin/trip-runs/:id/staff', answer)

export const archiveTripRunHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/admin/trip-runs/:id', answer)

export const spend = (name: string, amount: number, count: number, isActive = true) => ({
  category: { id: `cat-${name.toLowerCase().replace(' ', '-')}`, name, isActive },
  amount,
  count,
})

/** `GET /admin/trip-runs/:id/summary` (spec M6-02, mockup `m6-02` Overview): the mockup's figures, highest first. */
export const tripRunSummary = (overrides: Partial<Summary> = {}): Summary => ({
  tripRun: {
    id: RUN_ID,
    title: 'Hunza and Skardu family trip',
    status: 'ongoing',
    startDate: '2026-12-06',
    endDate: '2026-12-11',
    customerName: 'Farhan Malik',
    peopleCount: 6,
  },
  expected: 486000,
  received: 300000,
  balanceDue: 186000,
  paymentCount: 2,
  spent: 214350,
  expenseCount: 23,
  profit: 85650,
  expectedProfit: 271650,
  spentByCategory: [
    spend('Accommodation', 96000, 6),
    spend('Vehicle rent', 54000, 3),
    spend('Fuel', 28400, 5),
    spend('Meals', 21650, 4),
    spend('Entry tickets', 6800, 2),
    spend('Activities', 4500, 1),
    spend('Toll', 1600, 1),
    spend('Porter', 1400, 1, false),
  ],
  ...overrides,
})

/** Operations' summary (API M6-05 AC-7): spending only, every payment figure and both profits null. */
export const operationsSummary = (): Summary =>
  tripRunSummary({
    expected: null,
    received: null,
    balanceDue: null,
    paymentCount: null,
    profit: null,
    expectedProfit: null,
  })

export const tripRunSummaryHandler = (answer: Answer = () => HttpResponse.json(tripRunSummary())) =>
  recorded('get', '/api/v1/admin/trip-runs/:id/summary', answer)

/** The API's error body, as `apiRequest` reads it. */
export const apiFailure = (status: number, message: string, errors: { field: string; message: string }[] = []) =>
  HttpResponse.json({ statusCode: status, message, errors }, { status })

const quotationRow = (overrides: Partial<QuotationRow> & Pick<QuotationRow, 'id' | 'number'>): QuotationRow => ({
  lead: { id: 'l-sana', leadNumber: 'TV 2612.7', name: 'Sana Malik' },
  type: 'trip',
  status: 'accepted',
  total: 248000,
  validUntil: '2026-12-31',
  createdAt: CREATED,
  ...overrides,
})

/** `GET /admin/quotations?status=accepted`: the quotation picker. */
export const acceptedQuotationsHandler = () =>
  recorded('get', '/api/v1/admin/quotations', () =>
    HttpResponse.json(
      page([
        quotationRow({ id: ACCEPTED_QUOTATION_ID, number: 'QT-2026-0034' }),
        quotationRow({
          id: 'q-33',
          number: 'QT-2026-0033',
          type: 'custom',
          total: 156000,
          lead: { id: 'l-k', leadNumber: 'TV 2612.3', name: 'Kamran Javed' },
        }),
      ]),
    ),
  )

/** `GET /admin/quotations/:id`: QT-2026-0034 with a Naran trip line for 2 adults and 1 child, from May 6th, 2027. */
export const acceptedQuotationHandler = () =>
  recorded('get', '/api/v1/admin/quotations/:id', () =>
    HttpResponse.json({
      id: ACCEPTED_QUOTATION_ID,
      number: 'QT-2026-0034',
      status: 'accepted',
      type: 'trip',
      lead: { id: 'l-sana', leadNumber: 'TV 2612.7', name: 'Sana Malik', phone: '+923001234567' },
      travelStartDate: '2027-05-06',
      items: [
        {
          id: 'qi-1',
          kind: 'trip',
          position: 0,
          description: NARAN_TRIP.title,
          quantity: 3,
          unitPrice: 16500,
          lineTotal: 49500,
          choices: { kind: 'trip', tripId: NARAN_TRIP.id, adults: 2, children: 1 },
        },
      ],
    } as unknown as Quotation),
  )
