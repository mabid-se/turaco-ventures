import { describe, expect, it } from 'vitest'

import { hotels, vehicles } from '@/test/handlers/listings'
import { naranDepartures, quoteOptions } from '@/test/handlers/quote'

import { quotePageDefaults, type QuotePageInput } from './quote-page'
import { duplicateMessage, quoteSummary, sentMessage, toPageQuoteRequest } from './quote-page-request'
import { quotePageSchema } from './quote-page-rules'

const apricot = hotels[0]!
const corolla = vehicles.find((vehicle) => vehicle.type === 'car')!
const hunza = quoteOptions.destinations![0]!
const naranDeparture = naranDepartures[0]!

const values = (change: Partial<QuotePageInput> = {}) =>
  quotePageSchema('2026-10-20').parse({
    ...quotePageDefaults('token'),
    name: 'Ayesha Khan',
    phoneNumber: '300 1234567',
    destination: 'hunza-valley',
    tripDays: '5',
    ...change,
  })
const context = { options: quoteOptions, departures: naranDepartures }
const visitor = {
  adults: 2,
  children: 0,
  name: 'Ayesha Khan',
  countryCode: '+92',
  phoneNumber: '300 1234567',
  preferredContact: 'whatsapp',
  turnstileToken: 'token',
  website: '',
}

describe('toPageQuoteRequest: a trip (spec M1-06 AC-8)', () => {
  it('sends a destination, the days and the start city, without dates when none is chosen', () => {
    expect(toPageQuoteRequest(values(), context)).toEqual({
      requestType: 'trip',
      destinationId: hunza.id,
      days: 5,
      startCity: 'Islamabad',
      ...visitor,
    })
  })

  it('sends a trip with destination, trip, departure and add-ons', () => {
    const body = toPageQuoteRequest(
      values({
        destination: 'naran-kaghan-valley',
        trip: 'naran-kaghan-babusar',
        departure: naranDeparture.id,
        tripStart: '2026-12-01',
        tripDays: '3',
        category: 'families',
        addHotel: apricot.id,
        addVehicle: corolla.id,
      }),
      context,
    )

    expect(body).toMatchObject({
      tripId: quoteOptions.trips![0]!.id,
      departureId: naranDeparture.id,
      travelStartDate: '2026-10-29',
      days: 3,
      category: 'families',
      hotels: [{ hotelId: apricot.id }],
      vehicles: [{ vehicleId: corolla.id }],
    })
  })

  it('sends a trip with Somewhere else as destinationText, or Not sure yet when the place is blank', () => {
    expect(toPageQuoteRequest(values({ destination: 'other', destinationText: '  Shimshal ' }), context)).toMatchObject(
      {
        destinationText: 'Shimshal',
      },
    )
    const blank = toPageQuoteRequest(values({ destination: 'other' }), context)
    expect(blank).toMatchObject({ destinationText: 'Not sure yet' })
    expect(blank).not.toHaveProperty('destinationId')
  })

  it('sends the start date for Other dates, none when Not decided yet, and the typed city', () => {
    expect(
      toPageQuoteRequest(
        values({ departure: 'private', tripStart: '2026-11-02', startCity: 'other', tripOtherCity: ' Sukkur ' }),
        context,
      ),
    ).toMatchObject({ travelStartDate: '2026-11-02', startCity: 'Sukkur' })
    expect(toPageQuoteRequest(values({ tripStart: '2026-11-02', undecided: true }), context)).not.toHaveProperty(
      'travelStartDate',
    )
  })

  it('sends email, city and notes only when filled', () => {
    expect(
      toPageQuoteRequest(values({ email: 'a@example.com', city: 'Lahore', notes: 'Budget 50k' }), context),
    ).toMatchObject({
      email: 'a@example.com',
      city: 'Lahore',
      notes: 'Budget 50k',
    })
    expect(toPageQuoteRequest(values(), context)).not.toHaveProperty('city')
  })
})

describe('toPageQuoteRequest: a hotel or transport (spec M1-06 AC-8, Decision Q1)', () => {
  const hotel = { need: 'hotel' as const, checkIn: '2026-10-25', checkOut: '2026-10-27', rooms: '2' }

  it('sends Let us choose a hotel with the destination and top-level rooms and no hotels', () => {
    const body = toPageQuoteRequest(values(hotel), context)

    expect(body).toEqual({
      requestType: 'hotel',
      destinationId: hunza.id,
      rooms: 2,
      travelStartDate: '2026-10-25',
      travelEndDate: '2026-10-27',
      ...visitor,
    })
  })

  it('sends the hotel and transport bodies of M1-05, with the city', () => {
    expect(toPageQuoteRequest(values({ ...hotel, hotel: apricot.id, city: 'Lahore' }), context)).toEqual({
      requestType: 'hotel',
      destinationId: apricot.destination.id,
      hotels: [{ hotelId: apricot.id, rooms: 2 }],
      travelStartDate: '2026-10-25',
      travelEndDate: '2026-10-27',
      city: 'Lahore',
      ...visitor,
    })
    expect(
      toPageQuoteRequest(
        values({ need: 'transport', vehicle: corolla.id, startDate: '2026-10-25', pickup: 'Karachi' }),
        context,
      ),
    ).toEqual({
      requestType: 'transport',
      vehicles: [{ vehicleId: corolla.id, vehicles: 1 }],
      startCity: 'Karachi',
      travelStartDate: '2026-10-25',
      days: 3,
      ...visitor,
    })
  })
})

