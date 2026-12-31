import { describe, expect, it } from 'vitest'

import { OTHER_CITY, ROOM_TYPE_ANY } from '@/lib/constants'
import {
  changedLeadFields,
  type LeadFormInput,
  leadBodyOf,
  leadFieldOf,
  leadFormDefaults,
  leadFormSchema,
  leadFormValues,
} from '@/lib/lead-form'
import type { QuoteOptions } from '@/lib/quote-page'
import { leadDetail } from '@/test/handlers/lead-detail'

const TODAY = '2026-11-17'
const options = {
  destinations: [{ id: 'd-1', slug: 'naran', name: 'Naran & Kaghan Valley' }],
  trips: [{ id: 't-1', slug: 'naran', title: 'Naran, Kaghan & Babusar Top', durationDays: 3 }],
  hotels: [{ id: 'h-1', name: 'Pine Park Shogran', roomTypes: [{ id: 'r-1', name: 'Deluxe Double' }] }],
  vehicles: [{ id: 'v-1', name: 'Toyota Hiace' }],
} as unknown as QuoteOptions

const filled = (values: Partial<LeadFormInput> = {}): LeadFormInput => ({
  ...leadFormDefaults(),
  name: 'Sana Tariq',
  phoneNumber: '300 1234567',
  source: 'call',
  ...values,
})

