import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, recorded } from './admin-trips'
import { RUN_ID, RUN_NUMBER, spend } from './trip-runs'

// The trip runs report and its CSV (spec M6-06, mockup `m6-04`; API M6-06). Each handler records its requests.

type Schemas = components['schemas']
type Report = Schemas['TripRunsReportDto']
type Row = Schemas['TripRunsReportRowDto']

const row = (overrides: Partial<Row> & Pick<Row, 'id' | 'title'>): Row => ({
  number: 'TR-2026-0001',
  status: 'planned',
  startDate: '2026-12-01',
  endDate: '2026-12-01',
  customerName: '',
  expected: null,
  received: 0,
  balanceDue: null,
  spent: 0,
  profit: 0,
  expectedProfit: null,
  ...overrides,
})

/** The mockup's four December runs, oldest start first: two with a quotation, one at a loss. */
export const reportRows: Row[] = [
  row({
    id: 'run-beaconhouse',
    title: 'Beaconhouse Johar Town, Murree study tour',
    status: 'completed',
    startDate: '2026-12-02',
    endDate: '2026-12-04',
    customerName: 'Beaconhouse Johar Town, Class 8',
    received: 380000,
    spent: 291400,
    profit: 88600,
  }),
  row({
    id: RUN_ID,
    number: RUN_NUMBER,
    title: 'Hunza and Skardu family trip',
    status: 'ongoing',
    startDate: '2026-12-06',
    endDate: '2026-12-11',
    customerName: 'Farhan Malik',
    expected: 486000,
    received: 300000,
    balanceDue: 186000,
    spent: 214350,
    profit: 85650,
    expectedProfit: 271650,
  }),
  row({
    id: 'run-murree',
    title: 'Murree & Nathia Gali winter getaway (Amna Siddiqui)',
    startDate: '2026-12-18',
    endDate: '2026-12-20',
    customerName: 'Amna Siddiqui',
    expected: 96000,
    received: 30000,
    balanceDue: 66000,
    profit: 30000,
    expectedProfit: 96000,
  }),
  row({
    id: 'run-attabad',
    title: 'Hunza & Attabad Lake in winter, December 24th',
    startDate: '2026-12-24',
    endDate: '2026-12-28',
    customerName: 'Winter group, December 24th',
    spent: 25000,
    profit: -25000,
  }),
]

/** `GET /admin/reports/trip-runs` for December 2026: the mockup's rows, totals and categories. */
export const tripRunsReport = (overrides: Partial<Report> = {}): Report => ({
  from: '2026-12-01',
  to: '2026-12-31',
  data: reportRows,
  totals: {
    runCount: 4,
    expected: 582000,
    received: 710000,
    balanceDue: 252000,
    spent: 530750,
    profit: 179250,
    expectedProfit: 367650,
  },
  spentByCategory: [
    spend('Vehicle rent', 174000, 5),
    spend('Accommodation', 173000, 9),
    spend('Meals', 120050, 10),
    spend('Fuel', 28400, 5),
    spend('Entry tickets', 27800, 4),
    spend('Activities', 4500, 1),
    spend('Toll', 1600, 1),
    spend('Porter', 1400, 1, false),
  ],
  ...overrides,
})

/** No run starts in the range (API M6-06 AC-6): no rows, every total 0. */
export const emptyReport = (): Report =>
  tripRunsReport({
    data: [],
    spentByCategory: [],
    totals: { runCount: 0, expected: 0, received: 0, balanceDue: 0, spent: 0, profit: 0, expectedProfit: 0 },
  })

export const tripRunsReportHandler = (answer: Answer = () => HttpResponse.json(tripRunsReport())) =>
  recorded('get', '/api/v1/admin/reports/trip-runs', answer)

/** `GET /admin/reports/trip-runs.csv`: a header line and a Total line. */
export const tripRunsReportCsvHandler = (
  answer: Answer = () =>
    new HttpResponse(new Blob(['Start date,End date\nTotal'], { type: 'text/csv' }), {
      headers: { 'Content-Type': 'text/csv' },
    }),
) => recorded('get', '/api/v1/admin/reports/trip-runs.csv', answer)
