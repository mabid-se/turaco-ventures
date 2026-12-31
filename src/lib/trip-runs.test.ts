import { describe, expect, it } from 'vitest'

import type { components } from '@/lib/api/generated/schema'
import {
  createTripRunBody,
  fillFromDeparture,
  fillFromQuotation,
  firstTripLine,
  NEXT_STATUSES,
  spendBarStep,
  startedFrom,
  startedFromNote,
  TRIP_RUN_STATUS_ITEMS,
  tripRunChanges,
  tripRunDates,
  tripRunDefaults,
  tripRunPresets,
  type TripRunFormInput,
  tripRunSchema,
  upcomingTripRunsLink,
} from './trip-runs'

type Run = components['schemas']['TripRunDto']
type Quotation = components['schemas']['QuotationDetailDto']
type Item = components['schemas']['QuotationItemDto']

const run = (overrides: Partial<Run> = {}): Run => ({
  id: 'run-1',
  number: 'TR-2026-0001',
  title: 'Hunza and Skardu family trip',
  startDate: '2026-12-06',
  endDate: '2026-12-11',
  status: 'ongoing',
  customerName: 'Farhan Malik',
  peopleCount: 6,
  notes: null,
  trip: null,
  departure: null,
  quotation: null,
  customer: null,
  createdBy: { id: 'u1', name: 'Usman Tariq', image: null },
  staff: [],
  createdAt: '2026-11-28T09:00:00.000Z',
  updatedAt: '2026-11-28T09:00:00.000Z',
  ...overrides,
})

const tripItem = (overrides: Partial<Item> & Pick<Item, 'id' | 'position'>): Item => ({
  kind: 'trip',
  description: 'Trip line',
  quantity: 1,
  unitPrice: 0,
  lineTotal: 0,
  choices: null,
  ...overrides,
})

const quotation = (items: Item[], overrides: Partial<Quotation> = {}) =>
  ({
    id: 'q1',
    number: 'QT-2026-0034',
    lead: { id: 'l1', leadNumber: 'TV 2612.7', name: 'Sana Malik', phone: '+923001234567' },
    travelStartDate: '2027-01-14',
    items,
    ...overrides,
  }) as Quotation

const HUNZA = { title: 'Hunza & Attabad Lake in winter', durationDays: 5, startsNightBefore: false }
const NARAN_DAY_ZERO = { title: 'Naran weekend', durationDays: 3, startsNightBefore: true }

const filled = (overrides: Partial<TripRunFormInput> = {}): TripRunFormInput => ({
  ...tripRunDefaults(),
  title: 'Malam Jabba team retreat',
  startDate: '2027-01-15',
  endDate: '2027-01-17',
  customerName: 'Systems Ltd, HR team',
  peopleCount: '22',
  ...overrides,
})

describe('trip run rows (spec M6-01 AC-2)', () => {
  it('shows the dates as one range', () => {
    expect(tripRunDates(run())).toBe('December 6th to 11th, 2026')
  })

  it('says where a run started: its quotation, its departure or from scratch', () => {
    const fromQuotation = run({ quotation: { id: 'q', number: 'QT-2026-0031' } })
    const fromDeparture = run({ departure: { id: 'd', startDate: '2026-12-24' } })

    expect(startedFrom(fromQuotation)).toBe('QT-2026-0031')
    expect(startedFrom(fromDeparture)).toBe('Departure, December 24th, 2026')
    expect(startedFrom(run())).toBe('From scratch')
    expect(startedFromNote(fromQuotation)).toBe('from QT-2026-0031')
    expect(startedFromNote(fromDeparture)).toBe('departure of December 24th, 2026')
    expect(startedFromNote(run())).toBe('from scratch')
  })

  it('names each status with its badge tone', () => {
    expect(TRIP_RUN_STATUS_ITEMS).toEqual({
      planned: { label: 'Planned', tone: 'info' },
      ongoing: { label: 'Ongoing', tone: 'warning' },
      completed: { label: 'Completed', tone: 'success' },
      cancelled: { label: 'Cancelled', tone: 'secondary' },
    })
  })
})

