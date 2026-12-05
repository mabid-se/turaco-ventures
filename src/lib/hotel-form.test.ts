import { describe, expect, it } from 'vitest'

import { KARIM_HOTEL } from '@/test/handlers/admin-hotels'

import {
  createHotelBody,
  hotelChanges,
  hotelDefaults,
  type HotelFormValues,
  hotelSchema,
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

describe('the room type dialog (spec M3-04 AC-7)', () => {
  it('asks a room type name and 1 to 20 guests', () => {
    expect(errorsOf(roomTypeSchema.safeParse({ name: '', capacity: '0' }))).toEqual({
      name: 'Enter a name',
      capacity: 'Enter 1 to 20 guests',
    })
    expect(roomTypeSchema.parse({ name: ' Deluxe ', capacity: '3' })).toEqual({ name: 'Deluxe', capacity: 3 })
  })
})