describe('the thank-you and duplicate messages (spec M1-06 AC-9, AC-10)', () => {
  it('repeats the request, the dates, the people and the contact', () => {
    expect(
      quoteSummary(
        values({ trip: 'naran-kaghan-babusar', departure: naranDeparture.id, tripDays: '3', childCount: '1' }),
        context,
      ),
    ).toEqual([
      { term: 'Request', detail: 'Trip' },
      { term: 'Trip', detail: 'Naran, Kaghan & Babusar Top (3 days)' },
      { term: 'Destination', detail: 'Hunza Valley' },
      { term: 'Departure', detail: 'October 29th, 2026' },
      { term: 'Days', detail: '3' },
      { term: 'People', detail: '2 adults, 1 child' },
      { term: 'Contact', detail: 'WhatsApp, +92 300 1234567' },
    ])
    expect(quoteSummary(values({ destination: 'other', undecided: true }), context)).toEqual(
      expect.arrayContaining([
        { term: 'Destination', detail: 'Not sure yet' },
        { term: 'Start date', detail: 'Not decided yet' },
      ]),
    )
  })

  it('shows the summary for a hotel and transport', () => {
    const hotel = { need: 'hotel' as const, checkIn: '2026-10-25', checkOut: '2026-10-27', adults: '1' }
    expect(quoteSummary(values({ ...hotel, preferredContact: 'call' }), context)).toEqual([
      { term: 'Request', detail: 'Hotel' },
      { term: 'Destination', detail: 'Hunza Valley' },
      { term: 'Hotel', detail: 'Let us choose a hotel' },
      { term: 'Check-in', detail: 'October 25th, 2026' },
      { term: 'Check-out', detail: 'October 27th, 2026' },
      { term: 'People', detail: '1 adult' },
      { term: 'Contact', detail: 'Call, +92 300 1234567' },
    ])
    expect(quoteSummary(values({ need: 'transport', vehicle: corolla.id, startDate: '2026-10-25' }), context)).toEqual([
      { term: 'Request', detail: 'Transport' },
      { term: 'Vehicle', detail: 'Toyota Corolla' },
      { term: 'Start date', detail: 'October 25th, 2026' },
      { term: 'Days', detail: '3' },
      { term: 'People', detail: '2 adults' },
      { term: 'Contact', detail: 'WhatsApp, +92 300 1234567' },
    ])
  })

  it('says how the reply comes', () => {
    expect(sentMessage(values())).toBe(
      'We will contact you on WhatsApp at +92 300 1234567 with your quote in PKR. No payment now.',
    )
    expect(sentMessage(values({ preferredContact: 'call' }))).toBe(
      'We will call you at +92 300 1234567 with your quote in PKR. No payment now.',
    )
  })

  it('shows We already have this request with the wording per request', () => {
    const lead = (about: string) =>
      `You have already asked ${about} from this phone number. We are working on it and will contact you, so there is no need to send it again.`
    const naran = { trip: 'naran-kaghan-babusar', departure: naranDeparture.id }

    expect(duplicateMessage(values(naran), context)).toBe(lead('for this trip on October 29th, 2026'))
    expect(duplicateMessage(values({ trip: 'naran-kaghan-babusar' }), context)).toBe(lead('for this trip'))
    expect(duplicateMessage(values({ tripStart: '2026-11-02' }), context)).toBe(
      lead('about Hunza Valley on November 2nd, 2026'),
    )
    expect(duplicateMessage(values(), context)).toBe(lead('about Hunza Valley'))
    const hotel = { need: 'hotel' as const, checkIn: '2026-10-25', checkOut: '2026-10-27' }
    expect(duplicateMessage(values({ ...hotel, hotel: apricot.id }), context)).toBe(
      lead('about this hotel for the same check-in date'),
    )
    expect(duplicateMessage(values(hotel), context)).toBe(
      lead('about hotels in Hunza Valley for the same check-in date'),
    )
    expect(duplicateMessage(values({ need: 'transport', vehicle: corolla.id, startDate: '2026-10-25' }), context)).toBe(
      lead('about this vehicle for the same start date'),
    )
  })
})