describe('the next statuses (spec M6-01 AC-9)', () => {
  it('moves forward only; completed and cancelled are final', () => {
    expect(NEXT_STATUSES).toEqual({
      planned: ['ongoing', 'cancelled'],
      ongoing: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
    })
  })
})

describe('filling the form from a quotation (spec M6-01 AC-4, Q1 A)', () => {
  it('takes the first trip line by position, with its trip and people', () => {
    const items = [
      tripItem({ id: 'hotel', kind: 'hotel', position: 0 }),
      tripItem({ id: 'later', position: 2, choices: { kind: 'trip', tripId: 't-later', adults: 1 } }),
      tripItem({ id: 'first', position: 1, choices: { kind: 'trip', tripId: 't-hunza', adults: 3, children: 1 } }),
    ]

    expect(firstTripLine(quotation(items))).toEqual({ tripId: 't-hunza', people: 4 })
    expect(firstTripLine(quotation([tripItem({ id: 'custom', kind: 'extra', position: 0 })]))).toBeNull()
  })

  it('fills the trip title, the dates with the trip length, the lead name and the people', () => {
    const items = [tripItem({ id: 'a', position: 0, choices: { kind: 'trip', tripId: 't', adults: 2, children: 1 } })]

    expect(fillFromQuotation(quotation(items), HUNZA)).toEqual({
      title: 'Hunza & Attabad Lake in winter',
      startDate: '2027-01-14',
      endDate: '2027-01-18',
      customerName: 'Sana Malik',
      peopleCount: '3',
    })
  })

  it('without a trip line uses the quotation number and leaves the end date and people to type', () => {
    expect(fillFromQuotation(quotation([]), null)).toEqual({
      title: 'QT-2026-0034',
      startDate: '2027-01-14',
      endDate: '',
      customerName: 'Sana Malik',
      peopleCount: '',
    })
  })

  it('leaves the dates empty when the quotation has no travel date', () => {
    const answer = fillFromQuotation(quotation([], { travelStartDate: null }), HUNZA)

    expect(answer.startDate).toBe('')
    expect(answer.endDate).toBe('')
  })
})

describe('filling the form from a departure (spec M6-01 AC-4, Q2 A)', () => {
  it('fills the trip title, the dates with Day 0 and the seats taken; the group name stays to type', () => {
    expect(fillFromDeparture({ startDate: '2026-10-29', seatsTaken: 9 }, NARAN_DAY_ZERO)).toEqual({
      title: 'Naran weekend',
      startDate: '2026-10-29',
      endDate: '2026-11-01',
      peopleCount: '9',
    })
  })

  it('leaves the people to type when no seat is taken yet', () => {
    expect(fillFromDeparture({ startDate: '2027-01-07', seatsTaken: 0 }, HUNZA).peopleCount).toBe('')
  })
})

