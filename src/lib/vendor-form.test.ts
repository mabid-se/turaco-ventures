import { describe, expect, it } from 'vitest'

import {
  createVendorBody,
  vendorChanges,
  vendorDefaults,
  vendorFieldOf,
  type VendorFormInput,
  vendorSchema,
} from './vendor-form'
import type { VendorDetail } from './vendors'

const karim: VendorDetail = {
  id: '6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
  code: 'TVN-001',
  name: 'Karim Hotel Skardu',
  types: ['hotel', 'restaurant'],
  contactPerson: 'Karim Baig',
  phone: '+923001234567',
  secondaryContactName: 'Abbas Baig',
  secondaryPhone: '+923451234567',
  city: 'Skardu',
  address: 'Main Bazaar, near Yadgar Chowk, Skardu',
  notes: 'Prefers WhatsApp.',
  hotels: [{ id: 'h1', name: 'Karim Hotel Skardu', slug: 'karim-hotel-skardu' }],
  vehicles: [],
  archivedAt: null,
  createdAt: '2026-11-15T09:30:00.000Z',
  updatedAt: '2026-11-28T09:30:00.000Z',
}

const filled = (overrides: Partial<VendorFormInput> = {}): VendorFormInput => ({
  ...vendorDefaults(karim),
  ...overrides,
})

describe('the vendor form (spec M3-02 AC-8, AC-10)', () => {
  it('starts empty with Pakistan for a new vendor, and from the saved vendor when editing', () => {
    expect(vendorDefaults()).toMatchObject({ name: '', types: [], country: 'pk', phoneNumber: '', city: '' })
    expect(vendorDefaults(karim)).toMatchObject({
      name: 'Karim Hotel Skardu',
      types: ['hotel', 'restaurant'],
      country: 'pk',
      phoneNumber: '300 1234567',
      secondaryContactName: 'Abbas Baig',
      secondPhoneNumber: '345 1234567',
      city: 'Skardu',
      notes: 'Prefers WhatsApp.',
    })
  })

  it('opens a phone saved with any code under its country, the first for a shared code (spec M3-09 AC-5, AC-6)', () => {
    const abroad = { ...karim, phone: '+4915112345678', secondaryPhone: '+74951234567' }
    const values = vendorDefaults(abroad)

    expect(values).toMatchObject({ country: 'de', phoneNumber: '15112345678' })
    expect(values).toMatchObject({ secondCountry: 'ru', secondPhoneNumber: '4951234567' })
    expect(values).not.toHaveProperty('otherCode')
    expect(vendorChanges(values, { ...values })).toEqual({})
    expect(vendorChanges(values, { ...values, country: 'gb' })).toEqual({
      countryCode: '+44',
      phoneNumber: '15112345678',
    })
  })

  it('asks for the name, a type and the phone, with the mockup words', () => {
    const result = vendorSchema.safeParse(vendorDefaults())
    const messages = result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]))

    expect(messages).toEqual({
      name: "Enter the vendor's name",
      types: 'Pick at least one type',
      phoneNumber: 'Enter a phone number, for example 300 1234567',
    })
  })

  it('keeps the API limits on the optional text', () => {
    const result = vendorSchema.safeParse(filled({ address: 'a'.repeat(301), notes: 'n'.repeat(2001) }))
    const paths = result.success ? [] : result.error.issues.map((issue) => issue.path[0])

    expect(paths).toEqual(['address', 'notes'])
  })

  it('sends a new vendor with trimmed text, both phones as code and number, and no empty fields', () => {
    const body = createVendorBody(
      filled({ name: '  Karim Jeeps ', contactPerson: '', secondaryContactName: '', secondPhoneNumber: '', notes: '' }),
    )

    expect(body).toEqual({
      name: 'Karim Jeeps',
      types: ['hotel', 'restaurant'],
      countryCode: '+92',
      phoneNumber: '300 1234567',
      city: 'Skardu',
      address: 'Main Bazaar, near Yadgar Chowk, Skardu',
    })
  })

  it('sends only what changed, and a cleared optional field as null', () => {
    const saved = vendorDefaults(karim)

    expect(vendorChanges(saved, filled({ phoneNumber: '3001234567' }))).toEqual({})
    expect(vendorChanges(saved, filled({ city: ' Hunza ', notes: '' }))).toEqual({ city: 'Hunza', notes: null })
    expect(vendorChanges(saved, filled({ types: ['restaurant', 'guide'] }))).toEqual({ types: ['guide', 'restaurant'] })
    expect(vendorChanges(saved, filled({ phoneNumber: '300 7654321' }))).toEqual({
      countryCode: '+92',
      phoneNumber: '300 7654321',
    })
    expect(vendorChanges(saved, filled({ secondPhoneNumber: '' }))).toEqual({
      secondaryCountryCode: null,
      secondaryPhoneNumber: null,
    })
  })

  it('shows an API field error on its form field', () => {
    expect(vendorFieldOf('countryCode')).toBe('phoneNumber')
    expect(vendorFieldOf('secondaryPhoneNumber')).toBe('secondPhoneNumber')
    expect(vendorFieldOf('notes')).toBe('notes')
    expect(vendorFieldOf('id')).toBeNull()
  })
})