const check = (values: LeadFormInput, initial = leadFormDefaults()) => {
  const result = leadFormSchema(TODAY, initial).safeParse(values)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('the lead form rules (spec M4-02 AC-2, AC-6)', () => {
  it('starts on a trip with 1 adult and no children', () => {
    expect(leadFormDefaults()).toMatchObject({ requestType: 'trip', adults: '1', children: '0', source: '' })
  })

  it('needs only the name, phone and source', () => {
    expect(check(leadFormDefaults())).toEqual({
      name: "Enter the customer's name",
      phoneNumber: 'Enter a phone number, for example 300 1234567',
      source: 'Choose where the lead came from',
    })
    expect(check(filled())).toEqual({})
  })

  it('checks a request field only once it is filled or changed', () => {
    expect(check(filled({ days: '0', adults: '0', startDate: '2026-11-01' }))).toEqual({
      days: 'Enter 1 to 365 days',
      adults: 'Enter 1 or more adults',
      startDate: 'Choose a date from today on',
    })
    const old = filled({ startDate: '2026-11-01' })
    expect(check(old, old)).toEqual({})
    expect(check(filled({ requestType: 'hotel', startDate: '2026-12-08', endDate: '2026-12-04' }))).toEqual({
      endDate: 'Check-out must be after check-in',
    })
    expect(check(filled({ startCity: OTHER_CITY }))).toEqual({ otherCity: 'Enter your city' })
  })
})

describe('the lead body (spec M4-02 AC-4)', () => {
  it('sends the four required fields, the people and only what was filled', () => {
    expect(leadBodyOf(filled(), options)).toEqual({
      requestType: 'trip',
      name: 'Sana Tariq',
      countryCode: '+92',
      phoneNumber: '300 1234567',
      preferredContact: 'whatsapp',
      source: 'call',
      adults: 1,
      children: 0,
    })
  })

  it('sends a trip with its destination, departure, days, start city and add-ons', () => {
    const body = leadBodyOf(
      filled({
        destination: 'naran',
        trip: 'naran',
        departure: 'dep-1',
        startDate: '2026-12-04',
        days: '3',
        category: 'families',
        startCity: 'Lahore',
        addHotel: 'h-1',
        addVehicle: 'v-1',
        email: 'sana@example.com',
        city: 'Lahore',
        notes: 'Needs a heater',
      }),
      options,
    )
    expect(body).toMatchObject({
      destinationId: 'd-1',
      tripId: 't-1',
      departureId: 'dep-1',
      travelStartDate: '2026-12-04',
      days: 3,
      category: 'families',
      startCity: 'Lahore',
      hotels: [{ hotelId: 'h-1' }],
      vehicles: [{ vehicleId: 'v-1' }],
      email: 'sana@example.com',
      city: 'Lahore',
      notes: 'Needs a heater',
    })
  })

  it('sends a hotel, transport and something else with their own fields', () => {
    const hotel = filled({ requestType: 'hotel', hotel: 'h-1', roomTypeId: 'r-1', rooms: '2', startDate: '2026-12-04' })
    expect(leadBodyOf({ ...hotel, endDate: '2026-12-06' }, options)).toMatchObject({
      requestType: 'hotel',
      hotels: [{ hotelId: 'h-1', roomTypeId: 'r-1', rooms: 2 }],
      travelStartDate: '2026-12-04',
      travelEndDate: '2026-12-06',
    })
    expect(leadBodyOf(filled({ requestType: 'hotel', rooms: '2', roomTypeId: ROOM_TYPE_ANY }), options)).toMatchObject({
      rooms: 2,
    })
    const transport = filled({
      requestType: 'transport',
      vehicle: 'v-1',
      vehicles: '2',
      startCity: 'Karachi',
      days: '4',
    })
    expect(leadBodyOf(transport, options)).toMatchObject({
      vehicles: [{ vehicleId: 'v-1', vehicles: 2 }],
      startCity: 'Karachi',
      days: 4,
    })
    expect(leadBodyOf(filled({ requestType: 'general', destinationText: 'Kumrat' }), options)).toMatchObject({
      requestType: 'general',
      destinationText: 'Kumrat',
    })
  })

  it('names the form field of an API error', () => {
    expect(leadFieldOf('assignedToId')).toBe('assignee')
    expect(leadFieldOf('travelEndDate')).toBe('endDate')
    expect(leadFieldOf('hotels.0.hotelId')).toBe('hotel')
    expect(leadFieldOf('unknown')).toBeNull()
  })
})

describe('editing a lead (spec M4-02 AC-7, AC-8)', () => {
  it('fills the form from the lead', () => {
    const values = leadFormValues(leadDetail(), { ...options, trips: [{ ...options.trips![0]!, slug: 'naran' }] })
    expect(values).toMatchObject({
      requestType: 'trip',
      name: 'Hamza Iqbal',
      country: 'pk',
      phoneNumber: '301 4567890',
      email: 'hamza.iqbal@example.com',
      source: 'website',
      trip: 'naran',
      departure: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6f',
      startDate: '2026-12-04',
      days: '5',
      adults: '2',
      children: '1',
      category: 'families',
      startCity: 'Islamabad',
      addHotel: '4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80',
      addVehicle: '7a8b9c0d-1e2f-4a3b-8c4d-6e7f8a9b0c12',
      notes: 'Can we get a room with a heater? We are travelling with our 6-year-old son.',
    })
  })

  it('sends only the changed fields, a cleared one as null, and nothing when nothing changed', () => {
    const before = filled({ city: 'Lahore', days: '3', email: 'sana@example.com' })
    const after = { ...before, city: 'Karachi', email: '' }
    expect(changedLeadFields(leadBodyOf(before, options), leadBodyOf(after, options))).toEqual({
      city: 'Karachi',
      email: null,
    })
    expect(changedLeadFields(leadBodyOf(before, options), leadBodyOf(before, options))).toEqual({})
    const phone = changedLeadFields(
      leadBodyOf(before, options),
      leadBodyOf({ ...before, phoneNumber: '301 1111111' }, options),
    )
    expect(phone).toEqual({ countryCode: '+92', phoneNumber: '301 1111111' })
  })

  it('sends a removed hotel or vehicle as an empty list', () => {
    const before = filled({ addHotel: 'h-1', addVehicle: 'v-1' })
    const after = { ...before, addHotel: '', addVehicle: '' }
    expect(changedLeadFields(leadBodyOf(before, options), leadBodyOf(after, options))).toEqual({
      hotels: [],
      vehicles: [],
    })
  })
})

describe('the profession (spec M9-11 AC-1 to AC-4)', () => {
  it('sends the trimmed profession, and leaves an empty one out', () => {
    expect(leadBodyOf(filled({ profession: ' Teacher ' }), options)).toMatchObject({ profession: 'Teacher' })
    expect(leadBodyOf(filled({ profession: '  ' }), options)).not.toHaveProperty('profession')
  })

  it('fills the form from the lead, empty without one', () => {
    expect(leadFormValues(leadDetail({ profession: 'Teacher' }), options).profession).toBe('Teacher')
    expect(leadFormValues(leadDetail(), options).profession).toBe('')
  })

  it('sends a removed profession as null', () => {
    const before = leadBodyOf(filled({ profession: 'Teacher' }), options)
    expect(changedLeadFields(before, leadBodyOf(filled({ profession: '' }), options))).toEqual({ profession: null })
  })

  it('takes 80 characters and refuses 81', () => {
    expect(check(filled({ profession: 'a'.repeat(80) }))).toEqual({})
    expect(check(filled({ profession: 'a'.repeat(81) }))).toEqual({ profession: 'Use at most 80 characters' })
  })
})
