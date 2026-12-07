import { hotels, vehicles } from '@/test/handlers/listings'
import { naranDepartures, naranListTrip, quoteOptions } from '@/test/handlers/quote'
import { describe, expect, it } from 'vitest'

import {
  apiFieldTarget,
  departureChoices,
  hotelChoices,
  NOT_SURE,
  openingTitle,
  openingValues,
  OWN_DATES,
  quickQuoteDefaults,
  type QuickQuoteInput,
  quickQuoteSchema,
  readOpening,
  showsDate,
  STEP_FIELDS,
  stepOf,
  tripChoices,
  vehicleChoices,
} from './quick-quote'

const today = '2026-10-20'
const apricot = hotels[0]!
const corolla = vehicles[0]!

const filled = (values: Partial<QuickQuoteInput>): QuickQuoteInput => ({
  ...quickQuoteDefaults('token'),
  ...{ trip: naranListTrip.slug, departure: OWN_DATES, hasDepartures: true },
  ...{ name: 'Ayesha Khan', phoneNumber: '300 1234567', city: 'Lahore', preferredContact: 'whatsapp' },
  ...values,
})

/** The messages of the given step only, by field. */
const errorsOn = (values: QuickQuoteInput, step: 1 | 2 | 3 | 4) => {
  const result = quickQuoteSchema(today).safeParse(values)
  const issues = result.success ? [] : result.error.issues
  return Object.fromEntries(
    issues
      .filter((issue) => STEP_FIELDS[step].includes(issue.path[0] as keyof QuickQuoteInput))
      .map((issue) => [issue.path[0], issue.message]),
  )
}

describe('quick quote lists (spec M4-07 AC-2, AC-3)', () => {
  it('ends each list with its "not sure" choice', () => {
    expect(tripChoices(quoteOptions.trips).at(-1)).toEqual({ value: NOT_SURE, label: 'My own trip, or not sure yet' })
    expect(tripChoices(quoteOptions.trips)[0]!.label).toBe(`${naranListTrip.title} (3 days)`)
    expect(hotelChoices(hotels).at(-1)).toEqual({ value: NOT_SURE, label: 'Not sure, suggest one' })
    expect(hotelChoices(hotels)[0]).toEqual({ value: apricot.id, label: apricot.name })
    expect(vehicleChoices(vehicles).at(-1)).toEqual({ value: NOT_SURE, label: 'Not sure, suggest one' })
    expect(vehicleChoices(vehicles)[0]).toEqual({
      value: corolla.id,
      label: `${corolla.name} (up to ${corolla.capacity})`,
    })
  })

  it('offers only open departures, then "My own dates"', () => {
    expect(departureChoices(naranDepartures).map((choice) => choice.label)).toEqual([
      'October 29th, 2026',
      'November 12th, 2026',
      'My own dates',
    ])
  })
})

describe('where the quick quote opens (spec M4-07 AC-8, AC-9)', () => {
  it('reads the link and fills in the chosen item', () => {
    const opening = readOpening(new URLSearchParams(`need=trip&trip=${naranListTrip.slug}&departure=2026-10-29`))
    expect(openingValues(opening, quoteOptions)).toEqual({
      values: { need: 'trip', trip: naranListTrip.slug },
      departureDate: '2026-10-29',
    })
    expect(openingValues({ need: 'hotel', hotel: apricot.id }, quoteOptions).values).toEqual({
      need: 'hotel',
      hotel: apricot.id,
    })
    expect(openingValues({ vehicle: corolla.id }, quoteOptions).values).toEqual({
      need: 'transport',
      vehicle: corolla.id,
    })
  })

  it('ignores what matches nothing and starts on "A trip"', () => {
    expect(openingValues(readOpening(new URLSearchParams('need=boat&trip=gone&destination=x')), quoteOptions)).toEqual({
      values: { need: 'trip' },
      departureDate: null,
    })
  })

  it('names the chosen item for the dialog', () => {
    expect(openingTitle({ trip: naranListTrip.slug }, quoteOptions)).toBe(naranListTrip.title)
    expect(openingTitle({ need: 'hotel', hotel: apricot.id }, quoteOptions)).toBe(apricot.name)
    expect(openingTitle({}, quoteOptions)).toBeNull()
  })
})

describe('quick quote rules (spec M4-07 AC-5)', () => {
  it('step 1 needs a choice for the chosen request', () => {
    expect(errorsOn(filled({ trip: '' }), 1)).toEqual({ trip: 'Choose a trip, or "My own trip, or not sure yet"' })
    expect(errorsOn(filled({ need: 'hotel' }), 1)).toEqual({ hotel: 'Choose a hotel, or "Not sure, suggest one"' })
    expect(errorsOn(filled({ need: 'transport' }), 1)).toEqual({
      vehicle: 'Choose a vehicle, or "Not sure, suggest one"',
    })
    expect(errorsOn(filled({ trip: NOT_SURE }), 1)).toEqual({})
  })

  it('step 2: a trip date is optional, a hotel or vehicle needs a date and nights or days', () => {
    expect(errorsOn(filled({ departure: '' }), 2)).toEqual({ departure: 'Choose a date, or "My own dates"' })
    expect(errorsOn(filled({ trip: NOT_SURE, hasDepartures: false }), 2)).toEqual({})
    expect(errorsOn(filled({ date: '2026-10-19' }), 2)).toEqual({ date: 'Choose a date from today on' })
    expect(errorsOn(filled({ need: 'hotel', hotel: NOT_SURE }), 2)).toEqual({
      date: 'Choose a date',
      days: 'Enter 1 to 365 nights',
    })
    expect(errorsOn(filled({ need: 'transport', vehicle: NOT_SURE, date: today, days: '0' }), 2)).toEqual({
      days: 'Enter 1 to 365 days',
    })
    expect(errorsOn(filled({ adults: '0', childCount: '-1' }), 2)).toEqual({
      adults: 'At least 1 adult',
      childCount: 'Enter 0 or more children',
    })
  })

  it('steps 3 and 4: email optional; city and the contact choice required', () => {
    expect(errorsOn(filled({ name: '', email: '' }), 3)).toEqual({ name: 'Enter your name' })
    expect(errorsOn(filled({ city: '  ', preferredContact: '' }), 4)).toEqual({
      city: 'Enter your city',
      preferredContact: 'Choose WhatsApp or call',
    })
  })

  it('shows "Around when?" except while a trip has dates to choose', () => {
    expect(showsDate(filled({ departure: '' }))).toBe(false)
    expect(showsDate(filled({ departure: OWN_DATES }))).toBe(true)
    expect(showsDate(filled({ hasDepartures: false }))).toBe(true)
    expect(showsDate(filled({ need: 'hotel' }))).toBe(true)
  })
})

describe('API field errors (spec M4-07 AC-7)', () => {
  it('maps each API field to a form field and its step', () => {
    expect(apiFieldTarget('city', filled({}))).toBe('city')
    expect(apiFieldTarget('travelStartDate', filled({ departure: naranDepartures[0]!.id }))).toBe('departure')
    expect(apiFieldTarget('travelStartDate', filled({ need: 'hotel' }))).toBe('date')
    expect(apiFieldTarget('hotels.0.hotelId', filled({}))).toBe('hotel')
    expect(apiFieldTarget('children', filled({}))).toBe('childCount')
    expect(apiFieldTarget('somethingElse', filled({}))).toBeNull()
    expect([stepOf('hotel'), stepOf('date'), stepOf('phoneNumber'), stepOf('turnstileToken')]).toEqual([1, 2, 3, 4])
  })
})
