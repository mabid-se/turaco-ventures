import { describe, expect, it } from 'vitest'

import { KARIM_HOTEL } from '@/test/handlers/admin-hotels'

import {
  createHotelBody,
  hotelChanges,
  hotelDefaults,
  type HotelFormValues,
  hotelSchema,
  rateBody,
  rateDefaults,
  rateSchema,
  roomTypeSchema,
} from './hotel-form'

const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))

describe('the hotel Details form (spec M3-04 AC-3, AC-4)', () => {
  it('asks for the name, destination and address with the mockup words', () => {
    const result = hotelSchema.safeParse(hotelDefaults())

    expect(errorsOf(result)).toEqual({
      name: "Enter the hotel's name",
      destinationId: 'Pick the destination',
      address: 'Enter the address',
    })
  })

  it('sends a new hotel without the empty vendor, rating and amenity lines', () => {
    const values = hotelSchema.parse({
      ...hotelDefaults(),
      name: ' Lake View Lodge ',
      destinationId: KARIM_HOTEL.destination.id,
      address: 'Naran Bazaar',
      amenities: ['Parking', ' '],
    })

    expect(createHotelBody(values)).toEqual({
      name: 'Lake View Lodge',
      destinationId: KARIM_HOTEL.destination.id,
      address: 'Naran Bazaar',
      amenities: ['Parking'],
      isPublished: false,
      isPricePublic: false,
    })
  })

  it('sends only the changed fields, with null for a cleared vendor or rating', () => {
    const saved = hotelSchema.parse(hotelDefaults(KARIM_HOTEL))

    expect(hotelChanges(saved, saved)).toEqual({})
    const current: HotelFormValues = { ...saved, vendorId: '', starRating: '', isPricePublic: false }
    expect(hotelChanges(saved, current)).toEqual({ vendorId: null, starRating: null, isPricePublic: false })
    expect(hotelChanges(saved, { ...saved, starRating: '5', amenities: [...saved.amenities, 'Garden'] })).toEqual({
      starRating: 5,
      amenities: [...KARIM_HOTEL.amenities, 'Garden'],
    })
  })
})

describe('the room type and rate dialogs (spec M3-04 AC-7, AC-8)', () => {
  it('asks a room type name and 1 to 20 guests', () => {
    expect(errorsOf(roomTypeSchema.safeParse({ name: '', capacity: '0' }))).toEqual({
      name: 'Enter a name',
      capacity: 'Enter 1 to 20 guests',
    })
    expect(roomTypeSchema.parse({ name: ' Deluxe ', capacity: '3' })).toEqual({ name: 'Deluxe', capacity: 3 })
  })

  it('asks a price and both dates or neither', () => {
    expect(errorsOf(rateSchema.safeParse({ ...rateDefaults(), pricePerNight: '', validFrom: '2026-06-01' }))).toEqual({
      pricePerNight: 'Enter the price per night',
      validTo: 'Pick both dates, or neither',
    })
    expect(
      errorsOf(
        rateSchema.safeParse({ ...rateDefaults(), pricePerNight: '1', validFrom: '2026-06-02', validTo: '2026-06-01' }),
      ),
    ).toEqual({ validTo: 'Pick a To date on or after the From date' })
  })

  it('sends the rate with null dates and label, and the cost price only for the super admin', () => {
    const values = rateSchema.parse({ ...rateDefaults(), pricePerNight: '13000', costPrice: '10000' })

    expect(rateBody(values, true)).toEqual({
      pricePerNight: 13000,
      costPrice: 10000,
      validFrom: null,
      validTo: null,
      seasonLabel: null,
    })
    expect(rateBody(values, false)).toEqual({ pricePerNight: 13000, validFrom: null, validTo: null, seasonLabel: null })
  })

  it('starts an edit from the saved rate', () => {
    expect(rateDefaults(KARIM_HOTEL.roomTypes[0]!.rates[1])).toEqual({
      pricePerNight: '13000',
      costPrice: '10000',
      validFrom: '2026-06-01',
      validTo: '2026-08-31',
      seasonLabel: 'Summer peak',
    })
  })
})