describe('the trip run form (spec M6-01 AC-5)', () => {
  const errorsOf = (values: TripRunFormInput) => {
    const result = tripRunSchema.safeParse(values)
    return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
  }

  it("accepts a run from scratch with the API's limits", () => {
    expect(errorsOf(filled())).toEqual({})
  })

  it('names every missing or wrong field', () => {
    expect(errorsOf(filled({ title: 'ab', startDate: '', endDate: '', customerName: 'A', peopleCount: '0' }))).toEqual({
      title: 'Enter at least 3 characters',
      startDate: 'Choose the start date',
      endDate: 'Choose the end date',
      customerName: 'Enter the customer or group name',
      peopleCount: 'Enter 1 to 500 people',
    })
    expect(errorsOf(filled({ endDate: '2027-01-14' }))).toEqual({
      endDate: 'The end date cannot be before the start date.',
    })
    expect(errorsOf(filled({ notes: 'x'.repeat(1001) }))).toEqual({ notes: 'Use 1,000 characters or fewer' })
    expect(errorsOf(filled({ peopleCount: '501' }))).toEqual({ peopleCount: 'Enter 1 to 500 people' })
  })

  it('asks for the quotation, or the trip and its date, of the chosen start', () => {
    expect(errorsOf(filled({ source: 'quotation' }))).toEqual({ quotationId: 'Pick an accepted quotation' })
    expect(errorsOf(filled({ source: 'departure' }))).toEqual({ tripId: 'Pick the trip' })
    expect(errorsOf(filled({ source: 'departure', tripId: 't' }))).toEqual({ departureId: 'Pick the date' })
  })

  it('sends the details with the source id, and leaves empty notes out', () => {
    const parse = (values: TripRunFormInput) => tripRunSchema.parse(values)
    const details = {
      title: 'Malam Jabba team retreat',
      startDate: '2027-01-15',
      endDate: '2027-01-17',
      customerName: 'Systems Ltd, HR team',
      peopleCount: 22,
    }

    expect(createTripRunBody(parse(filled({ quotationId: 'q1', tripId: 't', departureId: 'd' })))).toEqual(details)
    expect(
      createTripRunBody(parse(filled({ source: 'quotation', quotationId: 'q1', notes: ' Jeep booked ' }))),
    ).toEqual({ ...details, notes: 'Jeep booked', quotationId: 'q1' })
    expect(createTripRunBody(parse(filled({ source: 'departure', tripId: 't', departureId: 'd1' })))).toEqual({
      ...details,
      departureId: 'd1',
    })
  })
})

describe('editing a trip run (spec M6-01 AC-8)', () => {
  it('starts from the saved run', () => {
    expect(tripRunDefaults(run({ notes: 'Jeep booked' }))).toMatchObject({
      title: 'Hunza and Skardu family trip',
      startDate: '2026-12-06',
      endDate: '2026-12-11',
      customerName: 'Farhan Malik',
      peopleCount: '6',
      notes: 'Jeep booked',
    })
  })

  it('sends only the changed fields; cleared notes go as null', () => {
    const saved = run({ notes: 'Jeep booked' })
    const values = tripRunSchema.parse({ ...tripRunDefaults(saved), peopleCount: '7', notes: '' })

    expect(tripRunChanges(saved, values)).toEqual({ peopleCount: 7, notes: null })
    expect(tripRunChanges(saved, tripRunSchema.parse(tripRunDefaults(saved)))).toEqual({})
  })
})

describe('the dashboard card link (spec M6-01 AC-12)', () => {
  it('opens the planned runs from today', () => {
    expect(upcomingTripRunsLink('2026-12-10')).toBe('/admin/trip-runs?status=planned&from=2026-12-10')
  })
})

describe('the start-date presets (spec M6-01 AC-3, mockup m6-01)', () => {
  it('offers this month and the next three months from today', () => {
    expect(tripRunPresets('2026-12-10')).toEqual([
      { label: 'This month', range: { from: '2026-12-01', to: '2026-12-31' } },
      { label: 'Next 3 months', range: { from: '2026-12-10', to: '2027-03-10' } },
    ])
    expect(tripRunPresets('2027-02-14')[0]!.range).toEqual({ from: '2027-02-01', to: '2027-02-28' })
  })
})

describe('the spent by category bars (spec M6-02 AC-6)', () => {
  it("gives each category's share of all spending in 5% steps, as the mockup draws it", () => {
    expect(spendBarStep(96000, 214350)).toBe(9)
    expect(spendBarStep(54000, 214350)).toBe(5)
    expect(spendBarStep(28400, 214350)).toBe(3)
    expect(spendBarStep(50000, 50000)).toBe(20)
  })

  it('gives 0, the thin sliver, to a share under 5% and when nothing was spent', () => {
    expect(spendBarStep(6800, 214350)).toBe(0)
    expect(spendBarStep(1400, 214350)).toBe(0)
    expect(spendBarStep(0, 0)).toBe(0)
  })
})
