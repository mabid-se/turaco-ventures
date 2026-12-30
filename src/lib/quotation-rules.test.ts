import { describe, expect, it } from 'vitest'

import { type BuilderInput, newService } from './quotation-builder'
import { EMPTY_PLAN, newDay } from './quotation-plan'
import { builderSchema, firstErrorField } from './quotation-rules'

const values = (overrides: Partial<BuilderInput> = {}): BuilderInput => ({
  type: 'custom',
  travelStartDate: '',
  validUntil: '',
  discount: '',
  notes: '',
  services: [{ ...newService('hotel'), hotelId: 'h-1', roomTypeId: 'rt-1' }],
  ...EMPTY_PLAN,
  ...overrides,
})

const issuesOf = (input: BuilderInput) => {
  const result = builderSchema.safeParse(input)
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

describe('builderSchema, the checks before a save (spec M4-03 AC-9, AC-10)', () => {
  it('accepts finished services with an empty discount, dates and notes', () => {
    expect(issuesOf(values())).toEqual({})
  })

  it('asks for a service', () => {
    expect(issuesOf(values({ services: [] }))).toEqual({ services: 'Add a service' })
  })

  it('asks for each service’s missing choice', () => {
    const services = [
      newService('trip'),
      newService('hotel'),
      { ...newService('hotel'), hotelId: 'h-1' },
      newService('vehicle'),
      newService('extra'),
    ]

    expect(issuesOf(values({ services }))).toEqual({
      'services.0.tripId': 'Choose a trip',
      'services.1.hotelId': 'Choose a hotel',
      'services.2.roomTypeId': 'Choose a room type',
      'services.3.vehicleId': 'Choose a vehicle',
      'services.4.description': 'Enter a description',
      'services.4.unitPrice': 'Enter a price',
    })
  })

  it('asks for whole numbers, at least 1 for counts and 0 for prices and the discount', () => {
    const services = [
      { ...newService('hotel'), hotelId: 'h-1', roomTypeId: 'rt-1', rooms: '0', nights: '', unitPrice: '12.5' },
    ]

    expect(issuesOf(values({ discount: '-5', services }))).toEqual({
      discount: 'Use a whole number of 0 or more',
      'services.0.rooms': 'Use a whole number of 1 or more',
      'services.0.nights': 'Use a whole number of 1 or more',
      'services.0.unitPrice': 'Use a whole number of 0 or more',
    })
  })

  it('keeps a saved hotel line that knows only its room type', () => {
    const services = [{ ...newService('hotel'), label: 'Karim Hotel Skardu - Deluxe double', roomTypeId: 'rt-1' }]

    expect(issuesOf(values({ services }))).toEqual({})
  })

  it('limits the notes and an extra’s description', () => {
    const services = [{ ...newService('extra'), description: 'x'.repeat(201), unitPrice: '5000' }]

    expect(issuesOf(values({ notes: 'x'.repeat(2001), services }))).toEqual({
      notes: 'Use at most 2,000 characters',
      'services.0.description': 'Use at most 200 characters',
    })
  })
})

describe('firstErrorField (spec M4-03 Error behavior)', () => {
  it('finds the first marked field in the order the builder shows them', () => {
    const errors = {
      notes: { message: 'Too long' },
      services: [undefined, { nights: { message: 'x' }, rooms: { message: 'y' } }],
      validUntil: { message: 'Choose today or a later date' },
    }

    expect(firstErrorField(errors)).toBe('validUntil')
    expect(firstErrorField({ notes: errors.notes, services: errors.services })).toBe('services.1.rooms')
    expect(firstErrorField({ notes: errors.notes })).toBe('notes')
    expect(firstErrorField({})).toBeNull()
  })
})

describe('the plan rules (spec M9-10 Form rules, AC-7)', () => {
  const x = (length: number) => 'x'.repeat(length)

  it('accepts every field at its limit', () => {
    const day = { ...newDay(), title: x(120), details: x(8000), overnightPlace: x(80), travelTime: x(80) }

    expect(
      issuesOf(
        values({
          ...{ title: x(120), departureCity: x(80), adults: '1000', children: '1,000' },
          ...{ days: [day], included: [x(200), ''], excluded: [] },
        }),
      ),
    ).toEqual({})
  })

  it('marks each field over its limit and a day without a title', () => {
    const day = { ...newDay(), details: x(8001), overnightPlace: x(81), travelTime: x(81) }

    expect(
      issuesOf(
        values({
          ...{ title: x(121), departureCity: x(81), adults: '1001', children: '-1' },
          ...{ days: [day], included: ['Guide', x(201)], excluded: [x(201)] },
        }),
      ),
    ).toEqual({
      title: 'Use 120 characters or fewer',
      departureCity: 'Use 80 characters or fewer',
      adults: 'Use a whole number from 1 to 1,000',
      children: 'Use a whole number from 0 to 1,000',
      'days.0.title': "Enter the day's title",
      'days.0.details': 'Use 8,000 characters or fewer',
      'days.0.overnightPlace': 'Use 80 characters or fewer',
      'days.0.travelTime': 'Use 80 characters or fewer',
      'included.1': 'Use 200 characters or fewer',
      'excluded.0': 'Use 200 characters or fewer',
    })
  })

  it('asks for the adults when children are given, but not for 0 children', () => {
    expect(issuesOf(values({ children: '2' }))).toEqual({ adults: 'Enter the adults too' })
    expect(issuesOf(values({ children: '0' }))).toEqual({})
  })

  it('finds a marked plan field after the services and before the discount', () => {
    const errors = {
      discount: { message: 'x' },
      days: [undefined, { travelTime: { message: 'x' }, title: { message: 'x' } }],
      included: [undefined, { message: 'x' }],
    }

    expect(firstErrorField(errors)).toBe('days.1.title')
    expect(firstErrorField({ ...errors, days: undefined })).toBe('included.1')
    expect(firstErrorField({ ...errors, adults: { message: 'x' } })).toBe('adults')
  })
})
