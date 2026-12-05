import { describe, expect, it } from 'vitest'

import { NARAN_DAYS, NARAN_TRIP } from '@/test/handlers/admin-trips'

import {
  daySchema,
  departureBody,
  departureClash,
  departureDefaults,
  departureSchema,
  dayDraftsOf,
  inclusionListsOf,
  inclusionsBody,
  itineraryBody,
  repeatedLine,
} from './trip-content'

const TODAY = '2026-12-05'
const [, , next, later] = NARAN_TRIP.departures

describe('the itinerary (spec M3-07 AC-2, AC-3, AC-5)', () => {
  it('starts from the saved days and sends them whole, empty texts as null', () => {
    const drafts = dayDraftsOf(NARAN_TRIP)
    expect(drafts[0]).toEqual({
      key: 'day-1',
      title: 'Islamabad to Naran',
      details: 'The road climbs through Abbottabad, Mansehra and Balakot.',
      meals: ['dinner'],
      overnightPlace: 'Naran',
      travelTime: 'About 9 hours',
      stops: [
        { time: '07:00', label: 'Pickup in Islamabad' },
        { time: '18:00', label: 'Check in at Naran' },
      ],
    })
    expect(drafts[2]!.overnightPlace).toBe('')

    const body = itineraryBody([{ ...drafts[2]!, title: '  Naran to Islamabad ' }], true)
    expect(body).toEqual({
      startsNightBefore: true,
      days: [
        {
          title: 'Naran to Islamabad',
          details: NARAN_DAYS[2]!.details,
          meals: ['breakfast'],
          overnightPlace: null,
          travelTime: 'About 9 hours',
          stops: [],
        },
      ],
    })
  })

  it('asks for the title and details, and checks the stops', () => {
    const day = { title: '', details: ' ', meals: [], overnightPlace: '', travelTime: '', stops: [] }
    const missing = daySchema.safeParse(day)
    expect(missing.error?.issues.map((issue) => [issue.path.join('.'), issue.message])).toEqual([
      ['title', "Enter the day's title"],
      ['details', 'Write what happens on this day'],
    ])

    const stops = daySchema.safeParse({
      ...day,
      title: 'Day',
      details: 'Text',
      stops: [
        { time: '7:00', label: 'Pickup' },
        { time: '09:30', label: '' },
      ],
    })
    expect(stops.error?.issues.map((issue) => [issue.path.join('.'), issue.message])).toEqual([
      ['stops.0.time', 'Use a time like 09:30'],
      ['stops.1.label', 'Say what happens at this time'],
    ])
  })
})

describe('the inclusions (spec M3-07 AC-6)', () => {
  it('splits the saved lines into two lists, and sends both in one list without empty lines', () => {
    const lists = inclusionListsOf(NARAN_TRIP)
    expect(lists.included).toHaveLength(5)
    expect(lists.excluded[0]).toBe('Lunch and snacks')

    expect(inclusionsBody({ included: [' Breakfast ', ''], excluded: ['Lunch'] })).toEqual({
      inclusions: [
        { kind: 'included', text: 'Breakfast' },
        { kind: 'excluded', text: 'Lunch' },
      ],
    })
  })

  it('names a line given twice in one list, in any case', () => {
    expect(repeatedLine({ included: ['Breakfast and dinner', 'breakfast and dinner '], excluded: [] })).toBe(
      '“breakfast and dinner” is already in Included. Remove one of them, then save.',
    )
    expect(repeatedLine({ included: ['Lunch'], excluded: ['Lunch', 'Tips', 'Tips'] })).toBe(
      '“Tips” is already in Not included. Remove one of them, then save.',
    )
    expect(repeatedLine({ included: ['Lunch', ''], excluded: ['Lunch', ''] })).toBeNull()
  })
})

describe('the departure form (spec M3-07 AC-8, AC-9)', () => {
  const issues = (values: object, savedDate?: string) =>
    departureSchema(TODAY, savedDate)
      .safeParse({ ...departureDefaults(), ...values })
      .error?.issues.map((issue) => [issue.path.join('.'), issue.message])

  it('starts empty for a new departure, or from the saved one', () => {
    expect(departureDefaults()).toEqual({
      startDate: '',
      seatsTotal: '',
      seatsTaken: '',
      priceOverride: '',
      status: 'scheduled',
    })
    expect(departureDefaults(later)).toEqual({
      startDate: '2027-05-13',
      seatsTotal: '25',
      seatsTaken: '4',
      priceOverride: '18000',
      status: 'scheduled',
    })
  })

  it('asks for today or a later date, the seats and a whole-rupee price', () => {
    expect(issues({})).toEqual([
      ['startDate', 'Pick the start date'],
      ['seatsTotal', 'Enter 1 to 500 seats'],
    ])
    expect(issues({ startDate: '2026-12-04', seatsTotal: '20', seatsTaken: '21', priceOverride: '9.5' })).toEqual([
      ['startDate', 'Pick today or a later date'],
      ['seatsTaken', 'Seats taken cannot be more than the seats in total'],
      ['priceOverride', 'Enter the price in whole rupees'],
    ])
    expect(issues({ startDate: '2026-10-01', seatsTotal: '25', seatsTaken: '25' }, '2026-10-01')).toBeUndefined()
  })

  it('sends a new departure, and only the changed fields of a saved one', () => {
    const values = { startDate: '2027-05-20', seatsTotal: '20', seatsTaken: '', priceOverride: '18,000' }
    expect(departureBody({ ...departureDefaults(), ...values })).toEqual({
      startDate: '2027-05-20',
      seatsTotal: 20,
      seatsTaken: 0,
      priceOverride: 18000,
    })
    expect(departureBody({ ...departureDefaults(later), seatsTaken: '6', priceOverride: '' }, later)).toEqual({
      seatsTaken: 6,
      priceOverride: null,
    })
    expect(departureBody({ ...departureDefaults(next), status: 'cancelled' }, next)).toEqual({ status: 'cancelled' })
  })

  it('names the date of a clash', () => {
    expect(departureClash('2027-05-13')).toBe(
      'This trip already has a departure on May 13th, 2027. Pick another date, or change that departure.',
    )
  })
})
