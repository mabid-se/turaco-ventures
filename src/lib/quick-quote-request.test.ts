import { hotels, vehicles } from '@/test/handlers/listings'
import { naranDepartures, naranListTrip, quoteOptions } from '@/test/handlers/quote'
import { describe, expect, it } from 'vitest'

import { NOT_SURE, OWN_DATES, quickQuoteDefaults, type QuickQuoteValues } from './quick-quote'
import { duplicateMessage, quickQuoteSummary, sentMessage, toQuickQuoteRequest } from './quick-quote-request'

const apricot = hotels[0]!
const corolla = vehicles[0]!
const october29 = naranDepartures[0]!
const context = { options: quoteOptions, departures: naranDepartures }

const values = (changes: Partial<QuickQuoteValues>): QuickQuoteValues => ({
  ...(quickQuoteDefaults('token') as unknown as QuickQuoteValues),
  ...{ need: 'trip', trip: naranListTrip.slug, departure: october29.id, hasDepartures: true, childCount: '1' },
  ...{ name: 'Ayesha Khan', phoneNumber: '300 1234567', city: 'Lahore', preferredContact: 'whatsapp' },
  ...changes,
})

const visitor = {
  ...{ adults: 2, children: 1, name: 'Ayesha Khan', countryCode: '+92', phoneNumber: '300 1234567' },
  ...{ city: 'Lahore', preferredContact: 'whatsapp', turnstileToken: 'token', website: '' },
}

describe('the quick quote request body (spec M4-07 AC-6, Q1 A, Q3)', () => {
  it('sends a trip with its departure, and no days', () => {
    expect(toQuickQuoteRequest(values({ email: 'a@example.com', notes: 'Vegetarian' }), context)).toEqual({
      requestType: 'trip',
      tripId: naranListTrip.id,
      departureId: october29.id,
      travelStartDate: '2026-10-29',
      ...visitor,
      email: 'a@example.com',
      notes: 'Vegetarian',
    })
  })

  it('sends no trip and no date for "not sure", and the own date when given', () => {
    expect(toQuickQuoteRequest(values({ trip: NOT_SURE, departure: '', hasDepartures: false }), context)).toEqual({
      requestType: 'trip',
      ...visitor,
    })
    expect(toQuickQuoteRequest(values({ departure: OWN_DATES, date: '2026-11-02' }), context)).toEqual({
      requestType: 'trip',
      tripId: naranListTrip.id,
      travelStartDate: '2026-11-02',
      ...visitor,
    })
  })

  it('sends a hotel with check-out after the nights, without rooms', () => {
    const hotel = { need: 'hotel' as const, date: '2026-11-02', days: '4' }
    expect(toQuickQuoteRequest(values({ ...hotel, hotel: apricot.id }), context)).toEqual({
      requestType: 'hotel',
      destinationId: apricot.destination.id,
      hotels: [{ hotelId: apricot.id }],
      travelStartDate: '2026-11-02',
      travelEndDate: '2026-11-06',
      ...visitor,
    })
    expect(toQuickQuoteRequest(values({ ...hotel, hotel: NOT_SURE }), context)).toEqual({
      requestType: 'hotel',
      travelStartDate: '2026-11-02',
      travelEndDate: '2026-11-06',
      ...visitor,
    })
  })

  it('sends transport with its days, without a vehicle count', () => {
    const transport = { need: 'transport' as const, date: '2026-11-02', days: '5' }
    expect(toQuickQuoteRequest(values({ ...transport, vehicle: corolla.id }), context)).toEqual({
      requestType: 'transport',
      vehicles: [{ vehicleId: corolla.id }],
      travelStartDate: '2026-11-02',
      days: 5,
      ...visitor,
    })
    expect(toQuickQuoteRequest(values({ ...transport, vehicle: NOT_SURE }), context)).toEqual({
      requestType: 'transport',
      travelStartDate: '2026-11-02',
      days: 5,
      ...visitor,
    })
  })
})

describe('what the quick quote says back (spec M4-07 AC-6, AC-7)', () => {
  it('sums up the request as the guest chose it', () => {
    expect(quickQuoteSummary(values({}), context)).toEqual([
      { term: 'For', detail: naranListTrip.title },
      { term: 'Departure', detail: 'October 29th, 2026' },
      { term: 'People', detail: '2 adults, 1 child' },
      { term: 'Contact', detail: 'WhatsApp, +92 300 1234567' },
    ])
    const hotel = values({ need: 'hotel', hotel: NOT_SURE, date: '2026-11-02', days: '4', childCount: '0' })
    expect(quickQuoteSummary({ ...hotel, preferredContact: 'call' }, context)).toEqual([
      { term: 'For', detail: 'A hotel, not sure which' },
      { term: 'When', detail: 'Around November 2nd, 2026, 4 nights' },
      { term: 'People', detail: '2 adults' },
      { term: 'Contact', detail: 'Call, +92 300 1234567' },
    ])
    const trip = values({ trip: NOT_SURE, departure: '', hasDepartures: false })
    expect(quickQuoteSummary(trip, context).slice(0, 2)).toEqual([
      { term: 'For', detail: 'My own trip, or not sure yet' },
      { term: 'When', detail: 'Not decided yet' },
    ])
  })

  it('says how the reply comes', () => {
    expect(sentMessage(values({}))).toBe(
      'One of our team will contact you on WhatsApp at +92 300 1234567, usually within a day, to ask a few questions and send your quote in PKR. No payment now.',
    )
    expect(sentMessage(values({ preferredContact: 'call' }))).toMatch(/^One of our team will call you at \+92 300/)
  })

  it('says what was already asked from the same phone', () => {
    const tail = 'from this phone number. We will contact you, so there is no need to send it again.'
    expect(duplicateMessage(values({}), context)).toBe(
      `You have already asked about this trip for October 29th, 2026 ${tail}`,
    )
    const hotel = values({ need: 'hotel', hotel: apricot.id, date: '2026-12-04', days: '4' })
    expect(duplicateMessage(hotel, context)).toBe(
      `You have already asked about this hotel for December 4th, 2026, 4 nights ${tail}`,
    )
    const transport = values({ need: 'transport', vehicle: NOT_SURE, date: '2026-12-04', days: '5' })
    expect(duplicateMessage(transport, context)).toBe(
      `You have already asked about transport for December 4th, 2026, 5 days ${tail}`,
    )
  })
})
