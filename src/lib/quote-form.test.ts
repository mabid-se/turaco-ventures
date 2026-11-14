import { describe, expect, it } from 'vitest'

import { hotels, vehicles } from '@/test/handlers/listings'

import { type QuoteFormInput, quoteFormSchema, toQuoteRequest } from './quote-form'

const TODAY = '2026-11-14'
const apricot = hotels[0]!
const corolla = vehicles.find((vehicle) => vehicle.type === 'car')!

const details = {
  name: 'Ayesha Khan',
  country: 'pk',
  otherCode: '',
  phoneNumber: '300 1234567',
  preferredContact: 'whatsapp' as const,
  email: '',
  notes: '',
  website: '',
  turnstileToken: 'token',
}

const hotelForm: QuoteFormInput = {
  ...details,
  kind: 'hotel',
  roomTypeId: 'any',
  rooms: '1',
  checkIn: '2026-11-20',
  checkOut: '2026-11-22',
  vehicles: '1',
  pickup: 'Islamabad',
  otherCity: '',
  startDate: '',
  days: '3',
  adults: '2',
  childCount: '0',
}

const vehicleForm: QuoteFormInput = {
  ...hotelForm,
  kind: 'vehicle',
  checkIn: '',
  checkOut: '',
  startDate: '2026-11-20',
}

/** The messages by field, as the form shows them. */
const errorsOf = (values: QuoteFormInput) => {
  const result = quoteFormSchema(TODAY).safeParse(values)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

describe('quoteFormSchema: hotel (spec M1-05 AC-7)', () => {
  it('accepts a filled hotel form', () => {
    expect(errorsOf(hotelForm)).toEqual({})
  })

  it('requires both dates', () => {
    expect(errorsOf({ ...hotelForm, checkIn: '', checkOut: '' })).toEqual({
      checkIn: 'Choose a check-in date',
      checkOut: 'Choose a check-out date',
    })
  })

  it('rejects a check-in before today and a check-out not after check-in', () => {
    expect(errorsOf({ ...hotelForm, checkIn: '2026-11-13', checkOut: '2026-11-13' })).toEqual({
      checkIn: 'Choose a date from today on',
      checkOut: 'Check-out must be after check-in',
    })
    expect(errorsOf({ ...hotelForm, checkIn: TODAY, checkOut: '2026-11-15' })).toEqual({})
  })

  it('rejects zero rooms, zero adults and a part child', () => {
    expect(errorsOf({ ...hotelForm, rooms: '0', adults: '0', childCount: '1.5' })).toEqual({
      rooms: 'Enter 1 or more rooms',
      adults: 'Enter 1 or more adults',
      childCount: 'Enter 0 or more children',
    })
  })

  it('reports the contact details together with the hotel fields', () => {
    expect(errorsOf({ ...hotelForm, name: 'A', checkIn: '' })).toEqual({
      name: 'Enter your name',
      checkIn: 'Choose a check-in date',
    })
  })
})

describe('quoteFormSchema: vehicle (spec M1-05 AC-8)', () => {
  it('accepts a filled vehicle form without hotel dates', () => {
    expect(errorsOf(vehicleForm)).toEqual({})
  })

  it('requires a start date from today on', () => {
    expect(errorsOf({ ...vehicleForm, startDate: '' })).toEqual({ startDate: 'Choose a start date' })
    expect(errorsOf({ ...vehicleForm, startDate: '2026-11-01' })).toEqual({ startDate: 'Choose a date from today on' })
  })

  it('rejects zero vehicles and days outside 1 to 365', () => {
    expect(errorsOf({ ...vehicleForm, vehicles: '0', days: '0' })).toEqual({
      vehicles: 'Enter 1 or more vehicles',
      days: 'Enter 1 to 365 days',
    })
    expect(errorsOf({ ...vehicleForm, days: '366' })).toEqual({ days: 'Enter 1 to 365 days' })
    expect(errorsOf({ ...vehicleForm, days: '365' })).toEqual({})
  })

  it('asks "Which city?" for Other city, up to 120 characters (spec M1-06 Decision Q5)', () => {
    expect(errorsOf({ ...vehicleForm, pickup: 'other' })).toEqual({ otherCity: 'Enter your city' })
    expect(errorsOf({ ...vehicleForm, pickup: 'other', otherCity: 'x'.repeat(121) })).toEqual({
      otherCity: 'Use at most 120 characters',
    })
    expect(errorsOf({ ...vehicleForm, pickup: 'Karachi', otherCity: '' })).toEqual({})
  })

  it('asks for the code of Other countries', () => {
    expect(errorsOf({ ...vehicleForm, country: 'other', otherCode: '' })).toEqual({
      otherCode: 'Enter a country code, for example +49',
    })
  })
})

const parse = (values: QuoteFormInput) => quoteFormSchema(TODAY).parse(values)

describe('toQuoteRequest (spec M1-05 AC-9)', () => {
  it('sends a hotel request without a room type for Let us choose', () => {
    expect(toQuoteRequest(parse(hotelForm), { kind: 'hotel', hotel: apricot })).toEqual({
      requestType: 'hotel',
      destinationId: apricot.destination.id,
      hotels: [{ hotelId: apricot.id, rooms: 1 }],
      travelStartDate: '2026-11-20',
      travelEndDate: '2026-11-22',
      adults: 2,
      children: 0,
      name: 'Ayesha Khan',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      turnstileToken: 'token',
      website: '',
    })
  })

  it('sends the chosen room type, the typed code, and email and notes when filled', () => {
    const roomTypeId = apricot.roomTypes[1]!.id
    const body = toQuoteRequest(
      parse({
        ...hotelForm,
        roomTypeId,
        rooms: '2',
        country: 'other',
        otherCode: '+49',
        email: 'ayesha@example.com',
        notes: 'Late arrival',
      }),
      { kind: 'hotel', hotel: apricot },
    )

    expect(body.hotels).toEqual([{ hotelId: apricot.id, rooms: 2, roomTypeId }])
    expect(body).toMatchObject({ countryCode: '+49', email: 'ayesha@example.com', notes: 'Late arrival' })
  })

  it('sends a transport request with the pickup city and days', () => {
    expect(toQuoteRequest(parse(vehicleForm), { kind: 'vehicle', vehicle: corolla })).toEqual({
      requestType: 'transport',
      vehicles: [{ vehicleId: corolla.id, vehicles: 1 }],
      startCity: 'Islamabad',
      travelStartDate: '2026-11-20',
      days: 3,
      adults: 2,
      children: 0,
      name: 'Ayesha Khan',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      turnstileToken: 'token',
      website: '',
    })
  })

  it('sends the typed city for Other city (spec M1-06 Decision Q5)', () => {
    const values = parse({ ...vehicleForm, pickup: 'other', otherCity: '  Sukkur ' })

    expect(toQuoteRequest(values, { kind: 'vehicle', vehicle: corolla })).toMatchObject({ startCity: 'Sukkur' })
  })
})
