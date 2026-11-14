import { describe, expect, it } from 'vitest'

import { naranDepartures } from '@/test/handlers/quote'

import { quotePageDefaults, type QuotePageInput } from './quote-page'
import { apiFieldTarget, quotePageSchema, stepOneFields } from './quote-page-rules'

const TODAY = '2026-10-20'

const details = { name: 'Ayesha Khan', phoneNumber: '300 1234567', turnstileToken: 'token' }
const trip = (change: Partial<QuotePageInput> = {}): QuotePageInput => ({
  ...quotePageDefaults(''),
  ...details,
  destination: 'hunza-valley',
  tripDays: '5',
  ...change,
})

/** The messages by field, as the form shows them. */
const errorsOf = (values: QuotePageInput) => {
  const result = quotePageSchema(TODAY).safeParse(values)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

describe('quotePageSchema: a trip (spec M1-06 AC-3, AC-4)', () => {
  it('accepts a destination and the days, with Islamabad and 2 adults by default', () => {
    expect(errorsOf(trip())).toEqual({})
  })

  it('requires a destination (or a trip) and the days', () => {
    expect(errorsOf(trip({ destination: '', tripDays: '' }))).toEqual({
      destination: 'Choose a destination, or "Somewhere else, or not sure yet"',
      tripDays: 'Enter the number of days',
    })
    expect(errorsOf(trip({ destination: '', trip: 'naran-kaghan-babusar' }))).toEqual({})
  })

  it('takes days from 1 to 365, adults from 1 and children from 0', () => {
    expect(errorsOf(trip({ tripDays: '0', adults: '0', childCount: '-1' }))).toEqual({
      tripDays: 'Enter 1 to 365 days',
      adults: 'Enter 1 or more adults',
      childCount: 'Enter 0 or more children',
    })
  })

  it('rejects a past start date unless it is not decided or a departure is chosen', () => {
    expect(errorsOf(trip({ tripStart: '2026-10-19' }))).toEqual({ tripStart: 'Choose a date from today on' })
    expect(errorsOf(trip({ tripStart: '2026-10-19', undecided: true }))).toEqual({})
    expect(errorsOf(trip({ tripStart: '2026-10-19', departure: naranDepartures[0]!.id }))).toEqual({})
    expect(errorsOf(trip({ tripStart: '2026-10-19', departure: 'private' }))).toEqual({
      tripStart: 'Choose a date from today on',
    })
  })

  it('limits the place to 200 characters and asks the typed city for Other city', () => {
    expect(errorsOf(trip({ destination: 'other', destinationText: 'x'.repeat(201), startCity: 'other' }))).toEqual({
      destinationText: 'Use at most 200 characters',
      tripOtherCity: 'Enter your city',
    })
    expect(errorsOf(trip({ destination: 'other', destinationText: '' }))).toEqual({})
  })
})

describe('quotePageSchema: a hotel or transport (spec M1-06 AC-5)', () => {
  const hotel = (change: Partial<QuotePageInput> = {}) =>
    trip({ need: 'hotel', checkIn: '2026-10-25', checkOut: '2026-10-27', ...change })
  const transport = (change: Partial<QuotePageInput> = {}) =>
    trip({ need: 'transport', vehicle: 'van', startDate: '2026-10-25', ...change })

  it('accepts Let us choose a hotel with a destination, rooms and dates', () => {
    expect(errorsOf(hotel())).toEqual({})
  })

  it('requires a destination and the M1-05 hotel rules, but not the trip days', () => {
    expect(errorsOf(hotel({ destination: '', tripDays: '', rooms: '0', checkOut: '2026-10-25' }))).toEqual({
      destination: 'Choose a destination, or "Somewhere else, or not sure yet"',
      rooms: 'Enter 1 or more rooms',
      checkOut: 'Check-out must be after check-in',
    })
  })

  it('requires a vehicle and the M1-05 transport rules, with Which city for Other city', () => {
    expect(errorsOf(transport({ destination: '', vehicle: '', days: '400', pickup: 'other' }))).toEqual({
      vehicle: 'Choose a vehicle',
      days: 'Enter 1 to 365 days',
      otherCity: 'Enter your city',
    })
  })
})

describe('quotePageSchema: your details (spec M1-06 AC-7)', () => {
  it('checks the contact details, the city and the notes', () => {
    expect(errorsOf(trip({ name: '', city: 'x'.repeat(121), notes: 'x'.repeat(2001), turnstileToken: '' }))).toEqual({
      name: 'Enter your name',
      city: 'Use at most 120 characters',
      notes: 'Use at most 2,000 characters',
      turnstileToken: 'Complete the security check',
    })
  })
})

describe('stepOneFields and apiFieldTarget (spec M1-06 AC-6, AC-10)', () => {
  it('lists the step 1 fields of each request', () => {
    expect(stepOneFields('trip')).toEqual(expect.arrayContaining(['destination', 'tripDays', 'tripStart', 'adults']))
    expect(stepOneFields('trip')).not.toContain('rooms')
    expect(stepOneFields('hotel')).toEqual(expect.arrayContaining(['destination', 'hotel', 'rooms', 'checkIn']))
    expect(stepOneFields('transport')).toEqual(expect.arrayContaining(['vehicle', 'pickup', 'otherCity', 'days']))
    expect(stepOneFields('transport')).not.toContain('name')
  })

  it('maps the API fields to the form fields of the request', () => {
    const values = trip()
    expect(apiFieldTarget('destinationText', values)).toBe('destination')
    expect(apiFieldTarget('travelStartDate', values)).toBe('tripStart')
    expect(apiFieldTarget('travelStartDate', { ...values, departure: naranDepartures[0]!.id })).toBe('departure')
    expect(apiFieldTarget('days', values)).toBe('tripDays')
    expect(apiFieldTarget('hotels.0.hotelId', values)).toBe('addHotel')
    expect(apiFieldTarget('startCity', values)).toBe('startCity')
    expect(apiFieldTarget('travelStartDate', { ...values, need: 'hotel' })).toBe('checkIn')
    expect(apiFieldTarget('hotels.0.hotelId', { ...values, need: 'hotel' })).toBe('hotel')
    expect(apiFieldTarget('rooms', { ...values, need: 'hotel' })).toBe('rooms')
    expect(apiFieldTarget('startCity', { ...values, need: 'transport' })).toBe('pickup')
    expect(apiFieldTarget('vehicles.0.vehicleId', { ...values, need: 'transport' })).toBe('vehicle')
    expect(apiFieldTarget('countryCode', values)).toBe('phoneNumber')
    expect(apiFieldTarget('website', values)).toBe('turnstileToken')
    expect(apiFieldTarget('somethingElse', values)).toBeNull()
  })
})
